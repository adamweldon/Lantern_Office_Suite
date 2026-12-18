// The front door (order f1, 2026-12-17): `--share`, opt-in, started by no script, launcher or page yet.
//
// With --share the starter listens on 0.0.0.0 so phones and tablets on the same Wi-Fi can use this computer's AI.
// What it adds in front of the engine (agent/orders/2026-12-16-join/f1-next-job.md; the rulings of
// agent/orders/2026-12-17-door/rulings.md):
//   - a join code (spec.md, section 1) made at each start; every API path but /health needs it, as llama-server's
//     --api-key does (Authorization: Bearer, or X-Api-Key), so the page's JOIN_CODE works unchanged;
//   - a Host guard (no web page can point another name at it: DNS rebinding), and /lantern-setup/ for this computer
//     alone;
//   - CORS for its own names only, never with credentials, and no POST from another site's page;
//   - a queue: the questions (the completion paths) wait their turn, one device after another (round robin), at most
//     --share-slots answered at once and --share-waiting more waiting from any one device;
//   - /metrics and /lantern-hub/queue from that queue, and /lantern-hub/pause for the person at the computer.
//
// Without --share none of this runs: main.go's ServeHTTP is as before.
package main

import (
	"bytes"
	"crypto/rand"
	"crypto/subtle"
	"encoding/json"
	"errors"
	"flag"
	"fmt"
	"io"
	"log"
	"math"
	"net"
	"net/http"
	"os"
	"strconv"
	"strings"
	"sync"
	"sync/atomic"
	"time"
)

var (
	flagShare      = flag.Bool("share", false, "share this computer's AI with phones and tablets on this Wi-Fi, behind a join code (listens on 0.0.0.0)")
	flagShareSlots = rangeFlag("share-slots", 1, 1, 8, "with --share: questions answered at once (1 to 8)")
	flagShareWait  = rangeFlag("share-waiting", 1, 0, 64, "with --share: questions one device may have waiting beside the one answered (0 to 64)")
	flagShareMax   = rangeFlag("share-max-tokens", 0, 0, math.MaxInt32, "with --share: the most tokens an answer may have (0: no cap)")
)

// intRange: an int flag that refuses a value outside lo..hi, so a typo stops the starter at once (ruling 13) instead
// of being clamped in silence
type intRange struct{ v, lo, hi int }

func rangeFlag(name string, def, lo, hi int, usage string) *intRange {
	f := &intRange{def, lo, hi}
	flag.Var(f, name, usage)
	return f
}

func (f *intRange) String() string {
	if f == nil {
		return "0"
	}
	return strconv.Itoa(f.v)
}

func (f *intRange) Set(s string) error {
	n, err := strconv.Atoi(s)
	if err != nil {
		return err
	}
	if n < f.lo || n > f.hi {
		return fmt.Errorf("must be %d to %d", f.lo, f.hi)
	}
	f.v = n
	return nil
}

const (
	joinAlphabet = "ABCDEFGHJKMNPQRSTVWXYZ23456789" // spec 1: no 0 O 1 I L U
	shareMaxBody = 32 << 20                         // f1: bodies over 32 MiB get 413
	shareIdle    = 30 * time.Second                 // a kept-alive connection with no request is closed after this
	sharePerPeer = 32                               // connections one address on the Wi-Fi may hold at once

	msgWaiting = "This device already has a question waiting for the shared computer. Wait for its answer, then ask again."
	msgPaused  = "The person running the shared computer has paused new questions. Ask them, then try again."
	body401    = `{"error":{"message":"Invalid API Key","type":"authentication_error","code":401}}` // llama-server's own
)

// the paths whose POSTs wait their turn (f1)
// an ask's body: the longest pause between two pieces of it, and the longest it may take in all (a photo from a slow
// phone keeps arriving; a body that stops arriving gives its place back). Variables so the tests can shorten them.
var (
	bodyQuiet = 30 * time.Second
	bodyWhole = 5 * time.Minute
)

var queuedPaths = map[string]bool{"/v1/chat/completions": true, "/chat/completions": true, "/v1/completions": true, "/completions": true, "/completion": true}

// newJoinCode: 8 characters of the alphabet from the system's random source; a byte is kept only when under 240,
// then taken mod 30, so every character is equally likely (spec 1)
func newJoinCode(rnd io.Reader) (string, error) {
	out := make([]byte, 0, 8)
	buf := make([]byte, 16)
	for len(out) < 8 {
		if _, err := io.ReadFull(rnd, buf); err != nil {
			return "", err
		}
		for _, b := range buf {
			if b < 240 && len(out) < 8 {
				out = append(out, joinAlphabet[b%30])
			}
		}
	}
	return string(out), nil
}

// ---------------------------------------------------------------------------
// the queue

// ticket: one question that has been let in; ready is closed when its turn comes
type ticket struct {
	dev     string
	seq     uint64
	ready   chan struct{}
	granted bool
}

// device: one peer address (ruling 2) and what it has in the front door. turn is its place in the round robin: a
// device that has not been answered lately sorts before one that has. A device arriving when the door has started g
// asks gets 2g; a device whose ask is started as the g-th gets 2g+1 (so a newcomer goes before the device answered
// last, and after every device answered before it came).
type device struct {
	turn      uint64
	waiting   []*ticket
	answering int
	reading   int // let in, its body still being read: counted for the device's limit, not yet in the line
}

type door struct {
	mu        sync.Mutex
	slots     int // answered at once
	perDevice int // a device's asks at most: the one answered and the waiting ones
	answering int
	waiting   int
	started   uint64 // asks started so far
	seq       uint64
	paused    bool
	devs      map[string]*device

	code string
	port string

	addrMu sync.RWMutex
	hosts  map[string]bool // the Host values allowed, each with the port
	ipv4   []string        // this computer's IPv4 addresses, in the order the system lists them
}

func newDoor(slots, waiting int, code string, port int) *door {
	d := &door{slots: slots, perDevice: 1 + waiting, devs: map[string]*device{}, code: code, port: strconv.Itoa(port)}
	d.setAddrs(nil, "")
	return d
}

// admit: lets a question from dev in, or says why not (the 429's message). Checked before its body is read.
func (d *door) admit(dev string) string {
	d.mu.Lock()
	defer d.mu.Unlock()
	if d.paused {
		return msgPaused
	}
	v := d.devs[dev]
	if v == nil {
		v = &device{turn: 2 * d.started}
		d.devs[dev] = v
	}
	if v.answering+len(v.waiting)+v.reading >= d.perDevice {
		return msgWaiting
	}
	v.reading++
	return ""
}

// abandon: a question let in whose body could not be read
func (d *door) abandon(dev string) {
	d.mu.Lock()
	defer d.mu.Unlock()
	if v := d.devs[dev]; v != nil {
		v.reading--
		d.prune(dev, v)
	}
}

// enqueue: the body is read; the question takes its place in its device's line
func (d *door) enqueue(dev string) *ticket {
	d.mu.Lock()
	defer d.mu.Unlock()
	v := d.devs[dev]
	if v == nil { // not let in by admit: cannot happen from serveAsk; kept safe
		v = &device{turn: 2 * d.started}
		d.devs[dev] = v
	} else if v.reading > 0 {
		v.reading--
	}
	d.seq++
	t := &ticket{dev: dev, seq: d.seq, ready: make(chan struct{})}
	v.waiting = append(v.waiting, t)
	d.waiting++
	d.dispatch()
	return t
}

// leave: the asker went away. Waiting: out of the line. Already started: its slot is given back.
func (d *door) leave(t *ticket) {
	d.mu.Lock()
	defer d.mu.Unlock()
	if t.granted {
		d.finishLocked(t.dev)
		return
	}
	v := d.devs[t.dev]
	if v == nil {
		return
	}
	for i, w := range v.waiting {
		if w == t {
			v.waiting = append(v.waiting[:i:i], v.waiting[i+1:]...)
			d.waiting--
			break
		}
	}
	d.prune(t.dev, v)
}

// done: an answer has ended
func (d *door) done(dev string) {
	d.mu.Lock()
	defer d.mu.Unlock()
	d.finishLocked(dev)
}

func (d *door) finishLocked(dev string) {
	if v := d.devs[dev]; v != nil && v.answering > 0 {
		v.answering--
		d.answering--
		d.prune(dev, v)
	}
	d.dispatch()
}

func (d *door) prune(dev string, v *device) {
	if v.answering == 0 && v.reading == 0 && len(v.waiting) == 0 {
		delete(d.devs, dev)
	}
}

// next: the device whose turn it is: the lowest turn, then the oldest waiting ask
func (d *door) next() *device {
	var best *device
	for _, v := range d.devs {
		if len(v.waiting) == 0 {
			continue
		}
		if best == nil || v.turn < best.turn || (v.turn == best.turn && v.waiting[0].seq < best.waiting[0].seq) {
			best = v
		}
	}
	return best
}

// dispatch: starts asks while a slot is free (d.mu held)
func (d *door) dispatch() {
	for d.answering < d.slots {
		v := d.next()
		if v == nil {
			return
		}
		t := v.waiting[0]
		v.waiting[0] = nil
		v.waiting = v.waiting[1:]
		d.waiting--
		v.answering++
		d.answering++
		d.started++
		v.turn = 2*d.started + 1
		t.granted = true
		close(t.ready)
	}
}

func (d *door) setPaused(p bool) {
	d.mu.Lock()
	d.paused = p
	d.mu.Unlock()
}

type queueView struct {
	Answering int  `json:"answering"`
	Waiting   int  `json:"waiting"`
	Ahead     int  `json:"ahead"`
	Yours     int  `json:"yours"`
	Paused    bool `json:"paused"`
}

// view: the whole door's counts, and for dev: its asks waiting, and the waiting asks the round robin will start
// before its oldest one (ruling 11), found by playing the round robin forward on a copy
func (d *door) view(dev string) queueView {
	d.mu.Lock()
	defer d.mu.Unlock()
	q := queueView{Answering: d.answering, Waiting: d.waiting, Paused: d.paused}
	me := d.devs[dev]
	if me == nil || len(me.waiting) == 0 {
		return q
	}
	q.Yours = len(me.waiting)
	type sim struct {
		turn uint64
		seqs []uint64
		me   bool
	}
	var all []*sim
	for _, v := range d.devs {
		if len(v.waiting) == 0 {
			continue
		}
		s := &sim{turn: v.turn, me: v == me}
		for _, t := range v.waiting {
			s.seqs = append(s.seqs, t.seq)
		}
		all = append(all, s)
	}
	started := d.started
	for {
		var best *sim
		for _, s := range all {
			if len(s.seqs) > 0 && (best == nil || s.turn < best.turn || (s.turn == best.turn && s.seqs[0] < best.seqs[0])) {
				best = s
			}
		}
		if best == nil || best.me {
			return q
		}
		q.Ahead++
		best.seqs = best.seqs[1:]
		started++
		best.turn = 2*started + 1
	}
}

// ---------------------------------------------------------------------------
// names and the code

// setAddrs: the Host values allowed: this computer's own names for itself, each IPv4 address it has, and
// <hostname>.local, all with the port (f1's Host guard)
func (d *door) setAddrs(ipv4 []string, label string) {
	hosts := map[string]bool{"127.0.0.1:" + d.port: true, "localhost:" + d.port: true, "[::1]:" + d.port: true}
	for _, a := range ipv4 {
		hosts[a+":"+d.port] = true
	}
	if label != "" {
		hosts[label+".local:"+d.port] = true
	}
	d.addrMu.Lock()
	d.hosts, d.ipv4 = hosts, ipv4
	d.addrMu.Unlock()
}

func (d *door) hostAllowed(h string) bool {
	d.addrMu.RLock()
	defer d.addrMu.RUnlock()
	return d.hosts[strings.ToLower(h)]
}

func (d *door) loopbackHost(h string) bool {
	h = strings.ToLower(h)
	return h == "127.0.0.1:"+d.port || h == "localhost:"+d.port || h == "[::1]:"+d.port
}

// keyOK: as llama-server reads a key (spec 0): Authorization with its "Bearer " taken off, or, when that header is
// empty, X-Api-Key; compared in constant time
func (d *door) keyOK(r *http.Request) bool {
	k := r.Header.Get("Authorization")
	if k != "" {
		k = strings.TrimPrefix(k, "Bearer ")
	} else {
		k = r.Header.Get("X-Api-Key")
	}
	return len(d.code) == 8 && subtle.ConstantTimeCompare([]byte(k), []byte(d.code)) == 1
}

// readAddrs: this computer's IPv4 addresses and the first label of its name
func readAddrs() ([]string, string) {
	var out []string
	if as, err := net.InterfaceAddrs(); err == nil {
		for _, a := range as {
			if n, ok := a.(*net.IPNet); ok {
				if ip := n.IP.To4(); ip != nil {
					out = append(out, ip.String())
				}
			}
		}
	}
	name, _ := os.Hostname()
	label := strings.ToLower(strings.SplitN(name, ".", 2)[0])
	return out, label
}

func (d *door) watchAddrs(quit <-chan struct{}) {
	t := time.NewTicker(30 * time.Second)
	defer t.Stop()
	for {
		select {
		case <-quit:
			return
		case <-t.C:
			d.setAddrs(readAddrs())
		}
	}
}

func peerLoopback(r *http.Request) bool {
	h, _, err := net.SplitHostPort(r.RemoteAddr)
	ip := net.ParseIP(h)
	return err == nil && ip != nil && ip.IsLoopback()
}

func peerOf(r *http.Request) string {
	if h, _, err := net.SplitHostPort(r.RemoteAddr); err == nil {
		return h
	}
	return r.RemoteAddr
}

var (
	doorOnce sync.Once
	theDoorV *door
)

// theDoor: made once, after the port is settled and before anything is served (the first request or the start's
// announcement, whichever comes first)
func theDoor() *door {
	doorOnce.Do(func() {
		code, err := newJoinCode(rand.Reader)
		if err != nil {
			fatal("Lantern could not make a join code on this computer, so it does not share", err)
		}
		d := newDoor(flagShareSlots.v, flagShareWait.v, code, *flagPort)
		d.setAddrs(readAddrs())
		theDoorV = d
	})
	return theDoorV
}

// bindHost: where the starter listens
func bindHost() string {
	if *flagShare {
		return "0.0.0.0"
	}
	return "127.0.0.1"
}

// shareAnnounce: the address the browser opens; with --share it also keeps the computer awake, prints the addresses
// for phones and the code (the one line that holds it, on the console only: not in the log file), and watches the
// addresses
func shareAnnounce(s *Starter) string {
	plain := fmt.Sprintf("http://127.0.0.1:%d/", *flagPort)
	if !*flagShare {
		return plain
	}
	d := theDoor()
	setAwake(true)
	go d.watchAddrs(s.quit)
	d.addrMu.RLock()
	addrs := d.ipv4
	d.addrMu.RUnlock()
	var first string
	for _, a := range addrs {
		if ip := net.ParseIP(a); ip != nil && ip.IsPrivate() {
			if first == "" {
				first = a
			}
			log.Printf("Phones and tablets on this Wi-Fi: http://%s:%d/", a, *flagPort)
		}
	}
	log.Printf("sharing: listening on 0.0.0.0:%d, %d answered at once, %d waiting a device, token cap %d", *flagPort, d.slots, d.perDevice-1, flagShareMax.v)
	fmt.Fprintf(os.Stdout, "Join code: %s-%s\n", d.code[:4], d.code[4:])
	if first != "" {
		return plain + "?share=http://" + first + ":" + d.port + "/#join=" + d.code
	}
	return plain + "#join=" + d.code
}

// ---------------------------------------------------------------------------
// the front door's answer to a request

func writeJSON(w http.ResponseWriter, code int, body string) {
	w.Header().Set("Content-Type", "application/json")
	w.Header().Set("Cache-Control", "no-store")
	w.WriteHeader(code)
	_, _ = io.WriteString(w, body)
}

func rateLimited(w http.ResponseWriter, msg string) {
	b, _ := json.Marshal(map[string]interface{}{"error": map[string]interface{}{"code": 429, "type": "rate_limit_error", "message": msg}})
	writeJSON(w, http.StatusTooManyRequests, string(b))
}

func tooLarge(w http.ResponseWriter) {
	writeJSON(w, http.StatusRequestEntityTooLarge, `{"error":{"code":413,"message":"The request is larger than 32 MiB","type":"invalid_request_error"}}`)
}

func isAPI(p string) bool {
	for _, a := range apiPrefixes {
		if strings.HasPrefix(p, a) {
			return true
		}
	}
	return false
}

func (s *Starter) serveShared(w http.ResponseWriter, r *http.Request) {
	d := theDoor()
	// 0. a body has a read deadline from here (ruling 19): bodyQuiet from its last piece, bodyWhole in all; it is taken
	// off when the body has been read or an answer is written, and an answer written before the body was read whole
	// says Connection: close (so Go's server does not first read what is left of it, with no deadline)
	if r.Body != nil && r.Body != http.NoBody {
		q := newQuietReader(w, r)
		r.Body = q
		w = &guardWriter{ResponseWriter: w, q: q}
	}
	// 1. the Host guard, before anything else (ruling 5)
	if !d.hostAllowed(r.Host) {
		http.Error(w, "Lantern answers only its own pages", http.StatusForbidden)
		return
	}
	// 2. CORS: an Origin that is one of the allowed hosts is echoed, on every answer; no credentials
	h := w.Header()
	h.Add("Vary", "Origin")
	origin := r.Header.Get("Origin")
	ours := origin != "" && strings.HasPrefix(origin, "http://") && d.hostAllowed(origin[len("http://"):])
	if ours {
		h.Set("Access-Control-Allow-Origin", origin)
	}
	if r.Method == http.MethodOptions {
		if ours {
			h.Set("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
			h.Set("Access-Control-Allow-Headers", "Content-Type, Authorization, X-Api-Key")
			h.Set("Access-Control-Max-Age", "600")
		}
		w.WriteHeader(http.StatusNoContent)
		return
	}
	if origin != "" && !ours && r.Method != http.MethodGet && r.Method != http.MethodHead {
		http.Error(w, "Lantern answers only its own pages", http.StatusForbidden)
		return
	}
	s.mu.Lock()
	s.lastSeen = time.Now()
	s.mu.Unlock()
	p := r.URL.Path
	// 3. /lantern-setup/: this computer alone
	if strings.HasPrefix(p, "/lantern-setup/") {
		if !peerLoopback(r) || !d.loopbackHost(r.Host) {
			http.Error(w, "Lantern's setup answers only this computer", http.StatusForbidden)
			return
		}
		s.serveSetup(w, r)
		return
	}
	hub := p == "/lantern-hub" || strings.HasPrefix(p, "/lantern-hub/")
	if !hub && !isAPI(p) {
		s.serveFile(w, r) // the files: no key
		return
	}
	// 4. the code: every API path but a GET or HEAD of /health and /v1/health (llama-server's public paths), and
	// /lantern-hub/
	public := (p == "/health" || p == "/v1/health") && (r.Method == http.MethodGet || r.Method == http.MethodHead)
	if !public && !d.keyOK(r) {
		writeJSON(w, http.StatusUnauthorized, body401)
		return
	}
	r.Header.Del("Authorization") // the engine has no key: the code goes no further
	r.Header.Del("X-Api-Key")
	switch {
	case p == "/lantern-hub/queue":
		b, _ := json.Marshal(d.view(peerOf(r)))
		writeJSON(w, http.StatusOK, string(b))
	case p == "/lantern-hub/pause" && r.Method == http.MethodPost:
		if !peerLoopback(r) {
			http.Error(w, "Only the person at the shared computer can pause it", http.StatusForbidden)
			return
		}
		var body struct {
			Paused *bool `json:"paused"`
		}
		if err := json.NewDecoder(io.LimitReader(r.Body, 4096)).Decode(&body); err != nil || body.Paused == nil {
			writeJSON(w, http.StatusBadRequest, `{"error":{"code":400,"message":"Send {\"paused\":true} or {\"paused\":false}","type":"invalid_request_error"}}`)
			return
		}
		d.setPaused(*body.Paused)
		writeJSON(w, http.StatusOK, fmt.Sprintf(`{"paused":%t}`, *body.Paused))
	case hub:
		writeJSON(w, http.StatusNotFound, `{"error":{"code":404,"message":"File Not Found","type":"not_found_error"}}`)
	case p == "/metrics":
		d.mu.Lock()
		a, q := d.answering, d.waiting
		d.mu.Unlock()
		h.Set("Content-Type", "text/plain; version=0.0.4")
		h.Set("Cache-Control", "no-store")
		fmt.Fprintf(w, "# HELP llamacpp:requests_processing Number of requests processing.\n# TYPE llamacpp:requests_processing gauge\nllamacpp:requests_processing %d\n"+
			"# HELP llamacpp:requests_deferred Number of requests deferred.\n# TYPE llamacpp:requests_deferred gauge\nllamacpp:requests_deferred %d\n", a, q)
	case r.Method == http.MethodPost && queuedPaths[p]:
		s.serveAsk(w, r, d)
	default: // other API requests pass at once
		if r.ContentLength > shareMaxBody {
			tooLarge(w)
			return
		}
		r.Body = http.MaxBytesReader(w, r.Body, shareMaxBody)
		s.proxy(&engineWriter{ResponseWriter: w, origin: h.Get("Access-Control-Allow-Origin")}, r)
	}
}

// serveAsk: a question waits its turn. Its limits are looked at before its body is read; the body is read whole (at
// most 32 MiB) before it waits, so a closed connection is seen while it waits (Go's server watches the connection
// once the body has been read) and the ask leaves the line in this goroutine, with none left behind.
func (s *Starter) serveAsk(w http.ResponseWriter, r *http.Request, d *door) {
	if r.ContentLength > shareMaxBody {
		tooLarge(w)
		return
	}
	if ce := strings.TrimSpace(strings.Join(r.Header.Values("Content-Encoding"), ",")); flagShareMax.v > 0 && ce != "" && !strings.EqualFold(ce, "identity") {
		// a packed body cannot be capped (ruling 18)
		w.Header().Set("Connection", "close")
		writeJSON(w, http.StatusUnsupportedMediaType, `{"error":{"code":415,"type":"invalid_request_error","message":"The shared computer reads questions only as they are, not packed."}}`)
		return
	}
	dev := peerOf(r)
	if msg := d.admit(dev); msg != "" {
		rateLimited(w, msg)
		return
	}
	body, err := readAsk(w, r)
	if err != nil {
		d.abandon(dev)
		var mbe *http.MaxBytesError
		if errors.As(err, &mbe) {
			tooLarge(w)
		} else if errors.Is(err, os.ErrDeadlineExceeded) {
			w.Header().Set("Connection", "close")
			writeJSON(w, http.StatusRequestTimeout, `{"error":{"code":408,"message":"The question stopped arriving. Ask again.","type":"invalid_request_error"}}`)
		} else { // a malformed body (bad chunking): never an empty 200 (ruling 20)
			w.Header().Set("Connection", "close")
			writeJSON(w, http.StatusBadRequest, `{"error":{"code":400,"type":"invalid_request_error","message":"The question did not arrive whole. Ask again."}}`)
		}
		return
	}
	body, ok := capTokens(body, flagShareMax.v)
	if !ok { // the cap fails closed (ruling 18): nothing reaches the engine
		d.abandon(dev)
		writeJSON(w, http.StatusBadRequest, `{"error":{"code":400,"type":"invalid_request_error","message":"The shared computer could not read this question."}}`)
		return
	}
	t := d.enqueue(dev)
	select {
	case <-t.ready:
	case <-r.Context().Done():
		d.leave(t)
		return
	}
	defer d.done(dev)
	if r.Context().Err() != nil { // closed as its turn came
		return
	}
	r.Body = io.NopCloser(bytes.NewReader(body))
	r.ContentLength = int64(len(body))
	r.TransferEncoding = nil
	r.Header.Del("Content-Length")
	s.proxy(&engineWriter{ResponseWriter: w, origin: w.Header().Get("Access-Control-Allow-Origin")}, r)
}

// readAsk: an ask's body, at most 32 MiB, read with a deadline that moves on while it keeps coming (bodyQuiet), up to
// bodyWhole in all (serveShared's, or its own when called alone). The deadline is taken off once it is read, so the
// wait and a long answer are never cut (there is no write deadline).
func readAsk(w http.ResponseWriter, r *http.Request) ([]byte, error) {
	q, ok := r.Body.(*quietReader)
	if !ok {
		q = newQuietReader(w, r)
	}
	body, err := io.ReadAll(http.MaxBytesReader(w, q, shareMaxBody))
	q.off()
	return body, err
}

// capTokens: with a cap, a JSON object's max_tokens is lowered to it (added when absent), and an n_predict or a
// max_completion_tokens there (llama-server reads n_predict, then max_completion_tokens, then max_tokens) is lowered
// too (rulings 12, 18). A negative value (llama.cpp's "no limit") or one that is not a number counts as above the
// cap. A UTF-8 byte order mark before the object is taken off first. The body sent on is written from what Go read,
// so the engine sees exactly the object that was capped. With a cap, a body Go cannot read as one JSON object is
// refused (ok false): llama-server's parser reads some that Go's does not (a NUL after the object, nesting deeper
// than 10,000), so passing them would let them past the cap.
func capTokens(body []byte, n int) ([]byte, bool) {
	if n <= 0 {
		return body, true
	}
	var m map[string]json.RawMessage
	if err := json.Unmarshal(bytes.TrimPrefix(body, []byte("\xef\xbb\xbf")), &m); err != nil || m == nil {
		return nil, false
	}
	capped := json.RawMessage(strconv.Itoa(n))
	within := func(raw json.RawMessage) bool {
		f, err := strconv.ParseFloat(strings.TrimSpace(string(raw)), 64)
		return err == nil && f >= 0 && f <= float64(n)
	}
	if v, ok := m["max_tokens"]; !ok || !within(v) {
		m["max_tokens"] = capped
	}
	for _, k := range []string{"n_predict", "max_completion_tokens"} {
		if v, ok := m[k]; ok && !within(v) {
			m[k] = capped
		}
	}
	var out bytes.Buffer
	enc := json.NewEncoder(&out)
	enc.SetEscapeHTML(false)
	if err := enc.Encode(m); err != nil {
		return nil, false
	}
	return bytes.TrimRight(out.Bytes(), "\n"), true
}

// engineWriter: the engine's own CORS headers (llama-server echoes any Origin, with credentials, by default) are
// replaced by the front door's before the answer goes out: on every 1xx (Expect: 100-continue, Early Hints) and on
// the final status, which alone marks the headers as written
type engineWriter struct {
	http.ResponseWriter
	origin string
	wrote  bool
}

func (e *engineWriter) WriteHeader(code int) {
	if !e.wrote {
		e.wrote = code >= 200 || code == http.StatusSwitchingProtocols
		h := e.Header()
		for k := range h {
			if strings.HasPrefix(k, "Access-Control-") {
				delete(h, k)
			}
		}
		if e.origin != "" {
			h.Set("Access-Control-Allow-Origin", e.origin)
		}
		// httputil.ReverseProxy clears the whole header map after a 1xx: Vary: Origin is put back with the rest
		if !strings.Contains(strings.ToLower(strings.Join(h.Values("Vary"), ",")), "origin") {
			h.Add("Vary", "Origin")
		}
	}
	e.ResponseWriter.WriteHeader(code)
}

func (e *engineWriter) Write(b []byte) (int, error) {
	if !e.wrote {
		e.WriteHeader(http.StatusOK)
	}
	return e.ResponseWriter.Write(b)
}

func (e *engineWriter) Flush() {
	if !e.wrote {
		e.WriteHeader(http.StatusOK)
	}
	_ = http.NewResponseController(e.ResponseWriter).Flush()
}

func (e *engineWriter) Unwrap() http.ResponseWriter { return e.ResponseWriter }

// quietReader: a request's body; before each read the connection's read deadline is set quiet from now, but never
// past end, until off is called (the body read or ended, or an answer written). whole: the body was read to its end.
type quietReader struct {
	r      io.ReadCloser
	rc     *http.ResponseController
	quiet  time.Duration
	end    time.Time
	length int64 // the Content-Length, or -1
	n      int64
	whole  atomic.Bool
	mu     sync.Mutex
	isOff  bool
}

func newQuietReader(w http.ResponseWriter, r *http.Request) *quietReader {
	length := r.ContentLength
	if length == 0 && r.Body != nil && r.Body != http.NoBody {
		length = -1
	}
	return &quietReader{r: r.Body, rc: http.NewResponseController(w), quiet: bodyQuiet, end: time.Now().Add(bodyWhole), length: length}
}

func (q *quietReader) Read(p []byte) (int, error) {
	dl := time.Now().Add(q.quiet)
	if dl.After(q.end) {
		dl = q.end
	}
	q.mu.Lock()
	if !q.isOff {
		_ = q.rc.SetReadDeadline(dl)
	}
	q.mu.Unlock()
	n, err := q.r.Read(p)
	q.n += int64(n)
	if err == io.EOF || (q.length >= 0 && q.n >= q.length) {
		q.whole.Store(true)
	}
	if err != nil {
		q.off()
	}
	return n, err
}

func (q *quietReader) Close() error {
	q.off()
	return q.r.Close()
}

// off, once: a body read whole has its deadline taken off (Go's server watches the connection once the body is read,
// and a deadline left on would end the request). A body not read whole is read no further: the deadline is set to
// now, so the rest Go's server would read and throw away before it closes (with no deadline of its own, and even
// after Connection: close) is not waited for.
func (q *quietReader) off() {
	q.mu.Lock()
	if !q.isOff {
		q.isOff = true
		if q.whole.Load() {
			_ = q.rc.SetReadDeadline(time.Time{})
		} else {
			_ = q.rc.SetReadDeadline(time.Now())
		}
	}
	q.mu.Unlock()
}

// guardWriter: the first final answer to a request with a body takes the body's deadline off, and says
// Connection: close when the body was not read whole (a refusal before the body: ruling 19)
type guardWriter struct {
	http.ResponseWriter
	q     *quietReader
	wrote bool
}

func (g *guardWriter) WriteHeader(code int) {
	if !g.wrote && (code >= 200 || code == http.StatusSwitchingProtocols) {
		g.wrote = true
		if !g.q.whole.Load() {
			g.Header().Set("Connection", "close")
		}
		g.q.off()
	}
	g.ResponseWriter.WriteHeader(code)
}

func (g *guardWriter) Write(b []byte) (int, error) {
	if !g.wrote {
		g.WriteHeader(http.StatusOK)
	}
	return g.ResponseWriter.Write(b)
}

func (g *guardWriter) Flush() {
	if !g.wrote {
		g.WriteHeader(http.StatusOK)
	}
	_ = http.NewResponseController(g.ResponseWriter).Flush()
}

func (g *guardWriter) Unwrap() http.ResponseWriter { return g.ResponseWriter }

// shareServer: with --share, a kept-alive connection that sends no request is closed after shareIdle, and a request's
// body has serveShared's deadline, so nobody on the Wi-Fi (with or without the code) can hold connections open for
// ever. Without --share the server is as before.
func shareServer(srv *http.Server) *http.Server {
	if *flagShare {
		srv.IdleTimeout = shareIdle
	}
	return srv
}

// shareListener: with --share, one address on the network may hold at most sharePerPeer connections at once (a
// phone's browser opens six to a host at most); one more is closed as it comes. This computer's own (loopback)
// connections are not counted. Without --share the listener is as before.
func shareListener(ln net.Listener) net.Listener {
	if !*flagShare {
		return ln
	}
	return &peerListener{Listener: ln, max: sharePerPeer, n: map[string]int{}}
}

type peerListener struct {
	net.Listener
	max int
	mu  sync.Mutex
	n   map[string]int
}

func (l *peerListener) Accept() (net.Conn, error) {
	for {
		c, err := l.Listener.Accept()
		if err != nil {
			return nil, err
		}
		peer := c.RemoteAddr().String()
		if h, _, e := net.SplitHostPort(peer); e == nil {
			peer = h
		}
		if ip := net.ParseIP(peer); ip != nil && ip.IsLoopback() {
			return c, nil
		}
		l.mu.Lock()
		full := l.n[peer] >= l.max
		if !full {
			l.n[peer]++
		}
		l.mu.Unlock()
		if full {
			_ = c.Close()
			continue
		}
		return &peerConn{Conn: c, l: l, peer: peer}, nil
	}
}

type peerConn struct {
	net.Conn
	l    *peerListener
	peer string
	once sync.Once
}

func (c *peerConn) Close() error {
	c.once.Do(func() {
		c.l.mu.Lock()
		if c.l.n[c.peer]--; c.l.n[c.peer] <= 0 {
			delete(c.l.n, c.peer)
		}
		c.l.mu.Unlock()
	})
	return c.Conn.Close()
}

// CloseWrite: passed on, so Go's server can send a clean close before it shuts a connection it answered
func (c *peerConn) CloseWrite() error {
	if cw, ok := c.Conn.(interface{ CloseWrite() error }); ok {
		return cw.CloseWrite()
	}
	return nil
}

// serveSetup: /lantern-setup/ as main.go's ServeHTTP answers it (that function is not entered with --share)
func (s *Starter) serveSetup(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodGet && !ownOrigin(r.Header.Get("Origin")) {
		http.Error(w, "Lantern answers only its own pages", http.StatusForbidden)
		return
	}
	switch p := r.URL.Path; {
	case p == "/lantern-setup/status":
		s.serveStatus(w)
	case p == "/lantern-setup/choose" && r.Method == http.MethodPost:
		var body struct {
			ID string `json:"id"`
		}
		_ = json.NewDecoder(io.LimitReader(r.Body, 4096)).Decode(&body)
		if err := s.choose(body.ID); err != nil {
			http.Error(w, err.Error(), 400)
			return
		}
		s.serveStatus(w)
	case p == "/lantern-setup/stop" && r.Method == http.MethodPost:
		w.Header().Set("Content-Type", "application/json")
		_, _ = w.Write([]byte(`{"ok":true}`))
		go func() { time.Sleep(300 * time.Millisecond); s.stop("Stop Lantern, from the page") }()
	default:
		s.serveFile(w, r)
	}
}
