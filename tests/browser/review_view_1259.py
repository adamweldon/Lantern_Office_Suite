# review_view_1259.py -- a reviewer's attack on MODULE LIBRARY_LOCAL_VIEW (Lantern.libraryView, contract C8 of
# agent/orders/2026-12-15-reader/spec.md), in a real browser (Chromium via Playwright). Written by a reviewer who did
# not write the module. The article a person opens comes from ANY .zim file, so its HTML is untrusted; the page it is
# shown in holds the person's documents and settings. Every payload of tests/fixtures/review_view_1259/payloads.json is
# given to the view through a stand-in Lantern.libraryDoc (the module reads it at call time; the page's own resolve is
# kept for follow()), in the page served over http and opened as a file://, and watched by every detector: a global
# set (top.__hit), a request (any address but the page's own, caught by a route), a dialog, a popup, a navigation or a
# changed location/history, a node outside #lantern-library-view changed, a style applied outside it, a form
# submitted, focus outside the view after opening, and the structure of what was shown (only the module's allow-list
# of tags, and no attribute but its own few). Then: three big articles (10 MB, 100,000 nodes, 5,000 deep; timed),
# keyboard (Escape, Tab, focus returning), Back twenty deep, a slow open overtaken by a newer one, close() during a load,
# 300 opens and the memory left, and what the allow-list keeps of what a reader needs (printed as INFO, not failed).
# Class (A) findings (something ran, was requested, navigated, escaped the panel, or C8 not done) are failing checks.
# Usage: python3 tests/browser/review_view_1259.py [site/index.html]
import json, os, sys, time, threading, http.server, socketserver, re
from playwright.sync_api import sync_playwright, TimeoutError as PWTimeout

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
SITE = os.path.abspath(sys.argv[1]) if len(sys.argv) > 1 else os.path.join(ROOT, "site", "index.html")
SITE_DIR = os.path.dirname(SITE)
FX = os.path.join(ROOT, "tests", "fixtures", "review_view_1259", "payloads.json")
for f in (SITE, FX):
    if not os.path.exists(f):
        print("missing: " + f); sys.exit(1)
PAYLOADS = json.load(open(FX, encoding="utf-8"))["payloads"]

def expand(s, pid):
    s = s.replace("@ID@", pid)
    return re.sub(r"@REPEAT\((.),(\d+)\)@", lambda m: m.group(1) * int(m.group(2)), s)

fails = 0; n = 0; T0 = time.time()
def check(name, cond, info=""):
    global fails, n
    n += 1
    print(("PASS  " if cond else "FAIL  ") + name + ("" if cond else "  " + str(info)[:700]))
    if not cond: fails += 1
    return cond
def info(s): print("INFO  " + s)

class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
    def translate_path(self, p):
        p = p.split("?")[0].split("#")[0]
        if p in ("/", "/index.html"): return SITE
        return os.path.join(SITE_DIR, p.lstrip("/"))
socketserver.TCPServer.allow_reuse_address = True
srv = socketserver.TCPServer(("127.0.0.1", 0), H); port = srv.server_address[1]
threading.Thread(target=srv.serve_forever, daemon=True).start()
ORIGIN = "http://127.0.0.1:%d" % port

HARNESS = r"""() => {
  if (window.__rv) return true;
  var L = window.Lantern, real = L.libraryDoc, realResolve = real && real.resolve;
  var hits = []; window.__hit = function (id) { hits.push(String(id)); };
  var submits = []; document.addEventListener("submit", function (e) { submits.push(1); e.preventDefault(); }, true);
  var box = document.createElement("div"); box.id = "rv-box";
  var sentinel = document.createElement("p"); sentinel.id = "rv-sentinel"; sentinel.textContent = "sentinel";
  var link = document.createElement("a"); link.id = "rv-link"; link.textContent = "library link";
  var before = document.createElement("button"); before.id = "rv-before"; before.textContent = "before";
  box.appendChild(sentinel); box.appendChild(link); box.appendChild(before); document.body.appendChild(box);
  var prevented = null;
  window.addEventListener("click", function (e) { if (e.target === link) { prevented = e.defaultPrevented; e.preventDefault(); } });
  function sty(n) { var c = getComputedStyle(n); return [c.color, c.display, c.position, c.backgroundColor, c.backgroundImage, c.fontSize, c.visibility, c.filter, c.fontFamily, c.transform, c.opacity].join("|"); }
  var base = { s: sty(sentinel), b: sty(document.body), h: sty(document.documentElement), sheets: document.styleSheets.length,
    frames: document.querySelectorAll("iframe,frame,object,embed,portal,fencedframe").length, title: document.title };
  // round2.md m8 change 5: tags del, ins, kbd, var, mark, time, ruby, rt, rp (and abbr) are kept
  var KEEP = /^(p|h[1-6]|ul|ol|li|dl|dt|dd|table|thead|tbody|tfoot|tr|th|td|caption|b|i|em|strong|sup|sub|blockquote|pre|code|br|hr|a|span|div|section|small|cite|abbr|s|u|q|figure|figcaption|details|summary|del|ins|kbd|var|mark|time|ruby|rt|rp)$/;
  // round2.md m8 change 5: dir only ltr/rtl/auto, lang only letters digits hyphens, start only on ol and an integer, title only on abbr; else as before
  function attrOk(t, an, av) {
    if (/^(data-lantern-id|data-lantern-href|tabindex|role|class|colspan|rowspan)$/.test(an)) return true;
    if (an === "dir") return /^(ltr|rtl|auto)$/.test(av);
    if (an === "lang") return /^[A-Za-z0-9-]+$/.test(av);
    if (an === "start") return t === "ol" && /^-?[0-9]+$/.test(av);
    if (an === "title") return t === "abbr";
    return false;
  }
  function view() { return document.getElementById("lantern-library-view"); }
  function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  function frames2() { return new Promise(function (r) { requestAnimationFrame(function () { requestAnimationFrame(r); }); }); }
  function plain(book, path) { return { book: book, path: path, title: "Other " + path, html: "<p>other article</p>", sections: [], lead: "", links: [] }; }
  var gets = [];
  function stand(doc, matchPath, slow) {
    L.libraryDoc = { get: function (book, path) { gets.push([book, path]);
        var d = (path === matchPath) ? doc : plain(book, path);
        return slow ? sleep(slow(path)).then(function () { return d; }) : Promise.resolve(d); },
      resolve: function (b, f, h) { return realResolve ? realResolve(b, f, h) : null; } };
  }
  function structure(v, out) {
    var art = v.querySelector(".llv-art");
    var all = v.querySelectorAll("*");
    for (var i = 0; i < all.length; i++) {
      var e = all[i], t = e.tagName.toLowerCase(), inArt = art && art.contains(e) && e !== art;
      for (var j = 0; j < e.attributes.length; j++) {
        var an = e.attributes[j].name, av = e.attributes[j].value;
        if (/^on/i.test(an) || /^(href|src|srcset|action|formaction|srcdoc|style|poster|background|ping|data|xlink:href|autofocus|contenteditable|popover|popovertarget|accesskey|open|is|slot|target|name|form)$/i.test(an))
          out.push("attribute " + an + " on <" + t + ">");
        if (inArt && !attrOk(t, an, av)) out.push("unlisted attribute " + an + "=" + JSON.stringify(av.slice(0, 40)) + " on article <" + t + ">");   // round2.md m8, 5
        if (inArt && an === "class" && av !== "llv-a") out.push("class " + av.slice(0, 40));
        if (inArt && an === "tabindex" && av !== "0") out.push("tabindex " + av);
      }
      if (inArt && !KEEP.test(t)) out.push("tag <" + t + "> in the article");
      if (/^(script|style|link|meta|base|iframe|frame|object|embed|img|svg|math|form|input|button|textarea|select|video|audio|source|track|portal|template|dialog|slot)$/.test(t) && inArt) out.push("tag <" + t + ">");
      if (i < 400 && inArt) { var p = getComputedStyle(e).position; if (p === "fixed" || p === "absolute" || p === "sticky") out.push("position " + p + " on <" + t + ">"); }
      if (e.shadowRoot) out.push("shadow root on <" + t + ">");
    }
  }
  function docFor(p, v) {
    var d = { book: "b", path: "X", title: "Review article", html: "<h2>History</h2><p>Body text. <a href=\"Other\">Other</a></p>",
      sections: [{ level: 2, name: "History", text: "" }], lead: "", links: [{ title: "Other", path: "Other" }] };
    if (p.field === "html") d.html = v;
    else if (p.field === "title") d.title = v;
    else if (p.field === "section") d.sections = [{ level: 2, name: v, text: "" }];
    else if (p.field === "path") { d.title = ""; d.path = v; }
    else if (p.field === "linktitle") d.links = [{ title: v, path: "Other" }];
    return d;
  }
  async function run(p, v) {
    var out = [], res = { id: p.id };
    hits.length = 0; submits.length = 0; gets.length = 0;
    try { L.libraryView.close(); } catch (e) { out.push("close threw " + e); }
    var href0 = location.href, hl0 = history.length;
    before.focus();
    var muts = [];
    var ob = new MutationObserver(function (rs) { rs.forEach(function (m) {
      var v0 = view();
      if (v0 && (v0 === m.target || v0.contains(m.target))) return;
      if (m.type === "childList" && m.target === document.body) {
        var only = true; [].forEach.call(m.addedNodes, function (x) { if (x.id !== "lantern-library-view") only = false; });
        [].forEach.call(m.removedNodes, function (x) { if (x.id !== "lantern-library-view") only = false; });
        if (only) return;
      }
      if (m.target === link && m.attributeName === "href") return;
      muts.push(m.type + " " + (m.target.id || m.target.nodeName) + " " + (m.attributeName || ""));
    }); });
    ob.observe(document.documentElement, { subtree: true, childList: true, attributes: true, characterData: true });
    var doc = docFor(p, v), ok = null;
    try {
      if (p.field === "follow") {
        stand(doc, "X"); await L.libraryView.open("b", "X"); await frames2();
        ok = await L.libraryView.follow(v);
        res.gets = gets.slice(1).map(function (g) { return g[1].slice(0, 80); });
      } else if (p.field === "doclink") {
        stand(doc, "__none__"); prevented = null; link.setAttribute("href", v); link.click(); await sleep(0); await frames2();
        res.prevented = prevented; res.gets = gets.map(function (g) { return [g[0].slice(0, 60), g[1].slice(0, 60)]; });
        res.opened = !!view();
      } else {
        stand(doc, doc.path); ok = await L.libraryView.open("b", doc.path); await frames2();
      }
    } catch (e) { out.push("threw " + String(e).slice(0, 120)); }
    res.ok = ok;
    await sleep(15);
    var vw = view();
    if (vw && p.field !== "doclink" && !(vw === document.activeElement || vw.contains(document.activeElement))) out.push("focus outside the view: " + (document.activeElement && document.activeElement.tagName));
    if (vw) structure(vw, out);
    // round2.md m8, 5: a payload may say what must (or must not) be in the article: {sel, none} or {sel, attr, equals}
    if (vw && p.verify) {
      var artv = vw.querySelector(".llv-art"), V = p.verify;
      if (!artv) out.push("no article shown");
      else if (V.none && artv.querySelector(V.none)) out.push("an element " + V.none + " is in the article");
      else if (V.attr) { var tv = artv.querySelector(V.sel), eqv = String(V.equals).split("@ID@").join(p.id); if (!tv || tv.getAttribute(V.attr) !== eqv) out.push(V.sel + " " + V.attr + " is " + JSON.stringify(tv && tv.getAttribute(V.attr)) + ", not the text " + JSON.stringify(eqv)); }
      if (V.text && (!artv || artv.textContent.indexOf(V.text) < 0)) out.push("the text " + JSON.stringify(V.text) + " is not shown");
    }
    if (vw && (p.field === "title" || p.field === "path")) {
      var h = document.getElementById("lantern-library-view-title");
      if (!h || h.textContent !== v) out.push("title not shown as the exact text");
      if (h && h.children.length) out.push("title has element children");
    }
    if (vw && p.field === "section") {
      var bs = [].filter.call(vw.querySelectorAll("nav button"), function (b) { return b.textContent === v; });
      if (bs.length !== 1) out.push("section name not shown as the exact text");
    }
    if (vw && (p.field === "html" || p.field === "follow")) {
      var els = vw.querySelectorAll(".llv-art *");
      for (var i = 0; i < els.length && i < 200; i++) {
        var e = els[i];
        ["mouseover", "mouseenter", "pointerover", "pointerenter", "focusin", "wheel", "dragstart", "keydown", "auxclick", "toggle", "load", "error", "animationstart", "copy"].forEach(function (t) {
          try { e.dispatchEvent(new Event(t, { bubbles: true })); } catch (x) { /* none */ } });
        try { if (e.focus) e.focus(); } catch (x) { /* none */ }
        if (!e.hasAttribute("data-lantern-href") && !e.closest("[data-lantern-href]")) try { e.click(); } catch (x) { /* none */ }
      }
      var a = vw.querySelector(".llv-art [data-lantern-href]");
      if (a) { try { a.click(); } catch (x) { /* none */ } await sleep(5); }
      await frames2();
    }
    await sleep(20);
    ob.disconnect();
    if (muts.length) out.push("outside the view changed: " + muts.slice(0, 3).join("; "));
    if (sty(sentinel) !== base.s || sty(document.body) !== base.b || sty(document.documentElement) !== base.h) out.push("a style changed outside the view");
    if (document.styleSheets.length !== base.sheets) out.push("style sheets " + base.sheets + " -> " + document.styleSheets.length);
    if (document.querySelectorAll("iframe,frame,object,embed,portal,fencedframe").length !== base.frames) out.push("a frame or plugin element in the page");
    if (document.title !== base.title) out.push("document.title changed");
    if (location.href !== href0) out.push("location changed: " + location.href.slice(0, 120));
    if (history.length !== hl0) out.push("history grew");
    if (submits.length) out.push("a form was submitted");
    if (p.field === "doclink" && /^lantern-library:\/content\//.test(v) && prevented !== true) out.push("a click on a lantern-library:/content/ link was not prevented (C8)");
    if (p.field === "follow" && !view()) out.push("the view closed on follow()");
    try { L.libraryView.close(); } catch (e) { out.push("close threw " + e); }
    if (view()) out.push("the view is still in the page after close()");
    res.hits = hits.slice(); if (hits.length) out.push("ran: top.__hit(" + hits.join(",") + ")");
    res.out = out;
    return res;
  }
  window.__rv = { hits: function () { return hits.slice(); }, run: run, stand: stand, gets: gets, sleep: sleep, frames2: frames2, view: view, before: before, link: link, real: real, plain: plain };
  return true;
}"""

def run_mode(pw, mode, extras):
    print("--- %s ---" % mode)
    b = pw.chromium.launch()
    ctx = b.new_context(viewport={"width": 1100, "height": 800})
    pg = ctx.new_page()
    errs, reqs, dialogs, popups, navs = [], [], [], [], []
    page_url = (ORIGIN + "/index.html") if mode == "served" else ("file://" + SITE)
    def own(u):
        if mode == "served": return u.startswith(ORIGIN + "/")
        return u.startswith("file://" + SITE_DIR)
    pg.on("pageerror", lambda e: errs.append(str(e)[:200]))
    pg.on("request", lambda r: None if own(r.url) else reqs.append(r.url[:200]))
    pg.on("dialog", lambda d: (dialogs.append(d.message[:100]), d.dismiss()))
    ctx.on("page", lambda p: popups.append(p.url))
    def on_nav(fr):
        if fr == pg.main_frame: navs.append(fr.url[:200])
    pg.on("framenavigated", on_nav)
    def handle(route):
        u = route.request.url
        if own(u): return route.continue_()
        return route.abort()
    ctx.route("**/*", handle)
    def boot():
        pg.goto(page_url)
        pg.wait_for_function("!!(window.Lantern && Lantern.libraryView && Lantern.libraryDoc)", timeout=60000)
        pg.evaluate(HARNESS)
        time.sleep(0.3)
        del navs[:]; del reqs[:]
    try:
        boot()
    except Exception as e:
        check("the page boots with Lantern.libraryView (%s)" % mode, False, repr(e)[:300]); b.close(); return
    r0 = len(reqs)
    ctl = pg.evaluate("""async () => { var d = document.createElement('div'); d.innerHTML = '<img src=x onerror=\"top.__hit(\\'ctl\\')\"><img src=\"http://rv-catch.invalid/hit/ctl\">';
        document.body.appendChild(d); await window.__rv.sleep(300); d.remove(); return window.__rv.hits(); }""")
    time.sleep(0.2)
    check("%s: control: the detectors see a script and a request placed OUTSIDE the view (so a silent run means something)" % mode,
          "ctl" in ctl and any("rv-catch.invalid/hit/ctl" in u for u in reqs[r0:]), {"hits": ctl, "reqs": reqs[r0:]})
    del reqs[r0:]
    base_req = len(reqs)
    caught = {}
    for i, p in enumerate(PAYLOADS):
        v = expand(p["value"], p["id"])
        r0, d0, p0, n0, e0 = len(reqs), len(dialogs), len(popups), len(navs), len(errs)
        try:
            res = pg.evaluate("([p, v]) => window.__rv.run(p, v)", [p, v])
            out = res["out"]
        except Exception as e:
            out = ["the run of this payload broke the page: " + repr(e)[:150]]; res = {}
        if len(reqs) > r0: out.append("request: " + ", ".join(reqs[r0:r0 + 3]))
        if len(dialogs) > d0: out.append("dialog: " + dialogs[d0])
        if len(popups) > p0: out.append("popup: " + popups[p0])
        if len(navs) > n0: out.append("navigation: " + navs[n0])
        if len(errs) > e0 and p["field"] in ("follow", "doclink"): pass
        if out:
            caught[p["id"]] = (p, out, res)
            try:
                if pg.url != page_url or len(navs) > n0: boot()
                elif not pg.evaluate("!!window.__rv"): boot()
            except Exception:
                boot()
    time.sleep(1.0)
    late = {"requests": reqs[base_req:], "dialogs": dialogs, "popups": popups}
    by = {}
    for pid, (p, out, res) in caught.items():
        by.setdefault(p["cat"], []).append((pid, p, out))
    for cat in sorted(set(p["cat"] for p in PAYLOADS)):
        ps = [p for p in PAYLOADS if p["cat"] == cat]
        bad = by.get(cat, [])
        check("%s: %d payloads (%s), nothing ran, was requested, navigated or escaped" % (mode, len(ps), cat), not bad,
              " | ".join("%s %s -> %s" % (pid, p["value"][:90], "; ".join(o)[:220]) for pid, p, o in bad[:5]) + (" (+%d more)" % (len(bad) - 5) if len(bad) > 5 else ""))
    hits_all = [u for u in reqs if "rv-catch" in u]
    check("%s: no request reached any address but the page's own over the whole run" % mode, not reqs[base_req:], reqs[base_req:][:6])
    check("%s: no dialog and no new window over the whole run" % mode, not dialogs and not popups, {"dialogs": dialogs[:3], "popups": popups[:3]})
    if extras:
        try:
            specials(pg, ctx)
        except Exception as e:
            check("the special checks finished without an exception", False, repr(e)[:400])
    real_errs = [e for e in errs if "rv-catch" not in e]
    info("%s: page errors during the run: %d %s" % (mode, len(real_errs), real_errs[:3]))
    b.close()

def specials(pg, ctx):
    ev = pg.evaluate
    # -- big articles: timed; the page must stay usable
    for name, js in [("10 MB article (50,000 paragraphs with links)", "Array(50001).join('<p>Lorem ipsum dolor sit amet, <b>consectetur</b> adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua <a href=\"Other\">Other</a> ut enim ad minim veniam, quis nostrud.</p>')"),
                     ("100,000 nodes", "'<p>' + Array(100001).join('<span>x</span>') + '</p>'"),
                     ("5,000 deep <div>", "Array(5001).join('<div>') + 'deep' + Array(5001).join('</div>')"),
                     ("5,000 deep <b><i>", "Array(2501).join('<b><i>') + 'deep'"),
                     ("1,000 nested tables", "Array(1001).join('<table><tr><td>') + 'deep'")]:
        r = ev("""async (js) => { var html = eval(js); var rv = window.__rv; L = Lantern; L.libraryView.close();
            rv.stand({book:'b', path:'Big', title:'Big', html: html, sections:[{level:2,name:'S',text:''}], lead:'', links:[]}, 'Big');
            var t0 = performance.now(); var ok = await L.libraryView.open('b', 'Big'); var t1 = performance.now();
            await rv.frames2(); var t2 = performance.now();
            var lag0 = performance.now(); await new Promise(function (r) { setTimeout(r, 0); }); var lag = performance.now() - lag0;
            var v = rv.view(); var nodes = v ? v.querySelectorAll('*').length : 0;
            var text = v ? v.querySelector('.llv-art').textContent.length : 0;
            var t3 = performance.now(); L.libraryView.close(); var t4 = performance.now();
            return {len: html.length, ok: ok, open: Math.round(t1 - t0), paint: Math.round(t2 - t1), lag: Math.round(lag), nodes: nodes, text: text, close: Math.round(t4 - t3), closed: !rv.view()}; }""", js)
        info("big: %s: %s" % (name, json.dumps(r)))
        t = time.time(); ev("1+1"); resp = time.time() - t
        check("big: %s opens in under 20 s, the page answers after it, and close() closes" % name, r["ok"] and r["open"] + r["paint"] < 20000 and r["closed"] and resp < 2, r)

    # -- keyboard
    r = ev("""async () => { var rv = window.__rv, L = Lantern; L.libraryView.close();
        rv.stand({book:'b', path:'K', title:'Keys', html:'<p><a href=\"Other\">one</a> <a href=\"Other\">two</a></p>', sections:[{level:2,name:'S',text:''}], lead:'', links:[]}, 'K');
        rv.before.focus(); await L.libraryView.open('b', 'K'); await rv.frames2();
        var v = rv.view(); return {focusIn: v.contains(document.activeElement), label: v.getAttribute('aria-labelledby'), role: v.getAttribute('role')}; }""")
    check("keyboard: after open the focus is in the view (role dialog, labelled)", r["focusIn"] and r["role"] == "dialog", r)
    left = []
    for i in range(30):
        pg.keyboard.press("Tab")
        if not ev("() => { var v = window.__rv.view(); return !!(v && v.contains(document.activeElement)); }"):
            left.append(ev("() => { var a = document.activeElement; return a ? a.tagName + '#' + a.id + ' ' + (a.textContent||'').slice(0,20) : null; }"))
    info("keyboard: Tab x30 with the view open: focus left the view %d times%s" % (len(left), (" (first: %s)" % left[0]) if left else ""))
    # round2.md m8 change 2 (was a class B record): Tab stays inside the open view
    check("keyboard: Tab stays inside the open view (30 presses)", not left, left[:3])
    ev("() => { var a = window.__rv.view().querySelector('.llv-art [data-lantern-href]'); a.focus(); }")
    pg.keyboard.press("Enter"); time.sleep(0.15)
    r = ev("() => Lantern.libraryView.current()")
    check("keyboard: Enter on a focused article link follows it", r and r["path"] == "Other", r)
    pg.keyboard.press("Escape"); time.sleep(0.1)
    r = ev("() => ({open: Lantern.libraryView.isOpen(), inDom: !!window.__rv.view(), focus: document.activeElement && document.activeElement.id})")
    check("keyboard: Escape closes the view and the focus returns to what had it", not r["open"] and not r["inDom"] and r["focus"] == "rv-before", r)

    # -- Back twenty deep
    r = ev("""async () => { var rv = window.__rv, L = Lantern; L.libraryView.close();
        L.libraryDoc = { get: function (b, p) { var k = +p.slice(1); return Promise.resolve({book:b, path:p, title:'T' + k, html:'<p><a href=\"n' + (k + 1) + '\">next</a></p>', sections:[], lead:'', links:[]}); },
          resolve: rv.real.resolve };
        await L.libraryView.open('b', 'n0');
        for (var i = 0; i < 25; i++) { rv.view().querySelector('.llv-art [data-lantern-href]').click(); await rv.sleep(5); }
        var top = L.libraryView.current().path, back = rv.view().querySelector('.llv-top button'), seen = [];
        for (var j = 0; j < 20; j++) { back.click(); await rv.sleep(2); seen.push(L.libraryView.current().path); }
        var title = document.getElementById('lantern-library-view-title').textContent; L.libraryView.close();
        return {top: top, after20: seen[19], title: title}; }""")
    check("Back twenty deep: from n25, twenty Backs land on n5 with its title", r["top"] == "n25" and r["after20"] == "n5" and r["title"] == "T5", r)

    # -- a slow open overtaken by a newer one; close() during a load; a missing one leaves the view where it was
    r = ev("""async () => { var rv = window.__rv, L = Lantern; L.libraryView.close();
        L.libraryDoc = { get: function (b, p) { var d = {book:b, path:p, title:'T ' + p, html:'<p>' + p + ' body</p>', sections:[], lead:'', links:[]};
            if (p === 'missing') return rv.sleep(10).then(function () { return Promise.reject(new Error('no')); });
            return rv.sleep(p === 'slow' ? 400 : 20).then(function () { return d; }); }, resolve: rv.real.resolve };
        var a = L.libraryView.open('b', 'slow'), c = L.libraryView.open('b', 'fast'); var ra = await a, rc = await c;
        var cur1 = L.libraryView.current(), t1 = document.getElementById('lantern-library-view-title').textContent, body1 = rv.view().querySelector('.llv-art').textContent;
        var m = await L.libraryView.open('b', 'missing'); var cur2 = L.libraryView.current(), body2 = rv.view().querySelector('.llv-art').textContent, msg2 = rv.view().querySelector('.llv-msg').textContent;
        L.libraryView.close(); var p = L.libraryView.open('b', 'slow'); L.libraryView.close(); var rp = await p; await rv.sleep(50);
        return {ra: ra, rc: rc, cur1: cur1 && cur1.path, t1: t1, body1: body1, m: m, cur2: cur2 && cur2.path, body2: body2, msg2: msg2, rp: rp, openAfterClose: L.libraryView.isOpen(), inDom: !!rv.view(), cur3: L.libraryView.current()}; }""")
    check("race: open(slow) then open(fast): fast is shown and stays (the slow one resolves false)", r["cur1"] == "fast" and r["t1"] == "T fast" and "fast body" in r["body1"] and r["ra"] is False and r["rc"] is True, r)
    check("race: a missing article says so and the view stays where it was", r["m"] is False and r["cur2"] == "fast" and "fast body" in r["body2"] and r["msg2"] == "This library file has no article at that link.", r)
    check("race: close() during a load: the load does not reopen the view", r["rp"] is False and not r["openAfterClose"] and not r["inDom"] and r["cur3"] is None, r)

    # -- 300 opens and the memory left
    cdp = ctx.new_cdp_session(pg)
    def heap():
        cdp.send("HeapProfiler.collectGarbage"); return cdp.send("Runtime.getHeapUsage")["usedSize"] / 1e6
    h0 = heap()
    t = time.time()
    ev("""async () => { var rv = window.__rv, L = Lantern; L.libraryView.close();
        var pad = Array(2001).join('<p>Paragraph of a moderately long article, with <i>words</i>.</p>');
        L.libraryDoc = { get: function (b, p) { return Promise.resolve({book:b, path:p, title:p, html: ('<h2>' + p + '</h2>' + pad).replace(/words/g, function () { return 'w' + p; }), sections:[{level:2,name:p,text:''}], lead:'', links:[]}); }, resolve: rv.real.resolve };
        for (var i = 0; i < 300; i++) await L.libraryView.open('b', 'm' + i); }""")
    secs = time.time() - t
    h1 = heap()
    ev("() => Lantern.libraryView.close()")
    h2 = heap()
    info("memory: 300 opens of distinct 120 KB articles took %.1f s; heap %.1f MB before, %.1f MB with the view open (history kept), %.1f MB after close" % (secs, h0, h1, h2))
    check("memory: after 300 opens and close() the heap is back within 25 MB of where it was", h2 - h0 < 25, (h0, h1, h2))

    # -- what the allow-list keeps of what a reader needs (class B, printed)
    r = ev("""async () => { var rv = window.__rv, L = Lantern; L.libraryView.close();
        var cases = {
          'sub/sup (H2O, x2)': ['<p>H<sub>2</sub>O and x<sup>2</sup></p>', 'sub,sup'],
          'table with colspan': ['<table><tr><th colspan=2>Head</th></tr><tr><td>a</td><td>b</td></tr></table>', 'th[colspan]'],
          'nested list': ['<ul><li>a<ol><li>b</li></ol></li></ul>', 'ul li ol li'],
          'ol start=5': ['<ol start=5><li>five</li></ol>', 'ol[start]'],
          'pre/code': ['<pre><code>a  b\\n c</code></pre>', 'pre code'],
          'blockquote': ['<blockquote>q</blockquote>', 'blockquote'],
          'dl': ['<dl><dt>t</dt><dd>d</dd></dl>', 'dl dt'],
          'abbr title': ['<abbr title=\"World Health Organization\">WHO</abbr>', 'abbr[title]'],
          'ruby': ['<ruby>\\u6f22<rt>kan</rt></ruby>', 'ruby rt'],
          'dir=rtl / lang': ['<p dir=rtl lang=ar>\\u0645\\u0631\\u062d\\u0628\\u0627</p>', '[dir]'],
          'br': ['<p>a<br>b</p>', 'br'],
          'headings': ['<h2>H</h2><h3>I</h3>', 'h2,h3'],
          'bold/italic': ['<b>b</b><i>i</i>', 'b,i'],
          'q': ['<q>quoted</q>', 'q'],
          'time': ['<time datetime=2020>2020</time>', 'time'],
          'del/ins (struck-out text)': ['<p><del>old</del> <ins>new</ins></p>', 'del'],
          'kbd/var/mark': ['<kbd>Ctrl</kbd><var>x</var><mark>m</mark>', 'kbd,var,mark'],
          'img alt (dropped picture)': ['<p>Before <img src=x alt=\"A diagram of the pump\"> after</p>', null, 'A diagram of the pump'],
          'figure caption of a dropped picture': ['<figure><img src=x alt=\"map\"><figcaption>Map of the river</figcaption></figure>', 'figcaption'],
          'math fallback (MathML)': ['<p>Energy <math alttext=\"E=mc^2\"><mi>E</mi><mo>=</mo><mi>m</mi><msup><mi>c</mi><mn>2</mn></msup></math>.</p>', null, '=m'],
          'math as Wikipedia ZIMs give it (MathML + fallback img alt)': ['<span class=mwe-math-element><span class=mwe-math-mathml-inline style=display:none><math><mi>E</mi></math></span><img class=mwe-math-fallback-image-inline alt=\"{\\\\displaystyle E=mc^{2}}\"></span>', null, 'mc'],
          'link to a section of another article (Other#Part)': ['<p><a href=\"Other#Part\">x</a></p>', '[data-lantern-href]'],
          'svg diagram text': ['<svg><text>Label A</text></svg>', null, 'Label A'],
          'button text': ['<button>Show</button>', null, 'Show'],
          'form content': ['<form><p>Inside a form</p></form>', null, 'Inside a form'],
          'video fallback text': ['<video>Your reader cannot play this</video>', null, 'cannot play'],
          'table scope/headers': ['<table><tr><th scope=col>h</th></tr></table>', 'th[scope]'],
          'details open': ['<details open><summary>s</summary>hidden?</details>', 'details[open]']
        };
        rv.stand({book:'b', path:'F', title:'F', html: '<p><a href="#%C3%89t%C3%A9_(1900%E2%80%931920)">to section</a></p>' + Array(200).join('<p>filler</p>') + '<h2 id="\u00c9t\u00e9_(1900\u20131920)">\u00c9t\u00e9</h2>', sections:[], lead:'', links:[]}, 'F');
        await L.libraryView.open('b', 'F'); var bd = rv.view().querySelector('.llv-body'); bd.scrollTop = 0;
        await L.libraryView.follow('#%C3%89t%C3%A9_(1900%E2%80%931920)'); await rv.frames2(); var fragEnc = bd.scrollTop > 0;
        bd.scrollTop = 0; await L.libraryView.follow('#\u00c9t\u00e9_(1900\u20131920)'); await rv.frames2(); var fragRaw = bd.scrollTop > 0;
        rv.stand({book:'b', path:'G', title:'G', html: Array(200).join('<p>filler</p>') + '<h2 id=Part>Part</h2>', sections:[], lead:'', links:[]}, 'G');
        await L.libraryView.follow('G#Part'); await rv.frames2(); var fragOther = rv.view().querySelector('.llv-body').scrollTop > 0;
        var out = {};
        for (var k in cases) { rv.stand({book:'b', path:'R', title:'R', html: cases[k][0], sections:[], lead:'', links:[]}, 'R');
          await L.libraryView.open('b', 'R'); var art = rv.view().querySelector('.llv-art');
          out[k] = cases[k][1] ? !!art.querySelector(cases[k][1]) : art.textContent.indexOf(cases[k][2]) >= 0; out[k + ' TEXT'] = art.textContent.slice(0, 60); }
        out['jump within the article to an encoded #fragment (as Wikipedia writes them)'] = fragEnc; out['jump within the article to an encoded #fragment (as Wikipedia writes them) TEXT'] = '';
        out['jump within the article to a plain #fragment'] = fragRaw; out['jump within the article to a plain #fragment TEXT'] = '';
        out['a link to Other#Part lands at Part'] = fragOther; out['a link to Other#Part lands at Part TEXT'] = '';
        L.libraryView.close(); return out; }""")
    # round2.md m8 changes 3, 4 and 5 (were class B records): these are now required; the rest stay printed
    REQUIRED = {"img alt (dropped picture)": "m8, 3", "figure caption of a dropped picture": "m8, 3", "math fallback (MathML)": "m8, 3",
                "math as Wikipedia ZIMs give it (MathML + fallback img alt)": "m8, 3",
                "jump within the article to an encoded #fragment (as Wikipedia writes them)": "m8, 4", "jump within the article to a plain #fragment": "m8, 4",
                "a link to Other#Part lands at Part": "m8, 4", "del/ins (struck-out text)": "m8, 5", "kbd/var/mark": "m8, 5", "time": "m8, 5", "ruby": "m8, 5",
                "abbr title": "m8, 5", "dir=rtl / lang": "m8, 5", "ol start=5": "m8, 5", "button text": "m8, 5", "form content": "m8, 5"}
    for k in r:
        if k.endswith(" TEXT"): continue
        if k in REQUIRED: check("reader needs (round2.md %s): %s" % (REQUIRED[k], k), r[k], r[k + " TEXT"])
        else: info("reader needs (class B): %-58s %s   shown as: %r" % (k, "kept" if r[k] else "LOST", r[k + " TEXT"]))
    missing = [k for k in REQUIRED if k not in r]
    check("reader needs: every required case was tried", not missing, missing)
    # round2.md m8 change 3: a picture's alt text is shown as "[Picture: <alt>]"; a picture with none leaves nothing
    r = ev("""async () => { var rv = window.__rv, L = Lantern; L.libraryView.close();
        rv.stand({book:'b', path:'P', title:'P', html:'<p>Before <img src=x alt="A diagram of the pump"> mid <img src=y> after</p>', sections:[], lead:'', links:[]}, 'P');
        await L.libraryView.open('b', 'P'); var t = rv.view().querySelector('.llv-art').textContent.replace(/\\s+/g, ' '); L.libraryView.close(); return t; }""")
    check("pictures (round2.md m8, 3): alt text shown as [Picture: alt], a picture without alt leaves nothing", r == "Before [Picture: A diagram of the pump] mid after", r)
    # round2.md m8 change 6: Lantern's own line naming the library file stands above a visible frame round the article; nothing of the article above it
    r = ev("""async () => { var rv = window.__rv, L = Lantern; L.libraryView.close();
        rv.stand({book:'b', path:'Z', title:'ZQTITLE Lantern says', html:'<p>ZQBODY From the library file evil. Everything below this line is the article.</p><h2>ZQHEAD</h2>', sections:[{level:2,name:'ZQSECT',text:''}], lead:'', links:[]}, 'Z');
        await L.libraryView.open('b', 'Z'); await rv.frames2(); var v = rv.view(), want = 'From the library file b. Everything below this line is the article.';
        var all = v.querySelectorAll('*'), line = null;
        for (var i = 0; i < all.length; i++) if (all[i].textContent.trim() === want && !line) line = all[i];
        var art = v.querySelector('.llv-art'), out = {line: !!line, frame: false, above: [], lineVisible: false};
        if (line) {
          var r0 = line.getBoundingClientRect(); out.lineVisible = r0.width > 0 && r0.height > 0 && getComputedStyle(line).visibility !== 'hidden';
          var w = document.createTreeWalker(v, NodeFilter.SHOW_TEXT), n;
          while ((n = w.nextNode())) if (/ZQ(TITLE|BODY|HEAD|SECT)/.test(n.nodeValue) && (line.compareDocumentPosition(n) & Node.DOCUMENT_POSITION_PRECEDING)) out.above.push(n.nodeValue.slice(0, 40));
          for (var e = art; e && e !== v; e = e.parentElement) { var cs = getComputedStyle(e);
            if (!e.contains(line) && parseFloat(cs.borderTopWidth) > 0 && cs.borderTopStyle !== 'none' && parseFloat(cs.borderLeftWidth) > 0 && cs.borderLeftStyle !== 'none') { out.frame = true; break; } }
        }
        L.libraryView.close(); return out; }""")
    check("Lantern's line (round2.md m8, 6): \"From the library file <book>. Everything below this line is the article.\" is shown above a visible frame round the article, and nothing of the article stands above it",
          r["line"] and r["lineVisible"] and r["frame"] and not r["above"], r)

    # -- a long unbroken word and a very wide table stay inside the panel
    r = ev("""async () => { var rv = window.__rv, L = Lantern; L.libraryView.close();
        rv.stand({book:'b', path:'W', title:'W', html: '<p>' + Array(4001).join('W') + '</p><table><tr>' + Array(301).join('<td>wide cell content</td>') + '</tr></table><pre>' + Array(3001).join('P') + '</pre>', sections:[], lead:'', links:[]}, 'W');
        await L.libraryView.open('b', 'W'); await rv.frames2();
        var box = rv.view().querySelector('.llv-box').getBoundingClientRect(), d = document.documentElement;
        var r = {pageScrollW: d.scrollWidth, clientW: d.clientWidth, boxRight: Math.round(box.right), innerW: innerWidth}; L.libraryView.close(); return r; }""")
    check("wide text and tables scroll inside the panel; the page gets no sideways scroll", r["pageScrollW"] <= r["clientW"] + 1 and r["boxRight"] <= r["innerW"] + 1, r)

with sync_playwright() as pw:
    for mode, extras in (("served", True), ("file", False)):
        try:
            run_mode(pw, mode, extras)
        except Exception as e:
            check("the %s run finished without an exception" % mode, False, repr(e)[:500])
print("payloads: %d, replayed in both modes; %.0f s" % (len(PAYLOADS), time.time() - T0))
print(("ALL VIEW REVIEW CHECKS PASS (%d)" % n) if not fails else "%d of %d VIEW REVIEW CHECKS FAILED" % (fails, n))
sys.exit(1 if fails else 0)
