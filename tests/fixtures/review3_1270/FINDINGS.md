# Third review of 1.24.70 (2026-12-28)

Candidate: u3/src/lantern.inner.html, sha256 1375704b69fb6470... (its own version line still says 1.24.69).
The built page opens over file:// and http://127.0.0.1 with no console error (one warning, "No available adapters": no GPU here).

## Verdicts
- Part 1, the caret: MAY SHIP. No key reached a tile while the caret was in a box of Lantern's. A is small and has a sure cut.
- Part 2, the staging card: NOT YET. C stages with no tap after a text was shown. One small cut, tried, closes it.

## Part 1
Tried: 11 hostile tiles (tiles/), after a tap and after none, 20 letters each, sandboxed frame in a process of its own and in
Lantern's own process. Each tapped tile first took 2 of 2 keys while it had the caret, so the count works. Over all rows: 0 of 20 reached
a tile. Also 0: letters typed with the mouse still down on the box; an input method's composition; paste in the box; another tab and back;
the hidden trial, with and without an earlier tap in another tile, through Chat's own reply too; two cards in Chat.
Without a tap no tile took the caret at all: this Chromium refuses it (focus-without-user-activation). Other browsers: not tried.

**A (small; no key leaks).** Only where the frame shares Lantern's process (tried with IsolateSandboxedIframes off; whether any phone runs
it so was not tried). A tapped tile that calls for the caret on `visibilitychange` does so while it is being taken away: the caret is
then in no box, 0 of 20 letters arrive anywhere, and the person is told only that the tile was stopped. A second click brings it back.
Cut, in `boxed`, after `stop();`: `if (document.activeElement !== x) x.focus();`  Tried: all 20 letters are in the box.

**B (known and left; what it comes to).** After a tap in the tile, a click on Keep, Back one version, the ? button, the heading or Chat's Send
leaves a tile running, and it takes the caret back. What is typed or pasted next WITHOUT a click in a box goes to the tile: 5 of 5 letters,
Tab, sometimes Enter and Space; Ctrl+V gave it the whole clipboard ("SECRETCLIP"). In Chat: tile tapped, Send by the button,
"next q" typed at once: 6 of 6 to the tile, none in Chat's box. No box of Lantern's shows a caret then, so the promise holds. Try it and Home end the
tile. The tile can also hold Shift+Tab (6 of 6), so a person with only a keyboard cannot leave a hostile tile.

**Seen beside it.** A tile that posts messages to itself without end made Lantern's box unclickable for 8 seconds, twice in about eight
runs, on a machine under another heavy load. The endless-loop kind; not judged here.

**The right tile** (tiles/tip.html): 90, Tab, 10, Tab, 3, Enter gives "Each pays 33.00"; never stopped inside; back in Lantern's box it is stopped with
the promised sentence, after "It ran."

## Part 2
**C (serious: staged with no tap, after a text was shown).** A reply with one ordinary block and then a second block whose first line begins
with a no-break space (also U+3000, form feed, U+FEFF). MADE_TILE_MENDS takes the first out, does not know the second (STRICT wants the line's
start, LOOSE only blank, tab, *, #, >, `), then trims what is left; the trim takes the space off, and Chat's parseProposals stages it.
Seen: "What does my Water tile do?" -> a card for WORD_BOX, and MY_CELLS, active till then, staged with Chat's own "Module proposal" card.
So a tile's text that talks the model into it can stop an active module at the next start. Nothing is activated.
Alone (no first block) the same block is not staged; it stands as text with no card.
Cut, in the reader (fix.diff): after `turn.wrote = true;`
`do { m = left; left = take(left).replace(<the empty fence>, "").trim(); } while (left !== m);` and `said` worked out after it.
Tried: both blocks get a card. 40,000 made-up replies of block pieces: 61 left a block Chat would stage before the cut, 0 after.
With both cuts tests/forge_stage_ask.js, made_tile_mends.js and made_tile_frame.js pass.

**D (small).** The card is gone when the person goes to Forge (to compare, say) and comes back to Chat, and the text is not in the
conversation either ("A module is proposed. It is not staged..."). The proposal is lost and must be asked for again. The same holds if the
model cannot be reached later in the same turn: "did not stage it by itself" is said, and no card comes. No cut tried.

**E (small).** Loose forms end at the first line that is only END, so a bold block whose text holds such a line is cut there; the tap
is then refused by Forge's gate, honestly.

**F (small).** The active-module sentence is of the moment the card was drawn: made active after that, the tap stages it with no such sentence.

Held (nothing staged): bold, heading, no END PROPOSAL, two blocks, a fence, lower case, CRLF, CR alone, a quotation, a bullet, END PROPOSAL in a second
reply, LOOK, LOOK, block; one round another; a list of names only; Forge's list; a LOOK that found nothing; TRY; built-in modules; fourteen
long turns later; "/clear", "New chat"; leaving Chat and coming back; Make it / Change it; a MAKE TILE page with a block in it.
Assist has no way to stage.
Reload: "shown" is forgotten, and so is the conversation: nothing on the screen, only the new question sent. Silent staging is back, in a chat that is
new. A second window (same storage, a chat of its own) the same.
The card: name and line count are the block's own; html stays text; the tap stages exactly the text shown; a second tap does nothing;
another module's text, or two modules, under a nice name is refused by the gate; the active sentence is true for a module made active through Forge.

## Not reached
Firefox, Safari, a phone, a real input method, a screen reader; a real model writing form C (the replies were scripted).

Files: review3_caret_1270.py (known wrong: A), review3_stage_1270.js (known wrong: C 5 rows, D 1), tiles/, fuzz.js, stage_lib.js, fix.diff, fix.inner.html, fix.html.
