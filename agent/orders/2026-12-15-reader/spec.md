# The library's own reader: what the lead fixed on 2026-12-15, over PLAN.md

Read `PLAN.md` in this folder first (sections 1, 2, 3 and 6). Where this file and the plan differ, this file holds.
Adam's answers of 2026-12-15 are the reason for most of it (`agent/QUEUE.md`, "Adam's answers of 2026-12-15").

## For every order

- You own only the modules your ORDER.md lists. Edit nothing else. `node tools/foreman.mjs check <id>` until PASS.
- Classic script rules (CLAUDE.md, "Build and gates"): ES5 only (no arrow functions, `let`, `const`, template
  literals, classes, async/await; Promise chains are fine; typed arrays are fine), no quote character inside a regex
  literal (write `\x27` and `\x22`), non-ASCII as `\uXXXX` escapes (check afterwards that the file holds the
  backslash and not the character), every hook feature-detected at call time, the module droppable (the page and
  every existing test unchanged when it is taken out).
- Every module under 10,000 characters (the foreman's 2,500 tokens). If yours cannot fit, reply
  `BLOCKED: need a split of <MODULE>` with the cut you propose; do not exceed the limit.
- Your acceptance test is named in your order. Run it against your candidate: every test here takes the source file
  as its first argument or in `LANTERN_SRC` (see the test's first lines). Run the repository's other suites only in
  a scratch copy of the repository with your candidate copied over `src/lantern.inner.html`. Do not run the whole
  `npm test`. Do not start agents. Do not edit a test or a fixture: if one is wrong, say which line and why in your
  report.
- libzim, Kiwix JS, fzstd and zstd's reference code are GPL, MIT or BSD: **facts may be read, no code is taken, and
  no decoder's source is opened for zstd.** The one exception is R2 below.
- Reply with: PASS or BLOCKED; what you built in five lines; the numbers your test printed; what you did not test.

## Changes to the plan

1. **R7 is not an order.** The test ZIMs (new format by python-libzim, old format by `tools/make_test_zims.py`) are
   fixtures, made by the lead's check-writers before the wave: `tests/fixtures/zim/` and its `README.md`.
2. **R2 (xz) may port 0BSD code** (Adam, 2026-12-15: "code under the 0BSD licence may be ported"; CLAUDE.md,
   "Licences"). The worker may read and port the xz authors' own decoder, xz-embedded or liblzma's `lzma_decoder.c`
   / `lzma2_decoder.c` (github.com/tukaani-project/xz and /xz-embedded on raw.githubusercontent.com), **only after
   reading the licence on its page** (the file's SPDX line and the project's COPYING) and seeing 0BSD there. Each
   module's header then says what was ported, from which file, at which commit or tag, under 0BSD. If the page
   cannot be opened or says anything else, write from the specifications as the plan says, and say so.
3. **Reading on** (Adam, 2026-12-15: "yes titles only for search is fine as long as the AI and/or user can read
   further what it chooses based on the search"). An article found by title is opened whole: its sections, and the
   articles it links to. Three more modules, contracts C7 to C9 below; orders R10 and R11 in wave 2.
4. **R9's panel does not open articles.** A click on a `lantern-library:/content/...` link is LIBRARY_LOCAL_VIEW's.

## Contracts added (C1 to C6 are in PLAN.md, section 6)

C7. **Articles and their outline** (module LIBRARY_LOCAL_DOC, order R6b; pure reading, no screen):
`Lantern.libraryDoc = { get(book, path) -> Promise<doc>, resolve(book, fromPath, href) -> string|null }`.
`doc = { book, path, title, html (the article's HTML as stored, a string), sections: [{ level (2 to 4), name,
text }], lead (the text before the first heading), links: [{ title, path }] }`.
- `get` asks `Lantern.libraryLocal.fetchText(endpoint + "raw/" + book + "/content/" + P, 10000)` (P as C3) and
  parses with DOMParser; it rejects as fetchText does.
- `sections[i].text` is the readable text under that heading up to the next heading of the same or a higher
  level's start (paragraphs and list items, one a line; tables, scripts, styles, references and navigation boxes
  left out). `lead` likewise.
- `links` are the article's links to other articles of the same book, in the order met, each once, at most 400:
  an `<a href>` that is relative (no scheme, not starting with `#` or `//`), resolved against the article's own
  path (`../`, `./`, plain names; the fragment and query taken off; percent-decoded), whose target is in the
  content namespace. `title` is the link's own words (its text, spaces folded); `path` is the decoded path
  (not P). A link is listed without checking that its target exists (checking 400 entries would read the file
  400 times); `resolve` gives the same path for one href, or null for a link that leaves the book.
- Nothing here is shown to a model or a person: R10 and R11 do that.

C8. **The article view** (module LIBRARY_LOCAL_VIEW, order R10):
`Lantern.libraryView = { open(book, path) -> Promise<boolean>, close(), isOpen() -> boolean, current() ->
{book, path, title}|null }`.
- A panel over the page (Lantern's own element, id `lantern-library-view`), closed by its Close button and by
  Escape, showing: the title, a list of the article's sections (a tap scrolls to it), and the article whole.
- The article's HTML is shown **inert**: inside an `<iframe sandbox>` with no `allow-scripts` (srcdoc), or as
  sanitized nodes; either way no script of the file runs, no `on*` attribute survives, no form posts, no request
  leaves the page (pictures are not shown in this version, and the view says so once: "Pictures are not shown
  yet."). State in your report which you chose and why.
- A tap on a link to another article of the book opens that article in the same view (through
  `Lantern.libraryDoc.resolve`), with a Back button that returns to the one before (a history of at least 20). A
  link that leaves the book does nothing and the view says "That link leaves this library file."; a target that
  is not in the file says "This library file has no article at that link." and the view stays where it was.
- One listener on the document: a click on any `<a>` whose href starts with `lantern-library:/content/`
  (Assist's and Chat's source lists and the library panel's results make such links when the reader answers) is
  prevented and opened here (`/content/<book>/<P>`). With the module dropped those links simply do nothing.
- Keyboard and screen readers: the panel is a dialog with a label, focus goes to it, Close is a button.

C9. **Reading on, for the AI** (module LIBRARY_LOCAL_READON, order R11; Chat only: `Lantern.chatCommands`):
`Lantern.libraryReadOn = { active() -> boolean, command (the chatCommands entry), outlineText(doc, max) ->
string, run(arg, question) -> Promise<result> }`.
- `active()` is true only when the reader is what answers the library: `Lantern.libraryLocal.books().length > 0`
  and `Lantern.library.endpoint() === Lantern.libraryLocal.endpoint`. **When it is false this module changes
  nothing at all**: no line in the instructions, no line under a lookup, and its command's `test` returns null. So
  a Lantern that uses the Kiwix server, or has no library, is sent exactly what 1.24.58 sent (the test compares the
  messages byte for byte).
- The reply line: `ARTICLE: <title>` or `ARTICLE: <title> / <section>` (the verb is fixed: READ, LOOK and LOOKUP are
  taken). `test(reply)` reads a line that begins with the verb and returns what follows, trimmed (only what
  stands around the line is taken off: CLAUDE.md, "Doors", "What is to be typed is typed as written").
- `run`: finds the article by exact title (`Lantern.zimTitles.exact` through `Lantern.libraryLocal`'s books: the
  first open book that has it, in the catalog's order), else says so in one sentence and lists up to 5 titles that
  start with those words (`suggest`). Found, with no section named: the prompt holds the title, the lead (up to
  1,200 characters, cut at a sentence end), then "Its sections:" with the section names (levels 2 and 3, at most
  40), then "It links to these articles:" with up to 30 link titles in the order met. With a section named: that
  section's text (up to 2,400 characters, cut at a sentence end; matched case-folded, exact name first, else the
  only section whose name starts with those words; none or several: said, with the names). Every block ends with
  the question again, and with one line that says how to go on, **in words and never as a filled example**
  (CLAUDE.md, the rows of 1.24.4 to 1.24.6: what stands in an example is copied): the line names the verb and what
  may follow it, e.g. "To read a section or a linked article, reply with ARTICLE: and its title, or the title, a
  slash and the section's name. Otherwise answer the QUESTION from what is above." The worker may improve these
  words but may not put a title or a section name of its own in them.
- `sources` in the result: the article as a source (`{n, title, book, bookTitle, path, url, text}` as LIBRARY_ENGINE's,
  `url` = `lantern-library:/content/<book>/<P>`) so the person sees what the AI read and can open it (C8).
- Advertised to the model in two places, both only while `active()`: one `Lantern.chatSystem` entry (one short line,
  the same every question, so the prompt's shared start holds still), and one line added at the end of the
  passages block after a LOOKUP (by wrapping `Lantern.assistLookup`, as ELEMENT_FACTS does), before the QUESTION
  line if the block ends with one. Chat's own limit (a command runs at most three times a question) stands.
- Assist (`A.solve`) does not read chatCommands: said in the header as owed, not built.
- No model has run on this. The header says so; a reviewer tries the reader of the line and the texts.

C10. **Source links when the reader answers.** LIBRARY_ENGINE already builds `LIB.endpoint() + "content/" + book +
"/" + path`; with the reader's endpoint that is `lantern-library:/content/<book>/<P>`. Nothing is changed there.

## Decisions the check-writers made where the contracts were silent (they hold; each test's header has them in full)

Sources and archives (R3, R4, R5; `tests/zim_source.js`, `tests/zim_reader.js`, `tests/zim_titles.js`):
- A read past the end rejects; there is never a short read. A source is named `<base>.zim`, split books too; the
  archive id is that name without `.zim`; the extension is matched in any case.
- A missing split part: `fromFiles` does not throw; that book's reads reject naming the missing file; other books open.
- The cache: 100 reads inside one 64 KiB block cost one slice, even when asked all at once; at most 512 blocks.
- Header field names are those of the fixtures' JSON; `uuid` is hex; `null` means all ones. `dirent.redirect` is the
  target's entry index, else `null`. `findPath` and `metadata` give `null` for what is not there.
- `titleCount` is the v1 listing's length, else the content namespace's part of the v0 list.
- Read bounds: `findPath` at most ceil(2 log2 n)+6 reads; v0 `titleLowerBound` at most ceil(3 log2 n)+6; `open()` of
  a 50,000-entry file at most 256 KiB.
- Without `Lantern.zstd` or `Lantern.xz` the Error says the page "cannot read" zstd or xz.
- `zimTitles.words()` takes an array; `exact()` reads `_` as a space and tries the path form too. Per call: at most
  200 titleAt+direntAt, 200 titleLowerBound, 8 findPath.
- R4's test stands Node's zstd and Python's xz in while Lantern's own are stubs; R5's test runs on
  `tests/lib/fake_zim_archive.js` while ZIM_ARCHIVE is a stub. Both use the real ones once they are in.

The answerer (R6; `tests/library_local.js`):
- **R6 also owns one added line in LIBRARY_PREFETCH.** Its `ahead()` sends a lookup's next requests straight through
  `window.fetch`, not through the engine's `raw` (the plan's section 1 was wrong there), so with the reader's
  address they fail and the failure is kept as the answer: every lookup comes back empty. The mend, by adding only:
  an address the reader answers (`Lantern.libraryLocal.answers(url)`, feature-detected) is not sent ahead at all
  (the reader is in the page; there is nothing to wait for). With no reader, or a Kiwix address, PREFETCH does
  exactly what it did: `tests/library_local.js` compares the requests address for address. LIBRARY_PREFETCH is
  9,764 characters: stay under 10,000.
- C2, "did not answer": the last `detect()` at the old default failed, or that default is "". When Kiwix stops
  answering, or a typed address is removed, at most two `detect()` calls bring the reader in.
- C3: a missing book is 404 in suggest, search and raw alike; `M/Counter` is not content (404); a source's path may
  be a redirect's own path.
- `books()` rows are `{ id, title, articleCount, language, archive }`; `open()`'s `errors` rows are
  `{ name, message }`.

The article and its outline (R6b; `tests/library_doc.js`):
- A section's text runs to the next heading of the same or a higher level, so an h2 holds its h3 and h4 paragraphs
  (not their headings). h5 and h6 are not sections. Every heading counts, "References" too.
- Text and links both come from `#mw-content-text`, else `<body>`; text is `p` and `li`, one a line; left out:
  tables, script, style, noscript, `sup.reference`, reference lists, `.navbox`, `[role=navigation]`.
- `title` is the `<title>`, else the path with `_` as spaces.
- `resolve()` is null for a scheme, `//`, a leading `/`, a bare fragment or query, a folder, or climbing above the
  book (`Category:X` is null: it reads as a scheme; `./Category:X` is a path). Each segment is percent-decoded; one
  that will not decode is kept as written; spaces and `_` are not folded together. The article's own path is not
  among its `links`.

Files (R8; `tests/library_files.js`):
- `remembered()` gives `[{name, granted}]` for the module's own folders only, in the order added.
- **`Lantern.libraryFiles.forget() -> Promise`** is added to the contract (the panel's "Forget folders" button).
- The walk is as deep as SYS_FOLDERS's (depths 0, 1, 2); `.zim` and `.zim` plus two letters, in any case; a file
  reached through two folders is listed once (`isSameEntry`, or the same name, size and lastModified).
- At page open (by `setTimeout`, within 1.5 s): every own folder granted: its files and those of the granted
  `Lantern.llm.folders` rows are opened silently; any own folder not granted: nothing. It never asks.
- `openAll(null, ask)` gathers first; `fromFiles` may give an array or a Promise; a hook absent: resolves null.
- `addFolder()` gives "" when cancelled or without `showDirectoryPicker`; a folder kept is not kept twice.
- `pick()` resolves an Array on `change` and `[]` on `cancel`.

The panel (R9; `tests/library_panel.js`): reads only `{id, title, articleCount, language}` of a book and
`{name, message}` of an error; `openAll` only when files or a folder name came back; each book's line holds its count
and "titles only"; with no book the text names ".zim"; "not in this build" when a hook is absent; one
`guide.append` call at load. Titles and error texts are shown as text, never as HTML.

The view (R10; `tests/library_view.js`):
- **C8 gains `follow(href) -> Promise<boolean>`**: what a tap on a link inside the article calls.
- `role="dialog"` and the label are on `#lantern-library-view`; Back and Close are buttons; "Pictures are not shown
  yet." exactly once; `open` of a missing article resolves false and leaves the view open with the sentence and
  Close; after `close()` `current()` is null; document links are decoded segment by segment.
- If an iframe is used its srcdoc holds nothing that makes a request (no `img`, `link`, nested frame, `url(`): a
  sandboxed srcdoc still loads pictures. Its sandbox has no `allow-scripts`, `allow-forms` or `allow-popups`.

Reading on (R11; `tests/library_readon.js`):
- The verb is read in any case (as READ and LOOK are: `/im`).
- The argument is split at its last " / " when the part before it is an exact title; else the whole is the title.
- A section is matched case-folded: the exact name first, else the only section whose name begins with those words.
- When not active the `chatSystem` entry returns a falsy value (ASSIST_CHAT would push an empty line for `[]`).
- In the fixed wording "ARTICLE:" is never followed by a capital, a digit or a quote, and no two capitalised words
  stand in a row. The headings are "Its sections:" and "It links to these articles:"; every prompt ends with the
  QUESTION line; the line under a lookup is added only when there is a prompt and at least one source; section and
  link names are not joined by a bare space.

## Orders (the foreman's plan is `agent/orders/2026-12-15-reader.json`)

Wave 1 (eight): R1 zstd, R2 xz, R3 sources, R4 archive and clusters, R5 titles, R6b the article and its outline,
R8 files, R9 panel. Each has a test that runs its modules alone (against stand-ins or fakes where what is beneath
is still a stub).
Wave 2 (after them): R6 the answerer (LIBRARY_LOCAL, C1's line, PREFETCH's line), R10 the view, R11 reading on.
Then the lead runs `tests/browser/library_files_e2e.py` on the built page; what fails goes back to its order.

## Tests (the lead's, written by four check-writers who wrote no module; each fails on 1.24.58)

`tests/zstd_decode.js` R1 (74 checks) · `tests/xz_decode.js` R2 (75) · `tests/zim_source.js` R3 (26) ·
`tests/zim_reader.js` R4 (92) · `tests/zim_titles.js` R5 (33) · `tests/library_local.js` R6 (120) ·
`tests/library_doc.js` R6b (80) · `tests/library_files.js` R8 (34) · `tests/library_panel.js` R9 (24) ·
`tests/library_view.js` R10 (36) · `tests/library_readon.js` R11 (41) · `tests/browser/library_files_e2e.py` (57,
the whole, at the end). Probe key: `libraryLocal`. Fixtures: `tests/fixtures/zstd/`, `xz/`, `zim/` (its README).
