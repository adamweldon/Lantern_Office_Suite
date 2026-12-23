# turtle_play_1266.py -- order k1 of 2026-12-22 (CODE, TURTLE_LANG, TURTLE_PLAY), written before it was built: colours,
# thickness, sums, numbers with names and words of one's own in Turtle Code; a mistake said with its line and the line
# selected; the drawing at once, fast, slow or a step at a time; the hook Lantern.turtleTools. On 1.24.65 there are none.
# "hold" rows are right today and must stay so.
# Usage: python3 tests/browser/turtle_play_1266.py [candidate inner source]
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from code_harness_1266 import *  # noqa: F401,F403

C = Checks("TURTLE PLAY")
pages, cut = pages_for(source(sys.argv), "TURTLE_LANG", "TURTLE_PLAY")
S = Served(pages)
BOXCSS = BOX["code"]
PIC = "() => document.querySelector(\"canvas[aria-label='Turtle drawing']\").toDataURL()"
MSG = "() => { var c = document.querySelector(\"canvas[aria-label='Turtle drawing']\"); return c.nextSibling.textContent; }"
SQ = "TO SQUARE :SIZE\nREPEAT 4 [ FD :SIZE RT 90 ]\nEND\n"


def plan(pg, src):
    return ev(pg, "(s) => Lantern.turtle.plan(s)", src) or {"moves": [], "error": {"line": -1, "msg": "no plan"}}


def end(r):
    m = r["moves"][-1] if r["moves"] else None
    return [round(m["x1"], 3) + 0.0, round(m["y1"], 3) + 0.0, m["h1"]] if m else None


def run(pg, src):
    pg.fill(BOXCSS, src)
    press(pg, css="button[aria-label='Run program']")
    return ev(pg, MSG)


def painted(pg, rgb):
    return ev(pg, """(c) => { var v = document.querySelector("canvas[aria-label='Turtle drawing']"), d = v.getContext('2d').getImageData(0, 0, v.width, v.height).data, n = 0;
      for (var i = 0; i < d.length; i += 4) if (d[i + 3] > 250 && d[i] === c[0] && d[i + 1] === c[1] && d[i + 2] === c[2]) n++; return n; }""", rgb)


def examples(pg):
    out = []
    for i in range(7):
        pg.select_option("select[aria-label='Example programs']", str(i))
        press(pg, "Load example")
        out.append(ev(pg, PIC))
    return out


try:
    with sync_playwright() as p:
        b, pg, errs, dialogs = start(p, S.url("index.html"), "code")
        # the language
        for name, src, want in [
            ("a sum: FD 10 * 2 + 5", "FD 10 * 2 + 5", [0, -25, 0]),
            ("times before plus, and brackets", "FD (2 + 3) * 4 FD 2 + 3 * 4", [0, -34, 0]),
            ("50 - 10 and 50-10 are 40", "FD 50 - 10 BK 50-10 FD 7", [0, -7, 0]),
            ("a negative number after a space", "RT 90 FD -50", [-50, 0, 90]),
            ("MAKE and :N, counted up in a loop", "MAKE \"N 5\nREPEAT 3 [ FD :N MAKE \"N :N * 2 ]", [0, -35, 0]),
            ("a word of one's own with a number", SQ + "SQUARE 50 PU FD 10", [0, -10, 360]),
            ("...used above where it is taught, small letters or capitals", "bar 20\nto Bar :a\nfd :A\nend", [0, -20, 0]),
            ("...with two numbers, and one word using another", "TO A :X :Y\nFD :X\nB :Y\nEND\nTO B :X\nRT 90 FD :X LT 90\nEND\nA 30 40", [40, -30, 0]),
            ("...a number of its own inside, not the one outside", "MAKE \"X 5\nTO A :X\nMAKE \"X :X + 1\nFD :X\nEND\nA 10 FD :X", [0, -16, 0]),
        ]:
            r = plan(pg, src)
            C.ok("language: " + name, r["error"] is None and end(r) == want, [r["error"], end(r)])
        r = plan(pg, "COLOR RED WIDTH 5 FD 10\nCOLOUR blue PU FD 5 HOME")
        C.ok("language: COLOR (COLOUR) and WIDTH are on the moves after them; PU and HOME draw nothing",
             [[m["text"], m["line"], m["draw"], m["w"]] for m in r["moves"]] == [["COLOR RED", 1, False, 2], ["WIDTH 5", 1, False, 5], ["FD 10", 1, True, 5], ["COLOUR blue", 2, False, 5], ["PU", 2, False, 5], ["FD 5", 2, False, 5], ["HOME", 2, False, 5]] and r["moves"][2]["c"] == "#dc2626", r["moves"])
        known = "Words I know: FD, BK, RT, LT, REPEAT n [ ... ], PU, PD, HOME, COLOR, WIDTH, MAKE, TO ... END."
        for name, src, line, want in [
            ("a word it does not know", "FD 5\nJUMP 5", 2, "Line 2: I don't know the word \"JUMP\". " + known),
            ("a number left out", "\nFD\nRT 90", 2, "Line 2: FD needs a number after it, like: FD 50"),
            ("REPEAT with no [", "REPEAT 4 FD 5", 1, "Line 1: REPEAT 4 needs [ brackets ] around the steps to repeat."),
            ("a [ never closed: the line of the REPEAT", "FD 1\nREPEAT 4 [\nFD 5\nRT 90", 2, "Line 2: A [ was opened but never closed with ]."),
            ("a ] too many", "FD 5\n]", 2, "Line 2: There is a ] with no REPEAT [ before it."),
            ("a number run into a word", "FD 80RT 90", 1, "Line 1: I can\u2019t read \u201c80RT\u201d as a number. Put a space after the number."),
            ("two numbers with nothing between", "FD 50 -10", 1, "Line 1: I don't know the word \"-10\". " + known),
            ("a colour it does not have", "COLOR PURPEL", 1, "Line 1: COLOR needs one of these after it: BLACK, GRAY, RED, ORANGE, YELLOW, GREEN, BLUE, PURPLE, PINK, BROWN, WHITE."),
            ("a thickness out of reach", "WIDTH 99", 1, "Line 1: WIDTH goes from 1 to 40."),
            ("a name with no number yet", "FD :N", 1, "Line 1: :N has no number yet. Give it one first: MAKE \"N 50"),
            ("divided by zero", "FD 5\nFD 5 / 0", 2, "Line 2: This divides by zero."),
            ("TO with no END", "FD 5\nTO A\nFD 5", 2, "Line 2: This TO has no END after it."),
            ("END with no TO", "FD 5\nEND", 2, "Line 2: There is an END with no TO before it."),
            ("a word that is taken", "TO FD\nBK 5\nEND", 1, "Line 1: FD is already a word. Choose another name."),
            ("TO inside REPEAT", "REPEAT 2 [\nTO A\nEND ]", 2, "Line 2: TO can only stand on its own, not inside REPEAT or another TO."),
            ("a word that calls itself for ever", "TO A\nFD 1\nA\nEND\nA", 3, "Line 3: A keeps calling itself and never ends."),
            ("too long: the old limit and words", "REPEAT 100 [ REPEAT 200 [ FD 1 ] ]", 1, "Line 1: That program is too long to draw (over 20,000 steps). Try smaller REPEAT counts."),
            ("a loop of nothing ends too", "REPEAT 1000000000 [ ]", 1, "Line 1: That program is too long to draw (over 20,000 steps). Try smaller REPEAT counts."),
        ]:
            e = plan(pg, src)["error"] or {}
            C.ok("mistake: " + name, e.get("line") == line and e.get("msg") == want, e)
        C.ok("a mistake found while drawing keeps the moves before it", len(plan(pg, "FD 5\nRT 90\nFD 5 / 0")["moves"]) == 2)
        # the screen
        run(pg, "COLOR RED\nWIDTH 6\nFD 80")
        red = painted(pg, [220, 38, 38])
        C.ok("COLOR RED, WIDTH 6, FD 80 is a red line 6 thick", 380 <= (red or 0) <= 560, red)
        m = run(pg, "FD 50\nRT 90\nFLY 50\nFD 10")
        sel = ev(pg, "() => { var t = document.activeElement; return t.value === undefined ? null : [t.getAttribute('aria-label'), t.value.slice(t.selectionStart, t.selectionEnd)]; }")
        C.ok("Run with a mistake: said with its line, and that line is selected", str(m).startswith("Line 3: I don't know the word \"FLY\"") and sel == ["Your program", "FLY 50"], [m, sel])
        prog = SQ + "COLOR GREEN\nSQUARE 60\nRT 45\nWIDTH 4\nFD 40"
        run(pg, prog)
        whole = ev(pg, PIC)
        C.ok("a right one says Done as before", ev(pg, MSG) == "Done. Change something and run again \u2014 predict first, then look.", ev(pg, MSG))
        first = press(pg, css="#tc-step")
        C.ok("Step after a finished drawing begins again and says what it did", first and ev(pg, MSG) == "Step 1 of 12: COLOR GREEN (line 4)", ev(pg, MSG))
        half = ev(pg, PIC)
        seen = []
        for _ in range(11):
            press(pg, css="#tc-step", wait=20)
            seen.append(ev(pg, MSG))
        C.ok("...each step named with its line, to the last", first and seen[0] == "Step 2 of 12: FD :SIZE (line 2)" and seen[-1] == "Step 12 of 12: FD 40 (line 8)", seen)
        C.ok("...and the last picture is the one Run draws, dot for dot", first and half != whole and ev(pg, PIC) == whole)
        press(pg, css="#tc-step")
        pg.fill(BOXCSS, "FD 5\nRT 10")
        press(pg, css="#tc-step")
        C.ok("the program changed in the middle: Step begins the new one", ev(pg, MSG) == "Step 1 of 2: FD 5 (line 1)", ev(pg, MSG))
        slow = there(pg, "#tc-speed")
        if slow:
            C.ok("Speed has three ways, at once first", ev(pg, "() => Array.prototype.map.call(document.querySelectorAll('#tc-speed option'), function (o) { return o.textContent; })") == ["Speed: at once", "Speed: fast", "Speed: slow"] and ev(pg, "() => document.getElementById('tc-speed').value") == "0")
            C.ok("Stop is off while nothing moves", ev(pg, "() => document.getElementById('tc-stop').disabled") is True)
            pg.select_option("#tc-speed", label="Speed: slow")
            run(pg, prog)
            pg.wait_for_timeout(600)
            C.ok("slow: after most of a second it is still drawing", ev(pg, MSG) == "Drawing\u2026" and ev(pg, PIC) != whole, ev(pg, MSG))
            press(pg, css="#tc-stop")
            m = ev(pg, MSG)
            held = ev(pg, PIC)
            pg.wait_for_timeout(700)
            C.ok("Stop stops it and says where", str(m).startswith("Stopped at step ") and str(m).endswith(" of 12. Step goes on from here.") and ev(pg, PIC) == held, m)
            k = int(str(m).split(" ")[3]) if str(m).startswith("Stopped at step ") else 0
            press(pg, css="#tc-step")
            C.ok("...Step goes on from there", str(ev(pg, MSG)).startswith("Step %d of 12: " % (k + 1)), ev(pg, MSG))
            pg.select_option("#tc-speed", label="Speed: fast")
            run(pg, prog)
            pg.wait_for_timeout(1200)
            C.ok("fast: finished, the same picture", ev(pg, PIC) == whole and str(ev(pg, MSG)).startswith("Done."), ev(pg, MSG))
            run(pg, "REPEAT 90 [ REPEAT 100 [ FD 1 RT 1 ] ]")
            pg.wait_for_timeout(15000)
            C.ok("fast: 18,000 steps are done within 15 seconds", str(ev(pg, MSG)).startswith("Done."), ev(pg, MSG))
            pg.select_option("#tc-speed", label="Speed: slow")
            run(pg, prog)
            press(pg, "Clear")
            pg.wait_for_timeout(600)
            C.ok("Clear in the middle: the paper stays empty", painted(pg, [22, 163, 74]) == 0 and painted(pg, [22, 128, 60]) == 0)
            run(pg, prog)
            pg.evaluate("() => { location.hash = ''; }")
            pg.wait_for_timeout(600)
            C.ok("the tile left in the middle: no error", not errs, errs)
        else:
            C.ok("the Speed list is there", False)
        go(pg, "code")
        C.ok("opened again: the program kept, drawn at once, the page not scrolled to it by a mistake", ev(pg, "() => document.activeElement !== document.querySelector(\"textarea[aria-label='Your program']\")") and ev(pg, "(s) => document.querySelector(\"textarea[aria-label='Your program']\").value === s", prog) and ev(pg, PIC) == whole)
        more = text(pg, "#tc-more") or ""
        C.ok("the new words are written under the old table", all(w in more for w in ["COLOR RED", "WIDTH 5", "TO SQUARE :SIZE", "MAKE \"N 10", "FD :N * 2 + 5"]), more[:200])
        # the hook for other modules
        pg.evaluate("""() => { Lantern.turtleTools = (Lantern.turtleTools || []).concat([{ label: 'Probe tool', title: 'A tool of the check', run: function (api) { window.__api = [api.get(), !!api.canvas.getContext]; api.set('FD 33'); api.say('Said.', false); } }]); }""")
        go(pg, "code")
        press(pg, "Probe tool")
        C.ok("Lantern.turtleTools: a button of another module, given the text, the canvas, set and say", ev(pg, "() => window.__api") == [prog, True] and ev(pg, "() => document.querySelector(\"textarea[aria-label='Your program']\").value") == "FD 33" and ev(pg, MSG) == "Said." and not there(pg, "#x-row"), ev(pg, MSG))
        pics = examples(pg)
        g = guide(pg, "code")
        C.ok("hold: seven examples draw seven pictures", len(set(pics)) == 7)
        C.ok("no page error", not errs, errs)
        b.close()
        for n in ("TURTLE_LANG", "TURTLE_PLAY"):
            if n not in cut:
                C.ok("the page with %s cut out" % n, False, "not in the file")
                continue
            b, pg, errs, _ = start(p, S.url("no_%s.html" % n), "code")
            C.ok("%s cut out: Turtle Code as in 1.24.65, the seven examples dot for dot" % n, examples(pg) == pics and not errs, errs)
            C.ok("%s cut out: the guide is the same (no section added)" % n, guide(pg, "code") == g)
            b.close()
        b, pg, errs, _ = start(p, S.url("index.html"), "code", phone=True)
        C.ok("phone: Speed, Step and Stop there and all of it fits across", there(pg, "#tc-speed") and there(pg, "#tc-step") and there(pg, "#tc-stop") and fits(pg) and not errs, errs)
        b.close()
except Exception as e:
    C.ok("the check ran to its end", False, e)
finally:
    S.close()
C.end()
