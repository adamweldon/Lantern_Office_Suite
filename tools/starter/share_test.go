package main

import (
	"bufio"
	"bytes"
	"encoding/json"
	"fmt"
	"io"
	"net"
	"net/http"
	"net/http/httptest"
	"os/exec"
	"reflect"
	"strings"
	"sync"
	"testing"
	"time"
)

// started: whether the ticket's turn has come, without waiting for it
func started(t *ticket) bool {
	select {
	case <-t.ready:
		return true
	default:
		return false
	}
}

// ask: admit and enqueue, as serveAsk does once the body is read
func ask(tb testing.TB, d *door, dev string) *ticket {
	tb.Helper()
	if msg := d.admit(dev); msg != "" {
		tb.Fatalf("%s was refused: %s", dev, msg)
	}
	return d.enqueue(dev)
}

func TestRoundRobin(t *testing.T) {
	d := newDoor(1, 1, "ABCDEFGH", 8080)
	a1 := ask(t, d, "A")
	if !started(a1) {
		t.Fatal("a1 should start at once")
	}
	a2 := ask(t, d, "A")
	b1 := ask(t, d, "B")
	if started(a2) || started(b1) {
		t.Fatal("one slot: a2 and b1 wait")
	}
	if v := d.view("A"); v != (queueView{Answering: 1, Waiting: 2, Ahead: 1, Yours: 1}) {
		t.Fatalf("A's view %+v", v)
	}
	if v := d.view("B"); v != (queueView{Answering: 1, Waiting: 2, Ahead: 0, Yours: 1}) {
		t.Fatalf("B's view %+v", v)
	}
	if v := d.view("C"); v != (queueView{Answering: 1, Waiting: 2}) {
		t.Fatalf("C's view %+v", v)
	}
	d.done("A")
	if !started(b1) || started(a2) {
		t.Fatal("B came after A's second ask but goes first: A was answered last")
	}
	d.done("B")
	if !started(a2) {
		t.Fatal("a2 next")
	}
	d.done("A")
	if v := d.view("A"); v != (queueView{}) || len(d.devs) != 0 {
		t.Fatalf("all done: %+v, %d devices kept", v, len(d.devs))
	}
}

// three devices each with several asks: they are started in turn, A B C A B C ..., and a newcomer is placed after
// the devices waiting longer, before the one answered last
func TestRoundRobinOrder(t *testing.T) {
	d := newDoor(1, 3, "ABCDEFGH", 8080)
	var order []string
	tickets := map[*ticket]string{}
	hold := ask(t, d, "H") // holds the slot while the others line up
	_ = hold
	for i := 0; i < 3; i++ {
		for _, dev := range []string{"A", "B", "C"} {
			tickets[ask(t, d, dev)] = fmt.Sprintf("%s%d", dev, i+1)
		}
	}
	if v := d.view("C"); v.Ahead != 2 || v.Yours != 3 {
		t.Fatalf("C's view %+v (A1 and B1 go before C1)", v)
	}
	cur := "H"
	for len(order) < 9 {
		d.done(cur)
		var next *ticket
		for tk, name := range tickets {
			if started(tk) {
				next = tk
				order = append(order, name)
				delete(tickets, tk)
				cur = name[:1]
				break
			}
		}
		if next == nil {
			t.Fatalf("nothing started after %v", order)
		}
		if len(order) == 4 { // A1 B1 C1 A2 started: D arrives, after B and C (waiting longer), before A (just answered)
			tickets[ask(t, d, "D")] = "D1"
		}
	}
	d.done(cur)
	for tk, name := range tickets {
		if started(tk) {
			order = append(order, name)
		}
	}
	want := []string{"A1", "B1", "C1", "A2", "B2", "C2", "D1", "A3", "B3", "C3"}
	if !reflect.DeepEqual(order[:7], want[:7]) {
		t.Fatalf("order %v, want %v", order, want)
	}
}

func TestDeviceLimit(t *testing.T) {
	d := newDoor(1, 1, "ABCDEFGH", 8080)
	ask(t, d, "A")
	ask(t, d, "A")
	if msg := d.admit("A"); msg != msgWaiting {
		t.Fatalf("third ask: %q", msg)
	}
	if msg := d.admit("B"); msg != "" {
		t.Fatalf("another device is not limited by A: %q", msg)
	}
	d.abandon("B") // its body could not be read
	if len(d.devs) != 1 {
		t.Fatalf("B left nothing behind: %d devices", len(d.devs))
	}
	// a body still being read counts for the limit
	d2 := newDoor(1, 0, "ABCDEFGH", 8080)
	if d2.admit("A") != "" || d2.admit("A") != msgWaiting {
		t.Fatal("--share-waiting 0: one ask a device, counting one being read")
	}
	// --share-waiting 2 with two slots: one answered and two waiting, the fourth refused
	d3 := newDoor(2, 2, "ABCDEFGH", 8080)
	ask(t, d3, "X")
	w1 := ask(t, d3, "W")
	w2, w3 := ask(t, d3, "W"), ask(t, d3, "W")
	if !started(w1) || started(w2) || started(w3) || d3.admit("W") != msgWaiting {
		t.Fatal("W: one answered, two waiting, the fourth refused")
	}
}

func TestLeavingAsk(t *testing.T) {
	d := newDoor(1, 1, "ABCDEFGH", 8080)
	a1 := ask(t, d, "A")
	b1 := ask(t, d, "B")
	c1 := ask(t, d, "C")
	d.leave(b1) // B closed its connection while waiting
	if v := d.view("B"); v.Waiting != 1 || v.Yours != 0 {
		t.Fatalf("after B left: %+v", v)
	}
	if _, ok := d.devs["B"]; ok {
		t.Fatal("B is forgotten")
	}
	b2 := ask(t, d, "B") // and may ask again
	d.done("A")
	if started(b1) || !started(c1) || started(b2) {
		t.Fatal("the closed ask is never started; C (waiting longer) goes next")
	}
	// an ask that leaves just as its turn came gives its slot back
	d.leave(c1)
	if !started(b2) {
		t.Fatal("C's slot went to b2")
	}
	d.done("B")
	if v := d.view("A"); v != (queueView{}) || len(d.devs) != 0 {
		t.Fatalf("all done: %+v", v)
	}
	_ = a1
}

func TestPause(t *testing.T) {
	d := newDoor(1, 1, "ABCDEFGH", 8080)
	a1 := ask(t, d, "A")
	b1 := ask(t, d, "B")
	d.setPaused(true)
	if msg := d.admit("C"); msg != msgPaused {
		t.Fatalf("paused: %q", msg)
	}
	if v := d.view("C"); !v.Paused {
		t.Fatal("the view says paused")
	}
	d.done("A")
	if !started(a1) || !started(b1) {
		t.Fatal("asks let in before the pause are still answered")
	}
	d.done("B")
	d.setPaused(false)
	if msg := d.admit("C"); msg != "" {
		t.Fatalf("unpaused: %q", msg)
	}
}

func TestSlots(t *testing.T) {
	d := newDoor(2, 1, "ABCDEFGH", 8080)
	ts := []*ticket{ask(t, d, "1"), ask(t, d, "2"), ask(t, d, "3"), ask(t, d, "4")}
	n := 0
	for _, tk := range ts {
		if started(tk) {
			n++
		}
	}
	if n != 2 || d.answering != 2 || d.waiting != 2 {
		t.Fatalf("two at once: %d started", n)
	}
}

// many devices asking, leaving and finishing at once: the counts come back to nothing (run with -race)
func TestManyDevices(t *testing.T) {
	d := newDoor(3, 2, "ABCDEFGH", 8080)
	var wg sync.WaitGroup
	for g := 0; g < 40; g++ {
		wg.Add(1)
		go func(g int) {
			defer wg.Done()
			dev := fmt.Sprintf("10.0.0.%d", g%13)
			for i := 0; i < 200; i++ {
				if d.admit(dev) != "" {
					continue
				}
				if i%7 == 0 {
					d.abandon(dev)
					continue
				}
				tk := d.enqueue(dev)
				if i%3 == 0 {
					d.leave(tk) // closed: waiting or just started
					continue
				}
				<-tk.ready
				_ = d.view(dev)
				d.done(dev)
			}
		}(g)
	}
	wg.Wait()
	if d.answering != 0 || d.waiting != 0 || len(d.devs) != 0 {
		t.Fatalf("left over: answering %d waiting %d devices %d", d.answering, d.waiting, len(d.devs))
	}
}

func TestJoinCode(t *testing.T) {
	// bytes of 240 and up are skipped; the rest taken mod 30
	src := append([]byte{255, 240, 0, 29, 30, 239}, bytes.Repeat([]byte{1}, 26)...)
	c, err := newJoinCode(bytes.NewReader(src))
	if err != nil || c != "A9A9BBBB" {
		t.Fatalf("code %q %v", c, err)
	}
	if _, err := newJoinCode(bytes.NewReader([]byte{250, 250})); err == nil {
		t.Fatal("a source that runs out is an error, never a short code")
	}
}

func TestKeyAndHosts(t *testing.T) {
	d := newDoor(1, 1, "ABCD2345", 8080)
	d.setAddrs([]string{"192.168.1.20"}, "mac")
	for h, want := range map[string]bool{"127.0.0.1:8080": true, "LOCALHOST:8080": true, "[::1]:8080": true, "192.168.1.20:8080": true,
		"mac.local:8080": true, "127.0.0.1": false, "127.0.0.1:8081": false, "evil.example:8080": false, "mac.local.evil:8080": false,
		"[127.0.0.1]:8080": false, "": false} {
		if d.hostAllowed(h) != want {
			t.Errorf("host %q: %v", h, !want)
		}
	}
	if d.loopbackHost("192.168.1.20:8080") || d.loopbackHost("mac.local:8080") || !d.loopbackHost("localhost:8080") {
		t.Error("loopback Hosts are the three names alone")
	}
	for hd, want := range map[[2]string]bool{{"Authorization", "Bearer ABCD2345"}: true, {"X-Api-Key", "ABCD2345"}: true,
		{"Authorization", "Bearer ABCD-2345"}: false, {"Authorization", "Bearer abcd2345"}: false, {"Authorization", "Bearer "}: false,
		{"Authorization", "Basic ABCD2345"}: false, {"X-Api-Key", ""}: false} {
		r := httptest.NewRequest("GET", "/v1/models", nil)
		r.Header.Set(hd[0], hd[1])
		if d.keyOK(r) != want {
			t.Errorf("%s: %s -> %v", hd[0], hd[1], !want)
		}
	}
	// a wrong Authorization is not saved by a right X-Api-Key (as llama-server)
	r := httptest.NewRequest("GET", "/v1/models", nil)
	r.Header.Set("Authorization", "Bearer WRONG")
	r.Header.Set("X-Api-Key", "ABCD2345")
	if d.keyOK(r) {
		t.Error("Authorization is read first")
	}
	if (&door{}).keyOK(httptest.NewRequest("GET", "/", nil)) {
		t.Error("a door with no code takes nothing")
	}
}

func TestCapTokens(t *testing.T) {
	cases := []struct{ in, want string }{
		{`{"max_tokens":1000,"messages":[{"c":"<é>"}]}`, `{"max_tokens":64,"messages":[{"c":"<é>"}]}`},
		{`{"messages":[]}`, `{"max_tokens":64,"messages":[]}`},
		{`{"max_tokens":10}`, `{"max_tokens":10}`},
		{`{"max_tokens":-1}`, `{"max_tokens":64}`},
		{`{"max_tokens":"500"}`, `{"max_tokens":64}`},
		{`{"n_predict":500}`, `{"max_tokens":64,"n_predict":64}`},
		{`{"n_predict":5,"max_tokens":900}`, `{"max_tokens":64,"n_predict":5}`},
		// round 3, fault 1: max_completion_tokens (read by llama-server before max_tokens) is lowered too
		{`{"max_completion_tokens":99999}`, `{"max_tokens":64,"max_completion_tokens":64}`},
		{`{"max_tokens":10,"max_completion_tokens":99999}`, `{"max_tokens":10,"max_completion_tokens":64}`},
		{`{"max_\u0063ompletion_tokens":99999}`, `{"max_tokens":64,"max_completion_tokens":64}`},
		{`{"max_completion_tokens":7}`, `{"max_tokens":64,"max_completion_tokens":7}`},
		{`{"n_predict":null,"max_completion_tokens":99999}`, `{"max_tokens":64,"n_predict":64,"max_completion_tokens":64}`},
		// round 3, fault 2 (ruling 18): not one JSON object: refused
		{`this is not JSON {`, ``},
		{`[1,2]`, ``},
		{`null`, ``},
		{``, ``},
	}
	for _, c := range cases {
		out, ok := capTokens([]byte(c.in), 64)
		got := string(out)
		var a, b interface{}
		if c.want == "" {
			if ok {
				t.Errorf("%s -> %s, want it refused", c.in, got)
			}
		} else if json.Unmarshal([]byte(c.want), &b) != nil || !ok || json.Unmarshal([]byte(got), &a) != nil || !reflect.DeepEqual(a, b) {
			t.Errorf("%s -> %s, want %s", c.in, got, c.want)
		}
	}
	for _, in := range []string{`{"max_tokens":5000}`, `not json`, `[1]`} {
		if got, ok := capTokens([]byte(in), 0); string(got) != in || !ok {
			t.Errorf("no cap: %s -> %s", in, got)
		}
	}
	if got, _ := capTokens([]byte(`{"c":"<&>"}`), 64); !strings.Contains(string(got), "<&>") {
		t.Error("text is not escaped")
	}
}

// round 3, fault 2: bodies llama-server's parser reads and Go's does not are refused, not passed
func TestCapFailsClosed(t *testing.T) {
	for _, in := range []string{
		"{\"max_tokens\":99999}\x00",
		"{\"max_tokens\":99999}\x00{\"junk",
		`{"max_tokens":99999,"x":` + strings.Repeat("[", 10001) + strings.Repeat("]", 10001) + `}`,
		`{"max_tokens":99999,"x":` + strings.Repeat(`{"a":`, 10001) + "1" + strings.Repeat("}", 10001) + `}`,
		`{"max_tokens":99999} x`,
	} {
		if out, ok := capTokens([]byte(in), 64); ok {
			t.Errorf("%.40q passed as %.80q", in, out)
		}
	}
}

func TestRangeFlag(t *testing.T) {
	f := &intRange{1, 1, 8}
	for _, s := range []string{"0", "9", "x", "-1"} {
		if f.Set(s) == nil {
			t.Errorf("%s taken", s)
		}
	}
	if f.Set("8") != nil || f.v != 8 {
		t.Error("8 refused")
	}
}

// round 2, fault 3: a byte order mark before the object does not get past the cap
func TestCapTokensBOM(t *testing.T) {
	for _, in := range []string{"\xef\xbb\xbf{\"max_tokens\":99999}", "\xef\xbb\xbf \r\n\t{\"max_tokens\":99999} \n", " \n{\"max_tokens\":99999}",
		"{\"max_tokens\":1,\"max_tokens\":99999}"} {
		var m map[string]interface{}
		out, _ := capTokens([]byte(in), 64)
		if err := json.Unmarshal(out, &m); err != nil || m["max_tokens"] != float64(64) || bytes.HasPrefix(out, []byte("\xef\xbb\xbf")) {
			t.Errorf("%q: %q", in, out)
		}
	}
	// still not an object: refused (ruling 18); and with no cap nothing is touched
	for _, in := range []string{"\xef\xbb\xbf[1,2]", "\xef\xbb\xbf\xef\xbb\xbf{}", "\xef\xbb\xbfnot json"} {
		if out, ok := capTokens([]byte(in), 64); ok {
			t.Errorf("%q passed: %q", in, out)
		}
	}
	if in := "\xef\xbb\xbf{\"max_tokens\":99999}"; func() string { o, _ := capTokens([]byte(in), 0); return string(o) }() != in {
		t.Error("cap 0 changed a body")
	}
}

// snapWriter: records the headers as they stood at each WriteHeader
type snapWriter struct {
	h     http.Header
	snaps []http.Header
	codes []int
}

func (s *snapWriter) Header() http.Header         { return s.h }
func (s *snapWriter) Write(b []byte) (int, error) { return len(b), nil }
func (s *snapWriter) WriteHeader(c int) {
	s.codes = append(s.codes, c)
	s.snaps = append(s.snaps, s.h.Clone())
}

// round 2, fault 4: a 1xx from the engine does not use up the front door's cleaning of the final answer's headers
func TestEngineWriter1xx(t *testing.T) {
	for _, own := range []string{"", "http://127.0.0.1:8080"} {
		sw := &snapWriter{h: http.Header{}}
		e := &engineWriter{ResponseWriter: sw, origin: own}
		for _, code := range []int{100, 103, 200} { // as httputil.ReverseProxy passes them: each 1xx's headers set, written, taken off
			e.Header().Set("Access-Control-Allow-Origin", "http://evil.example")
			e.Header().Set("Access-Control-Allow-Credentials", "true")
			e.WriteHeader(code)
			if code < 200 { // round 3, fault 5: ReverseProxy clears the whole map after a 1xx
				for k := range e.Header() {
					delete(e.Header(), k)
				}
			}
		}
		e.WriteHeader(500) // a second final status: passed on untouched, as before
		if fmt.Sprint(sw.codes) != "[100 103 200 500]" {
			t.Fatalf("codes %v", sw.codes)
		}
		for i, h := range sw.snaps[:3] {
			if h.Get("Access-Control-Allow-Credentials") != "" || h.Get("Access-Control-Allow-Origin") != own || h.Get("Vary") != "Origin" {
				t.Errorf("origin %q, status %d: %v", own, sw.codes[i], h)
			}
		}
	}
}

// round 2, fault 2: a body that stops arriving gives the device's place back with a 408; one that keeps arriving
// slowly is read whole; and once read, the deadline is gone (the ask may wait and be answered for longer)
func TestAskBodyDeadline(t *testing.T) {
	oq, ow := bodyQuiet, bodyWhole
	defer func() { bodyQuiet, bodyWhole = oq, ow }()
	bodyQuiet, bodyWhole = 300*time.Millisecond, time.Minute
	d := newDoor(1, 0, "ABCDEFGH", 8080)
	srv := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if r.URL.Path == "/stall" {
			(&Starter{}).serveAsk(w, r, d) // returns at the 408, before any proxy
			return
		}
		body, err := readAsk(w, r)
		if err != nil {
			http.Error(w, err.Error(), 500)
			return
		}
		select { // the body was read: a pause three times bodyQuiet must not end the request
		case <-r.Context().Done():
			return
		case <-time.After(3 * bodyQuiet):
		}
		fmt.Fprintf(w, "read %d", len(body))
	}))
	defer srv.Close()
	addr := srv.Listener.Addr().String()

	c, err := net.Dial("tcp", addr)
	if err != nil {
		t.Fatal(err)
	}
	defer c.Close()
	fmt.Fprintf(c, "POST /stall HTTP/1.1\r\nHost: x\r\nContent-Length: 1000\r\n\r\n{\"messages")
	_ = c.SetReadDeadline(time.Now().Add(20 * time.Second)) // only a bound on a broken test
	resp, err := http.ReadResponse(bufio.NewReader(c), nil)
	if err != nil || resp.StatusCode != http.StatusRequestTimeout {
		t.Fatalf("a stalled body: %v %v", resp, err)
	}
	if msg := d.admit("127.0.0.1"); msg != "" || d.view("127.0.0.1") != (queueView{}) {
		t.Fatalf("the place was not given back: %q", msg)
	}
	d.abandon("127.0.0.1")

	// a slow body: 20 pieces, each well inside bodyQuiet, the whole longer than it
	c2, err := net.Dial("tcp", addr)
	if err != nil {
		t.Fatal(err)
	}
	defer c2.Close()
	fmt.Fprintf(c2, "POST /slow HTTP/1.1\r\nHost: x\r\nContent-Length: 200\r\n\r\n")
	for i := 0; i < 20; i++ {
		time.Sleep(bodyQuiet / 10)
		_, _ = c2.Write(bytes.Repeat([]byte("a"), 10))
	}
	_ = c2.SetReadDeadline(time.Now().Add(20 * time.Second))
	resp, err = http.ReadResponse(bufio.NewReader(c2), nil)
	if err != nil || resp.StatusCode != 200 {
		t.Fatalf("a slow body: %v %v", resp, err)
	}
	b := new(bytes.Buffer)
	_, _ = b.ReadFrom(resp.Body)
	if b.String() != "read 200" {
		t.Fatalf("a slow body: %q", b.String())
	}
}

// fakeConn and chanListener: connections from any address, without a network
type fakeConn struct {
	net.Conn
	from   net.Addr
	closed bool
}

func (f *fakeConn) RemoteAddr() net.Addr { return f.from }
func (f *fakeConn) Close() error         { f.closed = true; return nil }

type chanListener struct {
	net.Listener
	c chan net.Conn
}

func (l *chanListener) Accept() (net.Conn, error) { return <-l.c, nil }

// round 2, fault 1: with --share an idle connection is closed after shareIdle, and one address may hold at most
// sharePerPeer connections (this computer's own are not counted); without --share both are as before
func TestShareConnLimits(t *testing.T) {
	old := *flagShare
	defer func() { *flagShare = old }()
	*flagShare = false
	ln := &chanListener{c: make(chan net.Conn, 100)}
	if shareServer(&http.Server{}).IdleTimeout != 0 || shareListener(ln) != net.Listener(ln) {
		t.Fatal("without --share the server and listener must be as before")
	}
	*flagShare = true
	if got := shareServer(&http.Server{}).IdleTimeout; got != shareIdle || got > 60*time.Second || got <= 0 {
		t.Fatalf("idle timeout %v", got)
	}
	pl := shareListener(ln)
	from := func(ip string) *fakeConn {
		return &fakeConn{from: &net.TCPAddr{IP: net.ParseIP(ip), Port: 40000}}
	}
	var phone []*fakeConn
	for i := 0; i < sharePerPeer+1; i++ {
		phone = append(phone, from("192.168.1.20"))
		ln.c <- phone[i]
	}
	other := from("192.168.1.21")
	ln.c <- other
	var got []net.Conn
	for i := 0; i < sharePerPeer+1; i++ {
		c, _ := pl.Accept()
		got = append(got, c)
	}
	if !phone[sharePerPeer].closed || got[sharePerPeer].(*peerConn).Conn != other {
		t.Fatal("one connection over the cap must be closed at once, and the next address served")
	}
	_ = got[0].Close()
	_ = got[0].Close() // twice: counted once
	again := from("192.168.1.20")
	ln.c <- again
	if c, _ := pl.Accept(); c.(*peerConn).Conn != again {
		t.Fatal("a place given back is taken again")
	}
	for i := 0; i < 3*sharePerPeer; i++ {
		lc := from("127.0.0.1")
		ln.c <- lc
		if c, _ := pl.Accept(); c != net.Conn(lc) {
			t.Fatal("this computer's own connections are not counted")
		}
	}
}

// /health and /v1/health need no code for GET and HEAD only
func TestHealthMethods(t *testing.T) {
	doorOnce.Do(func() { theDoorV = newDoor(1, 1, "ABCDEFGH", *flagPort) })
	d := theDoor()
	s := &Starter{}
	for _, m := range []string{"POST", "PUT", "DELETE", "PATCH", "TRACE"} {
		for _, p := range []string{"/health", "/v1/health"} {
			r := httptest.NewRequest(m, p, strings.NewReader("{}"))
			r.Host = "127.0.0.1:" + d.port
			r.RemoteAddr = "192.168.1.20:40000"
			w := httptest.NewRecorder()
			s.serveShared(w, r)
			if w.Code != 401 || w.Body.String() != body401 {
				t.Errorf("%s %s with no code: %d %s", m, p, w.Code, w.Body.String())
			}
		}
	}
}

// shareHarness: serveShared on a real listener (Host 127.0.0.1:<door port>), in front of a stand-in engine, with the
// body limits shortened; raw requests on sockets, as a phone sends them
type shareHarness struct {
	addr, host, code string
	hits             *int32
	mu               *sync.Mutex
}

func newShareHarness(t *testing.T, capN int) *shareHarness {
	t.Helper()
	doorOnce.Do(func() { theDoorV = newDoor(1, 1, "ABCDEFGH", *flagPort) })
	d := theDoor()
	oq, ow, om, oe := bodyQuiet, bodyWhole, flagShareMax.v, *flagEngine
	bodyQuiet, bodyWhole, flagShareMax.v = 300*time.Millisecond, 3*time.Second, capN
	h := &shareHarness{host: "127.0.0.1:" + d.port, code: d.code, hits: new(int32), mu: &sync.Mutex{}}
	eng := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		h.mu.Lock()
		*h.hits++
		h.mu.Unlock()
		b := new(bytes.Buffer)
		_, _ = b.ReadFrom(r.Body)
		fmt.Fprintf(w, "engine read %d", b.Len())
	}))
	_, port, _ := net.SplitHostPort(eng.Listener.Addr().String())
	fmt.Sscan(port, flagEngine)
	s := &Starter{engine: &exec.Cmd{}}
	srv := httptest.NewServer(http.HandlerFunc(s.serveShared))
	h.addr = srv.Listener.Addr().String()
	t.Cleanup(func() {
		srv.Close()
		eng.Close()
		bodyQuiet, bodyWhole, flagShareMax.v, *flagEngine = oq, ow, om, oe
	})
	return h
}

func (h *shareHarness) engineHits() int32 {
	h.mu.Lock()
	defer h.mu.Unlock()
	return *h.hits
}

// send: writes raw and reads one answer (status 0 when the connection ended without one); open: whether the
// connection is still open (no EOF) after the answer
func (h *shareHarness) send(t *testing.T, raw string, wait time.Duration) (*http.Response, string, bool) {
	return h.sendAfter(t, raw, wait, 100*time.Millisecond)
}

func (h *shareHarness) sendAfter(t *testing.T, raw string, wait, after time.Duration) (*http.Response, string, bool) {
	t.Helper()
	c, err := net.Dial("tcp", h.addr)
	if err != nil {
		t.Fatal(err)
	}
	defer c.Close()
	_, _ = io.WriteString(c, raw)
	_ = c.SetReadDeadline(time.Now().Add(wait))
	br := bufio.NewReader(c)
	resp, err := http.ReadResponse(br, nil)
	if err != nil {
		return nil, err.Error(), false
	}
	b, _ := io.ReadAll(resp.Body)
	_ = c.SetReadDeadline(time.Now().Add(after))
	_, err = br.ReadByte()
	ne, isNet := err.(net.Error)
	return resp, string(b), isNet && ne.Timeout()
}

// round 3, fault 3 (ruling 19): a body that stops is not held, with the code on a path that is not queued, and
// without the code on any path; a refusal before the body says Connection: close; a whole body keeps the connection
func TestShareBodyDeadline(t *testing.T) {
	h := newShareHarness(t, 0)
	start := time.Now()
	resp, info, _ := h.send(t, "POST /tokenize HTTP/1.1\r\nHost: "+h.host+"\r\nAuthorization: Bearer "+h.code+"\r\nContent-Length: 100\r\n\r\n{\"content\":\"", 10*time.Second)
	if el := time.Since(start); el > 2*time.Second || (resp != nil && resp.StatusCode == 200) {
		t.Errorf("a stalled /tokenize with the code: %v after %v (%s)", resp, el, info)
	}
	for _, p := range []string{"/v1/models", "/v1/chat/completions", "/tokenize"} {
		start = time.Now()
		resp, info, open := h.send(t, "POST "+p+" HTTP/1.1\r\nHost: "+h.host+"\r\nContent-Length: 1000\r\n\r\n{\"x", 10*time.Second)
		if resp == nil || resp.StatusCode != 401 || !resp.Close || open || time.Since(start) > 2*time.Second {
			t.Errorf("%s stalled without the code: %v %s open %v after %v", p, resp, info, open, time.Since(start))
		}
	}
	// a foreign Host, before anything: closed as well
	if resp, _, open := h.send(t, "POST /tokenize HTTP/1.1\r\nHost: evil.example\r\nContent-Length: 1000\r\n\r\n{", 5*time.Second); resp == nil || resp.StatusCode != 403 || open {
		t.Errorf("foreign Host: %v open %v", resp, open)
	}
	// whole bodies: answered, the connection kept, and the deadline gone (still open after 2x bodyQuiet)
	resp, info, open := h.sendAfter(t, "POST /tokenize HTTP/1.1\r\nHost: "+h.host+"\r\nAuthorization: Bearer "+h.code+"\r\nContent-Length: 2\r\n\r\n{}", 5*time.Second, 2*bodyQuiet)
	if resp == nil || resp.StatusCode != 200 || info != "engine read 2" || resp.Close || !open {
		t.Errorf("a whole /tokenize: %v %q open %v", resp, info, open)
	}
	resp, info, open = h.sendAfter(t, "POST /v1/chat/completions HTTP/1.1\r\nHost: "+h.host+"\r\nAuthorization: Bearer "+h.code+"\r\nContent-Length: 2\r\n\r\n{}", 5*time.Second, 2*bodyQuiet)
	if resp == nil || resp.StatusCode != 200 || info != "engine read 2" || !open {
		t.Errorf("a whole ask: %v %q open %v", resp, info, open)
	}
}

// round 3, fault 4 (ruling 20): a malformed chunked body on a queued path is 400, never an empty 200
func TestShareBadChunks(t *testing.T) {
	h := newShareHarness(t, 0)
	before := h.engineHits()
	resp, info, _ := h.send(t, "POST /v1/chat/completions HTTP/1.1\r\nHost: "+h.host+"\r\nAuthorization: Bearer "+h.code+"\r\nTransfer-Encoding: chunked\r\n\r\nzz\r\n{}\r\n0\r\n\r\n", 5*time.Second)
	if resp == nil || resp.StatusCode != 400 || !strings.Contains(info, `"code":400`) || h.engineHits() != before {
		t.Errorf("bad chunking: %v %q", resp, info)
	}
}

// round 3, faults 1 and 2 (ruling 18): with a cap, a body Go cannot read is refused 400 and reaches nothing; a packed
// one is 415; with no cap both pass
func TestShareCapRefuses(t *testing.T) {
	h := newShareHarness(t, 64)
	ask := func(body, extra string) (*http.Response, string) {
		resp, info, _ := h.send(t, fmt.Sprintf("POST /v1/chat/completions HTTP/1.1\r\nHost: %s\r\nAuthorization: Bearer %s\r\n%sContent-Length: %d\r\n\r\n%s", h.host, h.code, extra, len(body), body), 5*time.Second)
		return resp, info
	}
	want400 := `{"error":{"code":400,"type":"invalid_request_error","message":"The shared computer could not read this question."}}`
	for _, b := range []string{"{\"max_tokens\":99999}\x00", `[{"max_tokens":99999}]`, `not json`} {
		before := h.engineHits()
		resp, info := ask(b, "")
		if resp == nil || resp.StatusCode != 400 || info != want400 || resp.Header.Get("Content-Type") != "application/json" || h.engineHits() != before {
			t.Errorf("%q: %v %q", b, resp, info)
		}
	}
	before := h.engineHits()
	if resp, info := ask(`{"max_tokens":99999}`, "Content-Encoding: gzip\r\n"); resp == nil || resp.StatusCode != 415 || h.engineHits() != before {
		t.Errorf("gzip: %v %q", resp, info)
	}
	if resp, info := ask(`{"max_tokens":99999}`, "Content-Encoding: identity\r\n"); resp == nil || resp.StatusCode != 200 {
		t.Errorf("identity: %v %q", resp, info)
	}
	flagShareMax.v = 0
	if resp, info := ask(`not json`, ""); resp == nil || resp.StatusCode != 200 || info != "engine read 8" {
		t.Errorf("no cap, not JSON: %v %q", resp, info)
	}
	if resp, _ := ask(`x`, "Content-Encoding: gzip\r\n"); resp == nil || resp.StatusCode != 200 {
		t.Errorf("no cap, gzip: %v", resp)
	}
}

// round 3, fault 6: peerConn passes CloseWrite on, so the other side reads a clean end
func TestPeerConnCloseWrite(t *testing.T) {
	ln, err := net.Listen("tcp", "127.0.0.1:0")
	if err != nil {
		t.Fatal(err)
	}
	defer ln.Close()
	go func() {
		c, err := ln.Accept()
		if err == nil {
			_, _ = c.Write([]byte("hi"))
			time.Sleep(2 * time.Second)
			c.Close()
		}
	}()
	raw, err := net.Dial("tcp", ln.Addr().String())
	if err != nil {
		t.Fatal(err)
	}
	pl := &peerListener{max: 1, n: map[string]int{"x": 1}}
	pc := &peerConn{Conn: raw, l: pl, peer: "x"}
	var cw interface{ CloseWrite() error } = pc
	if err := cw.CloseWrite(); err != nil {
		t.Fatal(err)
	}
	b := make([]byte, 2)
	if _, err := io.ReadFull(pc, b); err != nil || string(b) != "hi" {
		t.Fatal("reading after CloseWrite", err)
	}
	_ = pc.Close()
	if len(pl.n) != 0 {
		t.Error("count not given back")
	}
	if (&peerConn{Conn: &fakeConn{}}).CloseWrite() != nil {
		t.Error("a connection with no CloseWrite")
	}
}
