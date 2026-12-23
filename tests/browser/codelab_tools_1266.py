# codelab_tools_1266.py -- order k3 of 2026-12-22 (CODELAB_APP, CODELAB_PANELS, CODELAB_TOOLS), written before it was
# built: Go to line, the parts of a program as a list, letters larger and smaller, where the cursor is and which bracket
# closes which; and the hook Lantern.codeTools. On 1.24.65 Code Lab has none of them. "hold" rows are right today.
# Usage: python3 tests/browser/codelab_tools_1266.py [candidate inner source]
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from code_harness_1266 import *  # noqa: F401,F403

C = Checks("CODELAB TOOLS")
pages, cut = pages_for(source(sys.argv), "CODELAB_TOOLS")
S = Served(pages)
INO = """#include <Servo.h>
/* void old() {
} */
struct Pump {
  int pin;
};

int limit(int v, int top) {
  if (v > top) { return top; }  // void fake() {
  return v;
}

void setup() {
  Serial.begin(9600);
  Serial.println("void text() {");
}

void loop()
{
  int a[] = { 1, 2 };
  limit(a[0], 5);
}
"""
JS = "function area(w, h) {\n  return w * h;\n}\nvar twice = function (x) { return 2 * x; };\nconst add = (a, b) => a + b;\nclass Tank {\n}\nif (area(1, 2)) {\n  console.log(\"function no() {\");\n}\n"
PY = "import os\n\nclass Tank:\n    def fill(self):\n        pass\n\n# def no():\ndef main():\n    print('def no():')\n"
ST = "FUNCTION Scale : REAL\nVAR_INPUT\n    x : INT;\nEND_VAR\nScale := 1.0;\nEND_FUNCTION\n\nPROGRAM Main\n(* PROGRAM Old *)\nEND_PROGRAM\n"


def where(pg):
    return text(pg, "#cl-where")


def caret(pg, before):
    """the cursor put just before these words, as a tap there would, and the page given time to say where"""
    pg.evaluate("""(w) => { var t = document.querySelector('textarea.cl-ta'), i = t.value.indexOf(w); t.focus(); t.setSelectionRange(i, i); t.dispatchEvent(new MouseEvent('mouseup', { bubbles: true })); }""", before)
    pg.wait_for_timeout(400)
    return where(pg)


def picked(pg):
    return ev(pg, "() => { var t = document.querySelector('textarea.cl-ta'); return t.value.slice(t.selectionStart, t.selectionEnd); }")


def parts(pg):
    return ev(pg, "() => { var s = document.getElementById('cl-parts'); return s && s.style.display !== 'none' ? Array.prototype.map.call(s.options, function (o) { return o.textContent; }) : null; }")


def outline(pg, src, lang):
    return ev(pg, "(a) => Lantern.codeOutline(a[0], a[1]).map(function (x) { return x.name + ' ' + x.line; })", [src, lang])


try:
    with sync_playwright() as p:
        b, pg, errs, dialogs = start(p, S.url("index.html"), "codelab")
        C.ok("outline: Arduino: functions and a struct; not a comment, a string, an if or a call", outline(pg, INO, "arduino") == ["Pump 4", "limit 8", "setup 13", "loop 18"], outline(pg, INO, "arduino"))
        C.ok("outline: JavaScript: function, = function, =>, class", outline(pg, JS, "javascript") == ["area 1", "twice 4", "add 5", "Tank 6"], outline(pg, JS, "javascript"))
        C.ok("outline: Python: def and class, inside a class too", outline(pg, PY, "python") == ["Tank 3", "fill 4", "main 8"], outline(pg, PY, "python"))
        C.ok("outline: Structured Text: FUNCTION and PROGRAM", outline(pg, ST, "st") == ["Scale 1", "Main 8"], outline(pg, ST, "st"))
        C.ok("outline: ladder has no parts; an empty program neither", outline(pg, "XIC(A)OTE(B);", "ladder") == [] and outline(pg, "", "arduino") == [])
        lost = ev(pg, """() => { var bad = []; Lantern.codeExamples.forEach(function (x) { if (x.lang !== 'arduino') return;
            var n = Lantern.codeOutline(x.text, x.lang).map(function (o) { return o.name; }); if (n.indexOf('setup') < 0 || n.indexOf('loop') < 0) bad.push(x.id); }); return bad; }""")
        C.ok("outline: every Arduino example of Lantern's has its setup and loop", lost == [], lost)

        files(pg, "Pump", "arduino", INO)
        C.ok("the parts are a list under the editor", parts(pg) == ["Parts (4)\u2026", "Pump (line 4)", "limit (line 8)", "setup (line 13)", "loop (line 18)"], parts(pg))
        if parts(pg):
            pg.select_option("#cl-parts", label="setup (line 13)")
            pg.wait_for_timeout(100)
        C.ok("...picking one goes to its line, and the list is ready again", picked(pg) == "void setup() {" and ev(pg, "() => document.getElementById('cl-parts').value") == "", picked(pg))
        dialogs["answers"], dialogs["seen"] = ["21"], []
        press(pg, css="#cl-goto")
        C.ok("Go to line asks, and goes there", dialogs["seen"] == ["Go to line (1 to 23):"] and picked(pg) == "  limit(a[0], 5);", [dialogs["seen"], picked(pg)])
        dialogs["answers"], dialogs["seen"] = ["2"], []
        pg.focus("textarea.cl-ta")
        pg.keyboard.press("Control+g")
        pg.wait_for_timeout(100)
        C.ok("...Ctrl+G too", len(dialogs["seen"]) == 1 and picked(pg) == "/* void old() {", picked(pg))
        for bad in ("99", "0", "abc"):
            dialogs["answers"] = [bad]
            press(pg, css="#cl-goto")
            C.ok("...%s: said, the cursor stays" % bad, text(pg, "#cl-kit-say") == "There is no line %s: this program has 23." % bad and picked(pg) == "/* void old() {", text(pg, "#cl-kit-say"))
        C.ok("where the cursor is", caret(pg, "int pin") == "Line 5, column 3", where(pg))
        C.ok("at a { : the line it is closed on, comments and strings not counted", caret(pg, "{\n  if (v") == "Line 8, column 27. This { is closed on line 11.", where(pg))
        C.ok("at a } : the line it closes", caret(pg, "}\n\nvoid setup") == "Line 11, column 1. This } closes the { on line 8.", where(pg))
        C.ok("inside a comment a bracket is only a letter", caret(pg, "{\n} */") == "Line 2, column 15", where(pg))
        files(pg, "Broken", "arduino", "void setup() {\n  if (1) {\n}\n\nvoid loop() {\n}\n")
        C.ok("a { never closed is said", caret(pg, "{\n  if") == "Line 1, column 14. This { is never closed.", where(pg))
        files(pg, "Broken 2", "javascript", "var a = 1;\n}\n")
        C.ok("a } that closes nothing is said", caret(pg, "}") == "Line 2, column 1. This } closes nothing.", where(pg))
        pg.focus("textarea.cl-ta")
        pg.keyboard.press("Control+End")
        pg.keyboard.type("function late() {}")
        pg.wait_for_timeout(500)
        C.ok("the list follows the typing", parts(pg) == ["Parts (1)\u2026", "late (line 3)"], parts(pg))
        files(pg, "Rung", "ladder", "XIC(A)OTE(B);\n")
        C.ok("no parts: no list", there(pg, "#cl-parts") and parts(pg) is None, parts(pg))

        look = "() => { var g = function (s) { var c = getComputedStyle(document.querySelector(s)); return c.fontSize + ' ' + c.lineHeight; }; return [g('.cl-ta'), g('.cl-hl'), g('.cl-gut pre')]; }"
        press(pg, css="#cl-larger")
        C.ok("A+: the letters are larger, the coloured copy and the numbers with them, the lines as far apart", ev(pg, look) == ["16px 20px"] * 3, ev(pg, look))
        press(pg, css="#cl-larger")
        C.ok("...18 is the largest", ev(pg, look) == ["18px 20px"] * 3 and ev(pg, "() => document.getElementById('cl-larger').disabled") is True, ev(pg, look))
        go(pg, "codelab")
        C.ok("...remembered", ev(pg, look) == ["18px 20px"] * 3, ev(pg, look))
        for _ in range(3):
            press(pg, css="#cl-smaller")
        C.ok("A\u2212: 12 is the smallest", ev(pg, look) == ["12px 20px"] * 3 and ev(pg, "() => document.getElementById('cl-smaller').disabled") is True, ev(pg, look))

        C.ok("Backup calls the size by name, not by its key", ev(pg, "() => Lantern.backupRestore.label('codelab.size')") == "The size of the letters in Code Lab")

        # the hook for other modules
        pg.evaluate("""() => { Lantern.codeTools = (Lantern.codeTools || []).concat([{ label: 'Probe tool', title: 'A tool of the check', run: function (api) { window.__api = [api.lang(), api.ed.get(), typeof api.save]; api.say('Said.', false); } },
            { build: function () { throw new Error('a tool that breaks'); } }]); }""")
        go(pg, "codelab")
        press(pg, "Probe tool")
        C.ok("Lantern.codeTools: a button of another module, given the editor, the language, save and say; one that breaks is left out", ev(pg, "() => window.__api") == ["ladder", "XIC(A)OTE(B);\n", "function"] and text(pg, "#cl-kit-say") == "Said." and not there(pg, "#x-row"), [ev(pg, "() => window.__api"), text(pg, "#cl-kit-say")])
        # what works today
        files(pg, "Hold", "javascript", "console.log(2 + 3);\n")
        press(pg, "\u25b6 Run", wait=1500)
        C.ok("hold: JavaScript runs", "5" in (text(pg, ".cl-out pre") or ""))
        pg.fill("textarea.cl-ta", "var a = (1;\n")
        press(pg, "\u2713 Check")
        C.ok("hold: Check marks the line red", ev(pg, "() => document.querySelectorAll('.cl-gut .bad').length") == 1)
        pg.wait_for_timeout(800)
        C.ok("hold: saved as typed", ev(pg, "() => Lantern.codeFiles.current().text") == "var a = (1;\n")
        pg.keyboard.press("Control+f")
        g = guide(pg, "codelab")
        C.ok("no page error", not errs, errs)
        b.close()
        if cut:
            b, pg, errs, _ = start(p, S.url("no_CODELAB_TOOLS.html"), "codelab")
            C.ok("cut out: Code Lab opens and edits, nothing of it left, the guide the same", not errs and not there(pg, "#cl-goto") and bool(code(pg)) and guide(pg, "codelab") == g, errs)
            b.close()
        else:
            C.ok("the page with CODELAB_TOOLS cut out", False, "not in the file")
        b, pg, errs, _ = start(p, S.url("index.html"), "codelab", phone=True)
        C.ok("phone: the row is there and fits across", there(pg, "#cl-goto") and fits(pg) and not errs, errs)
        b.close()
except Exception as e:
    C.ok("the check ran to its end", False, e)
finally:
    S.close()
C.end()
