# Present tools of 2026-12-19: what the three present modules share (orders p2, p3, p4)

Fixed by the sub-lead. Workers copy it; they do not negotiate it. Characters outside ASCII are written here as
`\uXXXX` escapes, as they must be written in the code.

## What SLIDES gives (read in src/lantern.inner.html, 1.24.62)

- `present()` (SLIDES, about L3428) makes ONE element per show, `presentEl` (`div.present`: fixed, inset 0,
  z-index 100), appends it to `body`, and paints. `paint()` (L3433) empties it (`innerHTML = ""`) and puts in
  `.pslide` (`.st` title, `.psimg`, `.sb` body), `.pnav` ("3 / 12  \u00b7  tap or \u2192 next ...", fixed
  bottom 10px right 14px), `.pclose` (the \u2715, fixed top 10px right 12px, z-index 2), then calls every
  `Lantern.slidePresentHooks` entry with `{el: presentEl, doc, index, count}` (L3453, each in try/catch). The
  hooks of 1.24.62: SLIDES_THEMES (background, colour, `.st` colour = theme accent), SLIDES_TIMER (`.ptime`, fixed
  bottom 10px left 14px, re-added each paint). A hook runs again after EVERY paint, and what it drew is gone at the
  next paint; listeners on `presentEl` itself survive (only its children are replaced).
- Present's own keys (keydown on `document`, added before the first paint, L3475): Escape ends; ArrowRight, Space,
  PageDown, Enter next; ArrowLeft, PageUp, Backspace back; any other key is left alone (no preventDefault). A click
  anywhere in `presentEl` steps (on a touch screen the left third goes back); a swipe of more than 50 px on
  `presentEl` steps (touchstart/touchend). The last step past the end ends the show. Leaving full screen ends it.
- The position `i` is private: a hook cannot move the show. No `save` reaches a hook: `ctx.doc` is the live deck,
  but nothing a hook writes on it is saved until the person leaves the deck. So **no present tool writes on the
  deck.**

## The shared bar

Each present module re-adds its buttons after each paint into one bar, `div#sp-bar`, which the first of them to run
makes. Each module carries these two functions itself (copy them; do not reach for another module's):

```js
  var SP_BAR_CSS = "position:fixed;top:10px;left:12px;z-index:6;display:flex;flex-wrap:wrap;gap:6px;max-width:calc(100% - 76px);";
  var SP_BTN_CSS = "background:rgba(0,0,0,.35);color:#fff;border:1px solid rgba(255,255,255,.35);border-radius:999px;min-height:40px;padding:0 12px;font-size:13px;margin:0;";
  function spBar(el) {
    var bar = el.querySelector("#sp-bar");
    if (bar) return bar;
    function stop(e) { e.stopPropagation(); }
    bar = Lantern.el("div", { id: "sp-bar", role: "toolbar", "aria-label": "Show tools", style: SP_BAR_CSS });
    bar.addEventListener("click", stop);
    bar.addEventListener("touchstart", stop, { passive: true });
    bar.addEventListener("touchend", stop);
    el.appendChild(bar);
    return bar;
  }
  function spAdd(bar, btn, order) {
    btn.setAttribute("data-sp-order", String(order));
    var kids = bar.children;
    for (var i = 0; i < kids.length; i++) {
      if (Number(kids[i].getAttribute("data-sp-order")) > order) { bar.insertBefore(btn, kids[i]); return btn; }
    }
    bar.appendChild(btn);
    return btn;
  }
```

A button: `Lantern.el("button", {id, "class": "sp-btn", type: "button", text, title, "aria-pressed": "false",
style: SP_BTN_CSS})`. Its click handler calls `e.stopPropagation()`, does the toggle, then `this.blur()` (so Space
and Enter go on meaning "next" to Present, not "press the button again"). Pressed: `aria-pressed="true"` and the
style's background `rgba(255,255,255,.3)` (set both every time the state changes).

| order | id | text | title (exact) | key(s) | module |
|---|---|---|---|---|---|
| 10 | `sp-notes-btn` | Notes | `Speaker notes (S): shown on this screen, so on a shared or mirrored screen the audience sees them too` | S | p2 SLIDES_PRESENT_NOTES |
| 20 | `sp-black-btn` | Black | `Black screen (B): tap the screen or press B to come back` | B or . | p3 SLIDES_PRESENT_SCREEN |
| 30 | `sp-white-btn` | White | `White screen (W): tap the screen or press W to come back` | W or , | p3 |
| 40 | `sp-pointer-btn` | Pointer | `Pointer (L): hold the mouse button or a finger on the slide to show a red dot; while it is on, a tap does not change the slide` | L | p3 |
| 50 | `sp-progress-btn` | Progress | `Progress bar (G): how far through the deck; remembered on this device` | G | p4 SLIDES_PRESENT_PROGRESS |

The keys are from memory of the products, not read: B and W (and "." and ",", which PowerPoint and many remote
clickers send for black and white), L for Google Slides' laser pointer. N and P are left alone (PowerPoint's next
and previous), and so are the keys Present already takes.

## Keys

Each module adds ONE keydown listener on `document` per show (made at the first paint of a show, see "A new show"),
after Present's own, so Present's keys are handled first and are never touched. The listener:

- returns at once, doing nothing, when the show it was made for is no longer in the document (and removes itself:
  `document.removeEventListener("keydown", fn)`);
- ignores the event when `e.ctrlKey || e.metaKey || e.altKey`, and when `e.repeat`;
- compares `String(e.key).toLowerCase()` with its keys only; for one of them it does the toggle and calls
  `e.preventDefault()`; for any other key it does nothing at all (no preventDefault, no stopPropagation).

Escape and every key of Present keep working whatever is on: nothing here listens for them.

## A new show

`present()` makes a new `presentEl` for every show. A module keeps the element of the show it last saw (`var show =
null`) and its state; when a hook call brings `ctx.el !== show`, it is a new show: `show = ctx.el`, the state is set
back to its start (below), and the keydown listener is made for that show.

| state | at the start of each show | on a change of slide |
|---|---|---|
| notes strip (p2) | off, every show (yesterday's choice on a laptop must not put notes on today's projector) | kept, showing the new slide's notes |
| black / white (p3) | off | off: a step (a key of Present, a tap) shows the slide |
| pointer (p3) | off | kept |
| progress bar (p4) | as remembered on this device: `Lantern.store.get("slides.progress", false) === true` | kept, redrawn |

A module knows the slide changed when `ctx.index` differs from the index of its last hook call in the same show
(a hook call with the same index is a repaint only, which happens at nothing in 1.24.62, but must keep the state).

## Elements (all children of `ctx.el`, re-made after each paint while on; ids are unique)

| z-index | element | made by | position | takes taps |
|---|---|---|---|---|
| (none) | `.pslide`, `.pnav`, `.ptime` | SLIDES, SLIDES_TIMER | as today | a tap steps (Present) |
| 1 | `div#sp-pointer` (and its child `div#sp-pointer-dot`) | p3, while the pointer is on | fixed, inset 0 | yes: draws the dot; never steps |
| 2 | `.pclose` (\u2715) | SLIDES | top right | ends the show |
| 3 | `div#sp-progress` (and its child `div#sp-progress-fill`) | p4, while on | fixed, left 0, right 0, bottom 0, height 4px | no (`pointer-events:none`) |
| 4 | `div#sp-notes` | p2, while on | fixed, left 8px, right 8px, bottom 34px (above `.pnav` and `.ptime`), max-height 32vh, scrolls | yes: never steps |
| 6 | `div#sp-bar` | p2, p3, p4 | fixed, top 10px, left 12px | yes: never steps |
| 7 | `div#sp-blank` | p3, while black or white | fixed, inset 0 | yes: a tap brings the slide back, never steps |

So: the blank screen covers everything, the notes strip, the bar, the progress bar, the timer, the number and the
\u2715 included (black is black; a tap or the key brings it all back; Escape still ends the show). The pointer layer
lies under the \u2715, the bar and the notes, so the show can always be ended and the tools reached while it is on.
"Takes taps" means the element's own listeners call `e.stopPropagation()` on `click`, `touchstart` and `touchend`
(touchstart with `{passive: true}`), so Present's tap and swipe never see them.

## Each module's elements, exactly

**p2, notes strip** `div#sp-notes` (role `region`, aria-label `Speaker notes`), style
`position:fixed;left:8px;right:8px;bottom:34px;max-height:32vh;overflow:auto;z-index:4;background:rgba(0,0,0,.78);color:#fff;border-radius:8px;padding:10px 14px;font-size:18px;line-height:1.45;text-align:left;`,
holding `div.sp-notes-head` (text `Notes \u2014 slide N`, N from 1; style `font-size:13px;color:#cbd5e1;margin-bottom:4px;`)
and `div#sp-notes-text` (style `white-space:pre-wrap;`), whose `textContent` is the slide's `notes` as stored (never
put in as HTML), or, when the slide has none (missing, or only spaces), `No notes for this slide.` with style
`white-space:pre-wrap;color:#cbd5e1;font-style:italic;`.

**p3, blank** `div#sp-blank` (role `button`, aria-label `Black screen: tap or press B to come back` or `White screen:
tap or press W to come back`), attribute `data-sp-blank` `black` or `white`, style
`position:fixed;inset:0;z-index:7;background:#000;cursor:none;` (`#fff` for white). B while black: off. B while white:
black. W the same way round. "." is B; "," is W. A click on it (mouse or tap): off, and the slide does not move.

**p3, pointer** `div#sp-pointer` (aria-hidden `true`), style
`position:fixed;inset:0;z-index:1;background:transparent;touch-action:none;cursor:crosshair;`, with the child
`div#sp-pointer-dot`, style
`position:fixed;width:20px;height:20px;margin:-10px 0 0 -10px;border-radius:50%;background:#ef4444;box-shadow:0 0 0 3px rgba(255,255,255,.75),0 0 14px #ef4444;pointer-events:none;display:none;`.
It listens for `pointerdown` (calls `setPointerCapture` where the browser has it, puts the dot's `left`/`top` at
`e.clientX`/`e.clientY` px, `display:block`), `pointermove` (moves the dot only while a pointer is held down),
`pointerup` and `pointercancel` (`display:none`). It also stops `click`, `touchstart` and `touchend` (as above), so a
tap or a swipe while the pointer is on never steps. Keys of Present still step. On a browser with no pointer
events (`!window.PointerEvent`) the pointer button is not added and L does nothing.

**p4, progress** `div#sp-progress` (role `progressbar`, `aria-valuemin` `1`, `aria-valuemax` the count,
`aria-valuenow` index + 1, aria-label `Slide N of M`), style
`position:fixed;left:0;right:0;bottom:0;height:4px;z-index:3;background:rgba(255,255,255,.18);pointer-events:none;`,
with the child `div#sp-progress-fill`, style `height:100%;width:P%;` where P = (index + 1) / count * 100, and its
background the deck's theme accent (`ctx.doc.theme.accent`) or, with no theme, `var(--accent)` (the colour Present
gives the title). Remembered **on this device**, `Lantern.store.set("slides.progress", true or false)` at each
toggle (inside try/catch), not on the deck: the bar is the presenter's choice for a screen and a room, not part of
what the deck says; a hook has no save (a deck written there would be saved only on leaving, and would come to the
top of the library with a new date); and it is not printed or exported. Backup carries the key with every other.
The number ("3 / 12") is already Present's own `.pnav`: p4 draws no second number.

## When two are on

| on | what shows |
|---|---|
| notes + black or white | the blank only; the notes are back when it goes |
| notes + pointer | both; the dot passes under the strip |
| notes + progress | both; the strip stands 34px above the bottom, the bar at the bottom edge |
| pointer + black or white | the blank only; a tap brings the slide back (it does not draw a dot); the pointer is still on after |
| progress + black or white | the blank only |
| any + Escape | the show ends; the next show starts as the table "A new show" says |
| any + a key of Present | the slide moves; black or white goes off; the rest stay as they were |

## What every present order holds

- ES5 only; no quote character inside a regex literal; every non-ASCII character as a `\uXXXX` escape (count them
  after writing: `grep -nP "[^\x00-\x7F]"` on the module must find none); no `<style>` element (rule 5: style
  attributes only); no new globals.
- Feature-detect: `window.Lantern && Lantern.el`; register with
  `var H = window.Lantern.slidePresentHooks = window.Lantern.slidePresentHooks || []; H.push(fn)`. The hook is
  wrapped by Present in try/catch, but a module must not throw in the normal way either.
- Droppable: with the module cut out the page, Present, its keys and the other present modules work.
- No guide section (`Lantern.guide.append`): a guide section moves the AI's search (the lead's finding of
  2026-12-18); each check holds the Slides guide to be the same with the module cut out. The tooltips say what a
  guide section would.
- By hand only: Slides has no door (`agent/DOORS.md`); the module header says "By hand only: owes the Slides door".
- Works at phone width and by touch: the bar wraps, no sideways scroll; every button is at least 40px high.
