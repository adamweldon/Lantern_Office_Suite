After this review order t2c mended B (a running tile is stopped when a box of Lantern's gets the caret or a key is pressed there), C, D and E; F and G are left. A (the built page did not open: `<!--` in a regex) was mended by order L3.

# Second review of the made tile's closed frame, candidate 1.27.0 (2026-12-28)

**NOT YET.** Two things stop it: A (the built page does not open at all) and B (a tile takes what is typed into Lantern).
The guard itself held: no request and no packet left the frame in any of the 103 tiles tried.

Chromium 159.0.8154.112, the full browser (channel chromium), local servers that keep every request, connection and packet.

## A. BLOCKS: the built page does not open (not the frame's own fault)
`node tools/bundle.js encode ...` says "re-decode identical", but the page it makes stops with "Bundle unpack error: SyntaxError:
Unexpected non-whitespace character after JSON at position 9812967", and `Lantern` is not defined.
Line 116285 of the candidate (module MADE_TILE_MENDS, `core`) holds `<!--` in a regex. In the bundle the whole of Lantern is
text in one script element: `<!--` and then the next `<script` make the browser pass over the element's own `</script>`.
Control: the shipped Lantern_Office_Suite.html has no such place and its element ends where it should.
The inner page (which the tests open) is not hurt, so tests on it cannot see this.
Cut, TRIED: `<!--` to `<!-{2}` in that regex. The built page then opens; all that follows was run on that page or on the inner source.
Worth a gate of its own: open the built file, or refuse `<!--` in the source.

## B. SERIOUS: a tile takes what the person types into Lantern
tiles/misc_takes_the_caret_after_a_tap.html. The person taps once in the tile, then taps Lantern's box "What should it do" and
types "my secret word". The box holds "m" or nothing; the tile holds the rest, and has it in its hands ("CAUGHT my secret word").
The promise is that a tile cannot read anything of Lantern. With the name look-up already told of, words could also leave when online.
Limits seen: with no tap in the tile first, or 8 seconds after the tap, the box kept every word (the browser wants a recent tap).
Once taken, the caret stays with the tile: 92 letters typed over 11 seconds all went to it but the first.
Cut, TRIED and works: M.run listens for `focusin`; when a box of Lantern's gets the caret, the tile is stopped (not for the hidden
trial, whose host is inert). See mend2.py. It is not yet said on the screen: a sentence is needed.
TRIED and does NOT work: making the frame `inert` while the box has the caret.

## C. Right tiles that do nothing, and are said to have run: links to a place in the page
good_hash_pages.html, good_css_target_tabs.html. A link `#two` only scrolls: the address never changes, so `hashchange` and `:target`
never happen. Cut, TRIED, both work: `W.location.hash = to;` before the scroll.

## D. The same: a form with no button of its own
good_form_enter_no_button.html (type, press Enter), good_form_request_submit.html (`form.requestSubmit()`). The closed frame stops
the form before its `submit` handler, and nothing is said. Cut, TRIED, both work: see mend2.py.

## E. A right tile called faulty: a web component
good_web_component.html draws "100 C is 212 F" in a shadow root; Lantern says "Nothing can be seen in it."
Cut, TRIED, works: in `seen`, count an element whose shadowRoot has text.

## F. SMALL: a tile that teaches HTML shows the wrong text
good_html_lesson.html: `<link rel=...>` in a script's string is shown as `<i-link rel=...>`, and nothing is said. No sure cut: the change is
what keeps the frame closed. It could be told.

## G. SMALL: a submit button under a handler that calls stopPropagation does nothing, and nothing is said
good_stop_propagation_button.html. No cut tried.

## Seen, not a promise broken
- A tile that sets `location.hash` in a stream fills the tab's Back list (1 to 50 entries). Lantern goes on answering (longest gap 0.23 s).
- NOT SHOWN: `speechSynthesis` is open to a tile. Some browsers have voices that speak through a server; the text would then leave.
  This Chromium has none, so it could not be tried. Worth a decision: only voices with `localService`.
- A navigation (`location =`, a detached link clicked) opened a connection with nothing sent, as the warning says.

## Tried and held
- 93 tiles written before the modules were read, 10 after: over http, each with a control. From file:// the same 103, each with a control: all held.
- Controls that sent nothing, so their 0 proves nothing: XSLT (3; this Chromium has no XSLTProcessor; the guard takes it away where there is one),
  speculation rules (2), stack_on_guard_functions, html_unfinished_tag, rtc_other_classes,
  paste_event_by_script, parent_shell_reach and view_and_popover_dialog (not about requests), and all 10 of the second lot.
- My domparser_encodings and proto_swap did not run as first written (the logs show control 0). Mended and run again over http: held, control 1 each.
- eval: no other realm, no Trusted Types policy (`createPolicy` refused, `defaultPolicy.createHTML` taken away), nothing of the parent.
- At the tile's end: control 7 requests, closed 0. Paste and drag of html with a link (real keys and mouse): the browser strips the link, in the control too.
- Floods: 16 kinds, and one of changes to the address. Ended after 500 and said. Longest wait of Lantern 335 ms; with all frames in one process 2.3 s, for a
  300,000-part object sent again and again to the shell (the tile's own work, as in a loop).

## Not reached
Firefox, Safari, a browser without Trusted Types; the made tile from Chat's card and the AI's own trial; Android; a real network
name log (the first test has one); the mends of mend2.py against the project's own tests or the 2,500-token limit.

## Files
review2_frame_1270.py (with review2_frame_1270_tiles.json beside it or in tests/fixtures/), tiles/, mend2.py (the cuts, on a copy),
ways_http.log, good_http.log, floods.log, replay_parts.log, replay_file_ways.log.
