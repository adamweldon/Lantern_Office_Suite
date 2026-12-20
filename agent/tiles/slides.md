# Slides: the sheet

Weighed against Microsoft PowerPoint, Google Slides and LibreOffice Impress. Written 2026-12-19 from the code of `src/lantern.inner.html` (1.24.x line), module by module. Nothing is taken from a product: no text, icon or picture; a feature is an idea and only the idea is weighed.

**Where the products' claims come from.** One fetch each of support.microsoft.com and support.google.com was tried and refused (the permission was not answered; not retried, and help.libreoffice.org was not tried). So every claim in the last column is **from memory, not read**. It is used only to say which product has a feature. Lantern's column is from the code and is exact: the module in brackets is where it was seen. "Not found" means in the code read.

**What Slides is made of** (code read, characters not counted exactly):

| Module | What it is |
|---|---|
| SLIDES (L3240, about 4,800 tokens, heavy) | library, editor, side strip, Present mode, picture picker, `Lantern.slideDocs {list, create, open}`, and the hooks |
| SLIDES_EDIT | I (italic), 1. List, Duplicate, Notes |
| SLIDES_THEMES | 5 palettes, stored as `doc.theme`, used in Present, .html and .pptx |
| SLIDES_TIMER | elapsed clock in Present (a `slidePresentHooks` entry) |
| SLIDES_EXPORT | Save .html, Outline .txt, Print handout |
| SLIDES_IMPORT | Import outline |
| SLIDES_TEMPLATES | 4 starter decks |
| PPTX_TEXT / PPTX_READ / PPTX_WRITE / SLIDES_PPTX | the PowerPoint file reader and writer; Save .pptx and Open .pptx buttons |
| AI_SLIDES | MAKE SLIDES (kinds in the AI_ACTIONS table) |
| GUIDE_SLIDES_PRO / GUIDE_SLIDES_PPTX | help guide sections |

**How a slide is stored.** A deck is `{id, title, slides:[{h, body, img?, notes?}], theme?, updated}` in the collection `slides.docs`. `h` is plain text, `body` is limited HTML (ul, ol, b, i, u, a, table, br), `img` is one base64 JPEG data URL (at most 1,200 px wide), `notes` is plain text, `theme` is `{name, bg, fg, accent}`. The whole deck is saved as JSON; any new field a module puts on `api.slide()` or `api.doc` is kept and backed up, but SLIDES_PPTX, `slideDocs.create` and the .html export ignore a field they do not know.

**The hooks** (header of the file and SLIDES): `Lantern.slideTools` (a button on the per-slide row: `{label, title, style, run(api)}`), `Lantern.slideDeckTools` (a button on the deck toolbar), `Lantern.slideLibTools` (a button in the library; api `{col, refresh, open, newDeck(title, slides)}`), `Lantern.slidePresentHooks` (a function `fn({el, doc, index, count})` run after each slide is painted in Present), `Lantern.slideTemplates` (`{name, title, sub, slides}`), `Lantern.slideDocs`. The `api` of the first two is `{doc, index, slide(), body(), go(i), save, renderAll, renderMain, present}`. Present keeps its own position `i` private: a hook can draw on the show and listen for keys, but cannot move it or skip a slide.

**An AI door for Slides today: none.** `Lantern.aiDoors.add` is called for Video, Sheets and PDF only. The AI reaches Slides one way: **MAKE SLIDES** (AI_SLIDES), which makes a new deck from `#` titles and `-` points and opens it. It cannot read or change an open deck.

Status key: has it / partly / does not / cannot (in a page).


## Making and arranging slides

| Feature | Products (PowerPoint / Google Slides / Impress) | Lantern | How the AI reaches it | Where the claim comes from |
|---|---|---|---|---|
| New deck, list of decks, delete a deck | all three | has it: + New deck, list with slide count and date, Delete with a confirm [SLIDES] | MAKE SLIDES makes a deck [AI_SLIDES]; the list by hand only | from memory, not read |
| Rename a deck | all three | has it: a title box above the slides [SLIDES] | by hand only | from memory, not read |
| Copy a whole deck | all three (Save a copy) | does not: Duplicate is per slide only [SLIDES_EDIT]; Backup keeps everything | by hand only | from memory, not read |
| Add a slide | all three | has it: + Slide, after the open one [SLIDES] | MAKE SLIDES builds all slides at once; no add to an open deck | from memory, not read |
| Duplicate a slide | all three | has it: Duplicate [SLIDES_EDIT] | by hand only | from memory, not read |
| Delete a slide | all three | has it, with a confirm; a deck keeps at least one [SLIDES] | by hand only | from memory, not read |
| Reorder slides | all three (drag in the side strip) | partly: up and down arrow buttons, one place at a time; no drag, no cut and paste of slides [SLIDES] | by hand only | from memory, not read |
| Slide sorter / grid of all slides | all three | does not: the side strip lists numbered titles only, no thumbnails of the slides [SLIDES renderSide] | by hand only | from memory, not read |
| Undo / redo | all three | partly: the browser's undo inside the text; no undo of a slide delete or move; Ctrl+Z outside text is blocked on purpose [SLIDES undoGuard] | by hand only | from memory, not read |
| Section groups of slides | Impress no; PowerPoint and Google Slides yes (sections / none) | does not | by hand only | from memory, not read |
| Hide a slide from the show | PowerPoint, Impress; Google Slides (Skip slide) | does not: Present steps through every slide [SLIDES present] | by hand only | from memory, not read |
| Layouts (title, two columns, picture left) and a slide master | all three | does not: every slide is one title, one body, one optional picture; the first slide is not special [SLIDES data model] | MAKE SLIDES: a first slide may be a title slide, but is stored the same [AI_SLIDES] | from memory, not read |
| Templates / starter decks | all three (many, with designs) | partly: 4 starters (Business Pitch, Lesson Plan, Community Meeting, Simple Report), no designs beyond the colour themes [SLIDES_TEMPLATES] | by hand only; MAKE SLIDES writes one from a request | from memory, not read |
| Save own deck as a template | PowerPoint (.potx), Google Slides, Impress | does not | by hand only | from memory, not read |

## Text and objects on a slide

| Feature | Products (PowerPoint / Google Slides / Impress) | Lantern | How the AI reaches it | Where the claim comes from |
|---|---|---|---|---|
| Bold, italic, underline | all three | partly: B and I buttons, bullets; underline Ctrl+U not found for the body, and the title takes no formatting [SLIDES, SLIDES_EDIT] | MAKE SLIDES keeps **bold** only [AI_SLIDES] | from memory, not read |
| Bulleted and numbered lists | all three | has it: List, 1. List [SLIDES, SLIDES_EDIT] | MAKE SLIDES: - lines are bullets; numbered by hand | from memory, not read |
| Indent / nested bullets | all three | partly: the browser's Tab handling in the text; no button, and whether levels survive is only known for .pptx [SLIDES, PPTX_WRITE] | by hand only | from memory, not read |
| Font family and size | all three | does not: Georgia in the show; the body shrinks itself to fit while presenting [SLIDES present] | by hand only | from memory, not read |
| Text colour, highlight | all three | does not: a deck's colours come from its theme only [SLIDES_THEMES] | by hand only | from memory, not read |
| Alignment | all three | does not: left only | by hand only | from memory, not read |
| Links | all three | partly: a link in a .pptx comes in and goes out [PPTX_READ, PPTX_WRITE]; no button to make one in the editor | by hand only | from memory, not read |
| Table insert | all three | partly: a table comes in from .pptx and is drawn and saved back; no button to insert one, and no row or column tools [SLIDES_PPTX css, PPTX_WRITE] | by hand only | from memory, not read |
| Charts from data | all three | does not (a chart from .pptx is not kept) | by hand only | from memory, not read |
| Shapes, arrows, text boxes, free placement | all three | does not: text flows in one body; pictures sit in one place [SLIDES]. Draw is a separate tile with its own drawings | by hand only | from memory, not read |
| Picture from the device | all three | has it: + Picture, one a slide, shrunk to 1,200 px wide and stored in the deck [SLIDES] | by hand only | from memory, not read |
| Several pictures on a slide | all three | partly: one a slide; a .pptx slide's several are put together into one on opening [SLIDES_PPTX] | by hand only | from memory, not read |
| Crop, resize, move a picture | all three | does not in Slides (a turn and crop from a .pptx is kept as stored) [PPTX_READ] | by hand only | from memory, not read |
| Alt text for a picture | all three | does not: every picture reads "Slide picture" [SLIDES] | by hand only | from memory, not read |
| Video and audio on a slide | all three | does not (and would fill the browser's storage) | by hand only | from memory, not read |
| Equations / symbols | PowerPoint, Docs (special characters), Impress | does not as a tool; the phone's own keyboard and paste work | by hand only | from memory, not read |
| Speaker notes | all three | has it: Notes, private, in the handout and .txt outline [SLIDES_EDIT, SLIDES_EXPORT]; kept in .pptx [PPTX_WRITE] | by hand only | from memory, not read |
| Comments and review | all three | does not | by hand only | from memory, not read |

## Look of the deck

| Feature | Products (PowerPoint / Google Slides / Impress) | Lantern | How the AI reaches it | Where the claim comes from |
|---|---|---|---|---|
| Themes / colour schemes | all three | partly: 5 palettes (Night, Chalkboard, Paper, Ocean, Sunset), high contrast, deck-wide; no per-slide background, no custom colours [SLIDES_THEMES] | by hand only | from memory, not read |
| Background image or colour per slide | all three | does not | by hand only | from memory, not read |
| Slide size / 16:9 or 4:3 | all three | does not choose: the show fills the screen; a .pptx is written 16:9 [PPTX_WRITE] | by hand only | from memory, not read |
| Transitions and animations | all three | does not (a stand-in is not offered) | by hand only | from memory, not read |
| Slide numbers, footers | all three | partly: Present shows "3 / 12" on the screen; no number printed on the slide or in exports [SLIDES present] | by hand only | from memory, not read |

## Presenting

| Feature | Products (PowerPoint / Google Slides / Impress) | Lantern | How the AI reaches it | Where the claim comes from |
|---|---|---|---|---|
| Present full screen | all three | has it: Present, full screen where the browser allows, an overlay where not (old webviews); tap, space, arrows, swipe, Esc [SLIDES] | by hand only; MAKE SLIDES opens the deck, not the show | from memory, not read |
| Timer / rehearse timings | PowerPoint (Rehearse), Docs no; Impress yes | partly: an elapsed-time clock in the show; no per-slide timings [SLIDES_TIMER] | by hand only | from memory, not read |
| Presenter view (notes and next slide on your screen, show on the projector) | PowerPoint, Google Slides, Impress | cannot in a page as built: one window, one screen; notes are not shown while presenting by design [SLIDES_EDIT]. Nearest: print the handout with notes | by hand only | from memory, not read |
| Go to a slide number during the show | all three | does not: only next and back [SLIDES present] | by hand only | from memory, not read |
| Black / white screen, pointer or laser | PowerPoint, Impress, Docs (laser) | does not | by hand only | from memory, not read |
| Auto-advance and loop (kiosk) | PowerPoint, Docs (publish with autoplay), Impress | does not | by hand only | from memory, not read |
| Audience Q and A, live captions, remote clicker by phone | Google Slides (Q and A), PowerPoint (live subtitles) | cannot in a page: needs a server or the internet; Lantern is offline by design. Nearest: a phone swipe, arrow keys | not reachable | from memory, not read |
| Record narration / record the show | PowerPoint, Docs (via Meet) | cannot in a page offline in a way that survives; not tried | not reachable | from memory, not read |

## Files, sharing, help

| Feature | Products (PowerPoint / Google Slides / Impress) | Lantern | How the AI reaches it | Where the claim comes from |
|---|---|---|---|---|
| Print, handout with notes | all three | has it: Print handout (slides and notes) [SLIDES_EXPORT] | by hand only | from memory, not read |
| Save as .pptx | all three | has it: title, text at levels, bold, italic, underline, links, tables, picture, notes, deck colours; reviewed by 301 cases; a note says what was not kept [PPTX_WRITE, SLIDES_PPTX] | by hand only | from memory, not read |
| Open .pptx | all three | has it, with a note of what was dropped; slide pictures put into one, EMF drawn [PPTX_READ, SLIDES_PPTX] | by hand only | from memory, not read |
| Open / save .odp, .ppt, .key | Impress .odp, PowerPoint .ppt, Docs imports .ppt | does not | by hand only | from memory, not read |
| Export PDF | all three | partly: Print handout, then the browser's own Save as PDF; no direct button [SLIDES_EXPORT] | by hand only | from memory, not read |
| Export as web page | PowerPoint (video), Docs (publish to web), Impress (HTML) | has it: Save .html is one standalone file, scrolls or prints, works offline [SLIDES_EXPORT] | by hand only | from memory, not read |
| Export as text outline | PowerPoint (outline), Docs no | has it: Outline .txt with notes [SLIDES_EXPORT] | by hand only | from memory, not read |
| Import an outline | PowerPoint (from an outline), Impress (from an outline) | has it: paste lines; first is the title [SLIDES_IMPORT] | MAKE SLIDES takes the same shape | from memory, not read |
| Export slides as pictures | all three | does not | by hand only | from memory, not read |
| Co-authoring and share links | PowerPoint, Docs (live) | cannot in a page offline: no server. Nearest: Save .pptx or .html, Backup | not reachable | from memory, not read |
| Version history | PowerPoint, Docs (named versions) | does not: a deck is kept as it is; Backup holds the whole store [SLIDES] | by hand only | from memory, not read |
| Autosave | all three | has it: saves 400 ms after the last key and when the page is left [SLIDES] | not needed | from memory, not read |
| Search the text of all decks | PowerPoint (find in one), Docs (Drive) | does not: no find even inside one deck | by hand only | from memory, not read |
| Find and replace | all three | does not | by hand only | from memory, not read |
| Spell check | all three | partly: the browser's own underline in the box; Slides does not use Writer's checker [SLIDES] | by hand only | from memory, not read |
| Read aloud / accessibility check | PowerPoint (read aloud, checker), Docs (screen reader) | does not: no checker; the page is plain text boxes with aria labels on the title, the body and the strip [SLIDES] | by hand only | from memory, not read |
| AI makes a deck from a question | PowerPoint (Copilot), Docs (Gemini) | has it: MAKE SLIDES, checked for a title and something under it, at most 7 points a slide, 25 slides [AI_SLIDES]; offers Save .pptx | MAKE SLIDES | from memory, not read |
| AI changes or reads the open deck | Copilot, Gemini | does not: no door; slideDocs gives list, create, open; create drops notes, pictures and themes [SLIDES slideDocs] | not reachable today | from memory, not read |
| AI speaker notes / rewrite a slide / suggest a picture | Copilot, Gemini | does not: MAKE SLIDES writes no notes | not reachable today | from memory, not read |
| Works on a phone, an old laptop, offline | PowerPoint and Docs have apps; Docs needs the internet to start fresh | has it: one page, touch present, 1 file [SLIDES] | by hand only | from memory, not read |
**Count:** 65 features: 18 has it, 13 partly, 30 does not, 4 cannot in a page.

## Candidates, in the order a person would miss them

"Fits" says whether it could be ONE NEW SMALL MODULE (under about 10,000 characters) that registers itself on hooks Slides already exports. "Touches" is what in the data model it changes.

1. **Insert a table (rows by columns) and add or remove a row or column.** Fits: yes, one module on `Lantern.slideTools` (`api.body()`, `execCommand insertHTML`, then `api.slide().body = b.innerHTML; api.save()`). Touches: `body` HTML only, the `<table>` shape SLIDES_PPTX already draws, saves to .pptx and shows in Present and .html with no other edit. Risk: the table lines' CSS lives in SLIDES_PPTX, so the module carries its own (rule 11). Reviewed-twice lesson from Writer's table tools: a person other than the author must try it (WRITER sheet, "taken out").
2. **Slide sorter: a grid of all slides, drag or tap to move, cut and paste a slide, and a hide mark.** Fits: the grid and the moving, yes, on `Lantern.slideDeckTools` (`api.doc.slides` reordered, `api.go`, `api.save`, `api.renderAll`). Touches: order of `doc.slides` only. A hide mark (`s.hide`) needs SLIDES edited (present's `step` and the printed handouts must skip it); do the sorter first, the hide later.
3. **Find and replace across the whole deck (titles, body text, notes).** Fits: yes, `slideDeckTools`. Touches: `h`, `body` text nodes (never tag text), `notes`; calls `api.save` and `api.renderAll`. Writer's find module is the pattern.
4. **Notes on the person's own screen while presenting (a key N toggles a strip).** Fits: yes, `slidePresentHooks` (`ctx.doc.slides[ctx.index].notes`, drawn into `ctx.el`, own `keydown` listener). Touches: reads `notes`. Honest limit: on one screen or a mirrored projector the audience sees it; Present has no second window, so the strip is off by default and says so.
5. **Text size and colour of selected words, and left, centre, right.** Fits: yes, `slideTools` with `execCommand` (`fontSize`, `foreColor`, `justify*`). Touches: `body` HTML; the Present text-shrink (which sets the body font size) must be read to not fight inline sizes. The theme's own colours are kept for the title. Risk: PPTX_WRITE and the outline .txt ignore colour, so it is lost in .pptx until PPTX_WRITE (heavy) is edited; say so in a note.
6. **Go to slide N, black and white screen, and a pointer dot, in the show.** Fits: black and white screen and pointer, yes (`slidePresentHooks` plus a `keydown` for B, W, a pointer overlay on `ctx.el`). Go to slide N needs SLIDES edited (the position `i` is private to `present()`); the nearest in a module is to end the show and start at slide N, which `api.present` cannot do (no start argument), so: needs SLIDES edited.
7. **Auto-advance after N seconds, and loop (a kiosk show for a clinic waiting room or a market stall).** Fits: yes, `slidePresentHooks` sets a timer and sends the Present's own ArrowRight key to `document`; setting kept as `doc.auto = {secs, loop}` and a button on `slideDeckTools`. Touches: one new deck field, ignored by the exports. Loop at the last slide needs the module to restart; `api.present` is available but the show ends at the last slide, so a loop would restart it: workable but flickers, say so in the changelog.
8. **Slide numbers and a progress bar on the slide, and a footer line.** Fits: yes, `slidePresentHooks` (drawn on `ctx.el`); a footer text on `doc.footer`. Not printed in the handout or .pptx without editing SLIDES_EXPORT (small, 1,173 tokens) and PPTX_WRITE.
9. **Copy a whole deck, and a search of all decks by words in the library.** Fits: yes, `slideLibTools` (`api.col`, `api.newDeck`; the copy is a JSON copy including `img`, `notes` and `theme`). Touches: adds a record to `slides.docs`.
10. **Link button and alt text for a picture.** Link: yes, `slideTools` (`execCommand createLink`; kept already by .pptx). Alt text: needs SLIDES edited (the `<img>` says "Slide picture", `alt` stored as `s.alt`); a module could store `s.alt` but nothing would show it.
11. **Per-slide notes and rewrite by the AI (the Slides door).** Fits: not a module on a Slides hook: a door is a new module on `Lantern.aiDoors.add` (like AI_DOOR_PDF) reading `Lantern.slideDocs`, which has `list`, `create`, `open` and no `get` or `update`, so it needs SLIDES edited (a small `get(id)` and `set(id, slides)`), and the door's own text. `slideDocs.create` also drops `img`, `notes` and `theme`.
12. **Layouts (title slide, two columns, picture left) and a per-slide background.** Fits: no. A two-column slide could be a two-cell table (candidate 1); a true layout needs a field on the slide and SLIDES' `renderMain`, `present`, PPTX_WRITE and SLIDES_EXPORT edited: needs SLIDES edited.

**Left and why:** transitions and animations (nothing in Present to hold them; a fade on each paint could be a hook, but would need a person's eye on it); presenter view in a second window and live Q and A or co-authoring (a page offline with one screen: cannot); video and audio (the browser's storage); charts (a Sheets chart to a slide would need the chart exported as a picture, which no hook offers); .odp, .ppt, .key files (heavy readers, no sample file to check against); version history and comments (storage and no reader). Candidates 1 to 4 are the ones most worth building tonight: each fits one module on a hook already there and edits no big module.

## Chosen for 1.24.63, and what was left and why

The lead's choice, planned by the sub-lead on 2026-12-19 (`agent/orders/2026-12-19-slides/PLAN.md`,
`PRESENT_SPEC.md`): four new small modules on hooks Slides already exports, no existing module edited, each by
hand only and owing the Slides door. All four fit: no swap.

- **Slide sorter** (candidate 2, order p1, SLIDES_SORTER): a grid of every slide; move earlier and later, duplicate,
  delete with Slides' own confirm; an Undo of its own while it is open (Slides has none for slides).
- **Notes while presenting** (candidate 4, order p2, SLIDES_PRESENT_NOTES): a strip turned on by S or a button; off
  at the start of every show, as the audience sees it on a shared screen.
- **Black and white screen, and a pointer** (from candidate 6, order p3, SLIDES_PRESENT_SCREEN): B, W (and . and ,),
  and a red dot under the mouse or a finger while held.
- **A progress bar** (from candidate 8, order p4, SLIDES_PRESENT_PROGRESS): turned on by G or a button, remembered on
  the device; the "3 / 12" was already Present's own.

Left, one line each:

1. Insert a table, rows and columns: fits a module, but the Writer table tools were reviewed twice and taken out
   (1.24.62); it waits for a reviewer's time and Writer's lesson.
2. The sorter's hide mark and drag: the hide needs SLIDES' Present and the handout edited; drag is more to test
   than the buttons it repeats.
3. Find and replace across the deck: fits a module; it changes the deck's text, so it is a rule that reads and
   mends and needs a reviewer: a night of its own.
5. Text size, colour and alignment: fits, but .pptx and the outline lose it until PPTX_WRITE (heavy) is edited.
6. Go to slide N during the show: needs SLIDES edited (`i` is private); starting the show at slide N does not
   (`api.go` then `api.present`), a small later deck tool.
7. Auto-advance and loop: fits a module; next in line.
8. A footer line, and numbers in the handout and .pptx: needs SLIDES_EXPORT and PPTX_WRITE edited.
9. Copy a whole deck, search all decks: fits `slideLibTools`; left for a night with fewer present tools.
10. Link button and alt text: the link fits; alt text needs SLIDES edited (every picture says "Slide picture").
11. The Slides door (the AI reads and changes a deck): needs `slideDocs.get` and `set` in SLIDES, and the door's own
    review.
12. Layouts and a per-slide background: needs SLIDES, PPTX_WRITE and SLIDES_EXPORT edited.
