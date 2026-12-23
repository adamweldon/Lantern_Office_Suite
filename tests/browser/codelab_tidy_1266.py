# codelab_tidy_1266.py -- order k4 of 2026-12-22 (CODELAB_TIDY), written before it was built: Tidy puts every line's
# indent right (the Arduino IDE's Auto Format), for Arduino, JavaScript and Structured Text; Lantern.codeTidy(text, lang).
# On 1.24.65 there is none. The rule every row holds: only spaces and tabs at the two ends of a line may change.
# Order k3 builds the row the button stands in; without k3 the harness lays one (code_harness_1266.py, ROWS).
# Usage: python3 tests/browser/codelab_tidy_1266.py [candidate inner source]
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from code_harness_1266 import *  # noqa: F401,F403

C = Checks("CODELAB TIDY")
pages, cut = pages_for(source(sys.argv), "CODELAB_TIDY")
S = Served(pages)
# (name, language, the program as it should stand); the check flattens it (every indent off) and tidies it back
WHOLE = [
    ("blocks, else, for", "arduino", "void loop() {\n  if (a) {\n    b();\n  } else if (c) {\n    d();\n  } else {\n    for (int i = 0; i < 3; i++) {\n      e(i);\n    }\n  }\n}"),
    ("a brace on a line of its own", "arduino", "void loop()\n{\n  if (a)\n  {\n    b();\n  }\n  else\n  {\n    c();\n  }\n}"),
    ("bodies with no braces, one in another", "arduino", "void loop() {\n  if (a)\n    for (;;)\n      b();\n  else\n    c();\n  while (d)\n    e();\n  f();\n}"),
    ("switch: case one in, its lines two", "arduino", "void loop() {\n  switch (k) {\n    case 1:\n      a();\n      break;\n    case 'x': b(); break;\n    default:\n      c();\n  }\n  d();\n}"),
    ("a class: public: at the edge of its class", "arduino", "class Pump {\npublic:\n  int pin;\n  void on() {\n    x = 1;\n  }\nprivate:\n  int x;\n};"),
    ("a list, and an enum", "arduino", "int t[] = {\n  1,\n  2\n};\nenum State {\n  IDLE,\n  RUN\n};"),
    ("do ... while", "arduino", "void f() {\n  do {\n    a();\n  } while (b);\n  c();\n}"),
    ("brackets in strings, characters and comments do not count", "arduino", "void f() {\n  a(\"{\");  // }\n  b('{');  /* { */\n  c();\n}"),
    ("# lines stay at the edge", "arduino", "#include <Servo.h>\nvoid f() {\n#ifdef X\n  a();\n#endif\n  b();\n}"),
    ("a function given to a function, an object", "javascript", "foo(function () {\n  a();\n});\nvar o = {\n  a: 1,\n  b: [\n    2,\n    3\n  ]\n};\nfunction f() {\n  return {\n    c: 4\n  };\n}"),
    ("no semicolons", "javascript", "function f() {\n  a()\n  b()\n  if (c) {\n    d()\n  }\n  return 1\n}"),
    ("a bracket inside a regular expression", "javascript", "function f(s) {\n  var r = /[{(]/;\n  return s.replace(/\\}/g, r);\n}"),
    ("IF, FOR, CASE", "st", "PROGRAM A\nVAR\n    x : BOOL;\nEND_VAR\nIF x THEN\n    y := 1;\nELSIF z THEN\n    FOR i := 1 TO 3 DO\n        q := i;\n    END_FOR;\nELSE\n    CASE n OF\n        0:\n            n := 1;\n        1, 2: n := 2;\n    ELSE\n        n := 0;\n    END_CASE;\nEND_IF;\nEND_PROGRAM"),
]
# (name, language, before, after): what is kept as it stands
EXACT = [
    ("lines inside ( ) move with the line they belong to", "arduino", "void f() {\nfoo(1,\n    2);\n}", "void f() {\n  foo(1,\n      2);\n}"),
    ("a condition on two lines, then its block", "arduino", "void f() {\nif (a &&\n    b) {\nc();\n}\n}", "void f() {\n  if (a &&\n      b) {\n    c();\n  }\n}"),
    ("a sum on two lines", "arduino", "void f() {\nx = 1 +\n    2;\ny();\n}", "void f() {\n  x = 1 +\n      2;\n  y();\n}"),
    ("a comment of several lines moves as one", "arduino", "void f() {\n/* a\n   b */\nc();\n}", "void f() {\n  /* a\n     b */\n  c();\n}"),
    ("a #define of two lines is left as it is", "arduino", "#define A(x) \\\n     foo(x)\nvoid f() {\na();\n}", "#define A(x) \\\n     foo(x)\nvoid f() {\n  a();\n}"),
    ("the text inside ` ` is not touched, its spaces at the ends neither", "javascript", "function f() {\nreturn `\n  keep  \n{`;\n}", "function f() {\n  return `\n  keep  \n{`;\n}"),
    ("tabs become the language's own spaces; spaces at the ends go; empty lines are empty", "arduino", "void f() {  \n\ta();\t\n\t\n}", "void f() {\n  a();\n\n}"),
    ("Python: only the ends of lines, and not inside a long string", "python", "def f():\n  x = 1   \n  s = '''a  \n b  '''  \n", "def f():\n  x = 1\n  s = '''a  \n b  '''\n"),
    ("ladder: only the ends of lines", "ladder", "  XIC(A)OTE(B);  \n", "  XIC(A)OTE(B);\n"),
    ("Structured Text: a body that stands one in stays one in", "st", "FUNCTION F : INT\nVAR\nEND_VAR\n    IF a THEN\n    F := 1;\n    END_IF;\nEND_FUNCTION", "FUNCTION F : INT\nVAR\nEND_VAR\n    IF a THEN\n        F := 1;\n    END_IF;\nEND_FUNCTION"),
]
WRONG = [
    ("a { never closed", "arduino", "void f() {\n  a();\n", 1, "Line 1: this { is never closed. Mend that first, then Tidy."),
    ("a ) too many", "arduino", "void f() {\n  a());\n}", 2, "Line 2: this ) closes nothing. Mend that first, then Tidy."),
    ("a [ closed by }", "javascript", "var a = [1, 2};\n", 1, "Line 1: this } closes nothing. Mend that first, then Tidy."),
    ("an IF never ended", "st", "x := 1;\nIF a THEN\ny := 1;\n", 2, "Line 2: IF is never closed. Mend that first, then Tidy."),
    ("an END_IF too many", "st", "x := 1;\nEND_IF;\n", 2, "Line 2: END_IF closes nothing. Mend that first, then Tidy."),
]


def tidy(pg, src, lang):
    return ev(pg, "(a) => Lantern.codeTidy(a[0], a[1])", [src, lang]) or {"text": None}


def flat(s):
    return "\n".join(x.lstrip(" \t") for x in s.split("\n"))


try:
    with sync_playwright() as p:
        b, pg, errs, dialogs = start(p, S.url("index.html"), "codelab")
        for name, lang, want in WHOLE:
            r = tidy(pg, flat(want), lang)
            C.ok("flattened and tidied, %s: %s" % (lang, name), r["text"] == want and tidy(pg, want, lang).get("changed") == 0, r)
        for name, lang, src, want in EXACT:
            r = tidy(pg, src, lang)
            C.ok("kept: " + name, r["text"] == want and tidy(pg, want, lang).get("changed") == 0, r)
        for name, lang, src, line, msg in WRONG:
            r = tidy(pg, src, lang)
            C.ok("not touched when it cannot be sure: " + name, r == {"text": src, "changed": 0, "line": line, "error": msg}, r)
        C.ok("nothing written, or a language it does not know: as it was", tidy(pg, "", "arduino").get("changed") == 0 and tidy(pg, " x ", "cobol").get("text") == " x ")
        r = ev(pg, r"""() => { var out = { moved: [], flat: [], twice: [], other: [], n: 0 };
          var ends = function (t) { return t.split('\n').map(function (l) { return l.trim(); }).join('\n'); };
          Lantern.codeExamples.concat(Lantern.codeLangs.list.map(function (l) { return { id: 'template ' + l.id, lang: l.id, text: l.template }; })).forEach(function (x) {
            var a = Lantern.codeTidy(x.text, x.lang), brace = x.lang === 'arduino' || x.lang === 'javascript'; out.n++;
            if (a.error || a.changed) out.moved.push(x.id);
            if (!brace) return;
            var f = x.text.split('\n').map(function (l) { return l.replace(/^[ \t]+/, ''); }).join('\n'), b = Lantern.codeTidy(f, x.lang);
            if (b.text !== x.text) out.flat.push(x.id);
            if (Lantern.codeTidy(b.text, x.lang).changed) out.twice.push(x.id);
            if (ends(b.text) !== ends(x.text)) out.other.push(x.id);
          }); return out; }""") or {}
        # (st-analog-scaling holds a FUNCTION whose body stands one in, and a PROGRAM whose body does not: both are right)
        C.ok("Lantern's own examples and new files (50) are tidy already: none is changed", r.get("n", 0) >= 50 and r.get("moved") == [], r)
        C.ok("...each Arduino and JavaScript one, flattened, comes back as it was; a second Tidy changes nothing; nothing but the ends of lines", r.get("flat") == [] and r.get("twice") == [] and r.get("other") == [], r)
        big = "void f() {\n" + "if (a) {\nb();\n}\n" * 1500 + "}\n"
        ms = ev(pg, "(s) => { var t = Date.now(), r = Lantern.codeTidy(s, 'arduino'); return r.changed === 4500 ? Date.now() - t : -1; }", big)
        C.ok("4,500 lines in under 2 seconds", ms is not None and 0 <= ms < 2000, ms)

        # the button
        messy = "void setup() {\npinMode(13, OUTPUT);\n}\n\nvoid loop() {\n      digitalWrite(13, HIGH);\ndelay(500);\n}\n"
        neat = "void setup() {\n  pinMode(13, OUTPUT);\n}\n\nvoid loop() {\n  digitalWrite(13, HIGH);\n  delay(500);\n}\n"
        files(pg, "Messy", "arduino", messy)
        say = "() => { var e = document.getElementById('cl-kit-say') || document.getElementById('x-say'); var x = document.getElementById('x-say'); return (x && x.textContent) || (e && e.textContent) || ''; }"
        pg.evaluate("() => { var t = document.querySelector('textarea.cl-ta'), i = t.value.indexOf('(500)'); t.focus(); t.setSelectionRange(i, i); }")
        there_is = press(pg, "Tidy")
        C.ok("Tidy: the lines stand right, and it says how many it moved", there_is and code(pg) == neat and ev(pg, say) == "Tidied 3 lines. Ctrl+Z takes it back.", [code(pg), ev(pg, say)])
        C.ok("...the cursor is where it was in the words", ev(pg, "() => { var t = document.querySelector('textarea.cl-ta'); return document.activeElement === t && t.value.slice(t.selectionStart, t.selectionStart + 5) === '(500)' && t.selectionStart === t.selectionEnd; }"))
        pg.keyboard.press("Control+z")
        pg.wait_for_timeout(80)
        C.ok("...one Ctrl+Z takes all of it back", there_is and code(pg) == messy, code(pg))
        pg.keyboard.press("Control+y")
        pg.wait_for_timeout(900)
        C.ok("...Ctrl+Y puts it back, and it is saved", ev(pg, "() => Lantern.codeFiles.current().text") == neat)
        press(pg, "Tidy")
        C.ok("again: Already tidy.", ev(pg, say) == "Already tidy.", ev(pg, say))
        files(pg, "Open", "arduino", "void setup() {\n  a();\n\nvoid loop() {\n}\n")
        press(pg, "Tidy")
        C.ok("a bracket never closed: said, its line selected, nothing changed", ev(pg, say) == "Line 1: this { is never closed. Mend that first, then Tidy." and code(pg) == "void setup() {\n  a();\n\nvoid loop() {\n}\n" and
             ev(pg, "() => { var t = document.querySelector('textarea.cl-ta'); return t.value.slice(t.selectionStart, t.selectionEnd); }") == "void setup() {", ev(pg, say))
        files(pg, "Snake", "python", "def f():\n   return 1  \n")
        press(pg, "Tidy")
        C.ok("Python: only the ends, and it says why", code(pg) == "def f():\n   return 1\n" and ev(pg, say) == "Tidied 1 line. Ctrl+Z takes it back. In Python the indents are part of the meaning, so they were left alone.", ev(pg, say))
        g = guide(pg, "codelab")
        C.ok("no page error", not errs, errs)
        b.close()
        if cut:
            b, pg, errs, _ = start(p, S.url("no_CODELAB_TIDY.html"), "codelab")
            C.ok("cut out: Code Lab opens and edits, no Tidy, the guide the same", not errs and not press(pg, "Tidy") and bool(code(pg)) and guide(pg, "codelab") == g, errs)
            b.close()
        else:
            C.ok("the page with CODELAB_TIDY cut out", False, "not in the file")
        b, pg, errs, _ = start(p, S.url("index.html"), "codelab", phone=True)
        C.ok("phone: the button is there and the page fits across", press(pg, "Tidy") and fits(pg) and not errs, errs)
        b.close()
except Exception as e:
    C.ok("the check ran to its end", False, e)
finally:
    S.close()
C.end()
