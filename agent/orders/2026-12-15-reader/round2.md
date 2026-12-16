# The library's own reader, round 2: what the reviews found, and what each order mends

Round 1 (eleven orders, two waves) landed whole; every acceptance test and the end-to-end test in Chromium pass.
Then reviewers who had not seen the writing tried each part with inputs of their own. This file is what they found
and what the lead decided. `spec.md` and `PLAN.md` beside it still hold, except where this file changes them.

For every order here: the rules of `spec.md`, "For every order". Your own acceptance test must still pass, and the
reviewer's replay named in your part must end with its PASS line. Do not edit a test or a fixture: if a check is
wrong, say which and why. Each module stays under 10,000 characters: where a module was near that, a new empty
module stands before it for you to move part of the code into (you own both; put a coherent part there, reached
through `Lantern.<name>`, feature-detected, and say what you moved).

## m1 (zstd: ZSTD_BITS, ZSTD_HUF, ZSTD_SEQ, ZSTD_FRAME). Replay: `node tests/review_codecs_1259.js`
About 5,000 right inputs: none wrong. Faults:
1. A block that decodes to more than the block maximum (min(window size, 128 KiB)) is accepted; it must be refused
   (`ml_131074_one_block`; `zstd base 290 byte 29` returned 193,913 wrong bytes).
2. The declared content size is trusted when allocating (a 4 GiB claim on a 16 KiB input asks for 717 MB; 2^40
   throws a RangeError). Never allocate ahead more than 256 MiB whatever the frame or the caller's hint says; grow
   as the output really grows; a failed allocation is a plain Error ("zstd: ...too large for this device" or like).
3. `sizeHint` is trusted (1e9 allocates 1 GB; 2^40 a RangeError; a string is concatenated). Treat it as a hint:
   a number, capped as above.

## m2 (xz: LZMA_RC, LZMA_DEC, XZ_STREAM). Replay: `node tests/review_codecs_1259.js`
About 2,140 right inputs: none wrong. Faults: the hint is capped at 1 GiB and allocated at once (cap the first
allocation at 256 MiB and grow; a number only). Also refuse a match distance beyond the dictionary size the block's
filter names, as liblzma does (a corrupt file otherwise decodes to bytes nobody wrote).

## m3 (ZIM_SOURCE). Replay: `node tests/review_zim_1259.js`
A read of an absurd length (68,719,476,463 bytes, asked by a hostile file's cluster) throws a RangeError inside
`new Uint8Array`. A read longer than 1 GiB rejects with a plain Error that says the file asks for more than this
page can hold at once; any allocation failure becomes a plain rejection, never a throw.

## m4 (ZIM_CLUSTER, ZIM_ARCHIVE, and the new ZIM_DIRENT before ZIM_ARCHIVE). Replay: `node tests/review_zim_1259.js`
Every right file was read right (six new-format files of 5,111 entries, old format, a 9-part split). Faults, all on
broken or hostile files, each to become a plain rejected Error, quickly, with bounded reads:
4. A dirent whose strings never end: the read grows fourfold to the end of the file. Stop at 64 KiB a dirent.
5. A MIME list with no terminator: 1 KiB at a time with quadratic copying, never done. Stop at 64 KiB.
6. A compressed cluster is read whole whatever its size (a 60 GiB cluster: one read of 68 GB). Refuse a compressed
   cluster over 1 GiB plainly ("this file's cluster is too large to open in a page").
7. The blob number is never checked against the cluster's own count: a blob number equal to the count, or a first
   offset of 0, gives wrong bytes. Check the offset table (first offset a multiple of the offset size and at least
   one entry; offsets not decreasing; none past the cluster's end; blob number below the count).
8. `Lantern.zim.open()` throws synchronously when `source.read` throws: it must reject.
ZIM_ARCHIVE is 9,739 characters: move the reading of an entry into ZIM_DIRENT (`Lantern.zimDirent`).

## m5 (ZIM_TITLES, and the new ZIM_TITLES_WALK before it). Replay: `node tests/review_zim_1259.js`
14,000 phrases, 3,000 prefixes, 1,200 word sets. Nothing wrong for iPhone, eBay, McDonald's, van Gogh, DNA, pH,
accents, Greek, Cyrillic, symbols, astral characters. Faults:
1. A long shared prefix: `exact` misses a title that shares about 47 letters or more with 7 or more titles and has
   capitals inside ("List of members of the House of Representatives of Amberland from district 3": all 160 such
   titles missed), because the budget of 196 lookups runs out silently; `suggest` with a 60-character term gives
   none of 10. A real Wikipedia has tens of thousands of "List of ..." titles: this must work there too, within
   the same bounds a call (200 titleAt+direntAt, 200 titleLowerBound, 8 findPath: `tests/zim_titles.js` holds
   them). Spend the budget where it decides: once the titles under the prefix so far are fewer than the titleAt
   budget left, read them and compare case-folded, and stop walking.
2. When a title and its lower-case redirect both exist the budget runs out at about 24 letters ("List of railway
   stations of Bergen 3" missed, only the redirect returned): both must come back.
3. Capitals whose lower case is longer or is not found by trying a letter's cases (U+0130, U+03F4, U+1F88 to
   U+1FFC): the lead rules this a known gap for now, not a fault ("izmir" will not find the title spelled with
   U+0130; Wikipedia keeps a plain redirect for such titles). Mend it only if it costs nothing; if you do not, say
   so and the lead marks those checks of the replay as a recorded gap.
When the budget does run out, the result must still hold what the plain casings found, and nothing wrong.

## m6 (LIBRARY_LOCAL_DOC). Replay: `node tests/review_doc_1259.js`; and `tests/library_doc.js` as changed
82 articles, 1,982 hrefs. The lead changes contract C7 where the reviewer showed a person would call it wrong:
- Lines: each `li` is a line of its own, a nested list's items too (never glued to their parent); `pre` and `dd`
  are lines; a `br` and a block boundary inside a line are a space. A heading (h2 to h4) inside a list item or a
  table cell is a section heading like any other.
- Left out, of text AND of `links`: tables, script, style, noscript, `sup.reference`, reference lists, `.navbox`,
  `[role=navigation]`, `nav`, `header`, `footer`, `.toc`, `.mw-editsection`, `.noprint`, and the `annotation` of a
  `.mwe-math-element`. Links are taken only from outside what is left out (no ISBN, doi or navbox letters).
- `title`: the `<title>` in the document's head only (an SVG's `<title>` is not it); else the path.
- "Each link once" holds for every name (`__proto__` too).
- `resolve`: (1) spaces at both ends are trimmed and tabs and newlines taken out first, as browsers do; (2) null for
  a KNOWN scheme only (http, https, mailto, tel, sms, geo, javascript, data, blob, file, ftp, irc, magnet, news,
  about, view-source, vbscript, ws, wss; in any case) and for `//`; a bare name with a colon that is none of those
  ("X-Men: First Class") is a path; (3) a link that climbs exactly one level above the book and then names the
  content namespace (`../A/Title` or `../C/Title`, old files) is `Title`; `../I/...`, `../-/...` and anything
  else above the book stay null.
- Known and left: an h2's text holds its h3 and h4 paragraphs without their headings; infobox tables are left out.

## What m6's test-writer read where the words above were unclear (it holds)
A `dd` inside a `li` is a line of its own. A heading in a table cell is a section whose table text stays left out
(its text may be ""). An unclosed heading's name gets spaces at block boundaries. A `<title>` in the body is not
the title. `urn:isbn:1`, `Category:X`, `Help:X` are paths. `../../A/X` climbs twice: null. `../a/X` (lower case)
and a padded `//` are in `tests/review_doc_1259.js`'s resolve checks: read them.

## A (B) check that records the old behaviour
The reviewers' replays record class (B) findings as "what happens today". Where this file tells you to change such
a behaviour, the replay's (B) check for it will fail after your mend: do NOT edit the test. List those checks in
your report (name and why); the lead has the tests brought to the new rule after the wave. Every class (A) check
and every check this file does not touch must pass.

## m7 (LIBRARY_LOCAL, and the new LIBRARY_LOCAL_SAY before it). Replay: `node tests/review_local_1259.js`
Six books of the reviewer's own, 200 questions, 6,022 addresses. Named articles: the reader put the right one first
in 144 of 150 (the Kiwix stand-in 143) and never a wrong one first. With no book open every request is as 1.24.58
sent it. Faults (A):
1. What is written as XML keeps control characters and U+FFFE/U+FFFF: one book whose title holds one makes the
   catalog unparseable and every book disappears. Replace them (U+FFFD) wherever XML is written.
2. Books opened before the first `detect()` at Kiwix has failed: `ready()` stays false with books open. When books
   are open, the address is the reader's and the library is not ready, detect once more (at most twice in a row).
3. A file named `what?.zim` or `a%41.zim` is listed but never read (the route cuts at `?`; raw decodes the id once
   more than suggest and search). Every address kind must reach the same book for the same id.
Changed by the lead (B):
4. Kiwix is abandoned for good after one failed or slow catalog answer (and the Windows starter opens the page
   while kiwix-serve is still starting; remembered folders open at 100 ms). While the reader stands in for a
   default that failed, ask that default's catalog again every 5 seconds for 3 minutes, and when the page gets
   focus again; when it answers, forget that it failed and `detect()`. Nothing is asked when no book is open, when
   the default is "", or on a page whose library address was typed.
5. Two files with the same id in one `open()`: the one not kept gets an `errors` row that says so.
6. A `count` or `pageLength` that is not a sane number is clamped to the limits, not read as 1.
Known and left: search finds only titles that START with a word (full text is a later job); a read that timed out
keeps running underneath; a non-HTML entry read as text.

## m8 (LIBRARY_LOCAL_VIEW, and the new LIBRARY_LOCAL_CLEAN before it). Replay: `python3 tests/browser/review_view_1259.py <page>`
(Chromium; the worker runs it on a page built from its candidate: in a scratch COPY of the repository put the
decoded inner file over `src/lantern.inner.html`, run `python3 tools/build_site.py` there, and give the copy's
`site/index.html` to the replay. One Chromium at a time.)
861 payloads in real Chromium, served and as a file: nothing of an article ran, asked the network, navigated,
opened a window or touched the page outside the view. Fault (A):
1. A click on `<a href="lantern-library:/content/b/%ZZ">` (or `.../content/b/`, `.../content/b`, `.../content/`)
   is not prevented when the address does not parse, so the browser tries to load it. Prevent every click on a
   link with that prefix; one that does not parse opens the view with "This library file has no article at that
   link."
Changed by the lead (B), all without loosening what is copied (still an allow-list, still no attribute copied as
written except those named here, whose VALUES are checked):
2. Tab stays inside the open view (trap it, or make the page beneath inert while the view is open and undo that on
   close).
3. A dropped picture leaves "[Picture: <alt>]" when it has alt text (as text), and nothing when it has none. A
   formula keeps its text: a `math` element's `alttext`, else the fallback picture's alt, shown as text.
4. A jump inside the article works for Wikipedia's percent-encoded fragments (decode before comparing), and
   `Other#Part` opens Other and scrolls to Part when there is such a place.
5. Kept as tags: `del`, `ins`, `kbd`, `var`, `mark`, `time`, `ruby`/`rt`/`rp`, `abbr`. Kept attributes: `dir` (only
   ltr, rtl, auto), `lang` (letters, digits, hyphens only), `start` on `ol` (a number), `title` on `abbr` (as text).
   The text inside a dropped `form` or `button` is kept as text (the tags are not).
6. So that an article cannot pass for Lantern: a line of Lantern's own above the article that names the library
   file ("From the library file <book>. Everything below this line is the article.") and a visible frame around
   the article; the article's own text can never appear above that line.
7. History keeps at most 50 places but the documents of only the last 5 (the rest are read again on Back).
Known and left: a `lantern-library:` link inside an article may name another open book; the view's z-index equals
the share pill's.

## m9 (LIBRARY_LOCAL_READON, and the new LIBRARY_LOCAL_READON_SAY before it). Replay: `node tests/review_readon_1259.js`
417 replies of the reviewer's own: 172 read right, 24 opened a WRONG article or section, 208 fairly meant were not
understood, 13 that were no use of the line were run. With the reader not answering, every message to the model was
byte for byte as without the module. Faults (A):
1. "ARTICLE: Paris" opens "PARIS": among the titles that match case-folded, take the one written exactly so, then
   the one with its first letter capital, then the first; never one further away while a nearer exists.
2. "ARTICLE: Input / output" opens "Input": try the whole argument as a title first, then split it.
3. "ARTICLE: capital" opens Kathmandu from link words remembered from an earlier question. See 8: with links listed
   by their target's title the memory of link words is not needed. Take it out.
4. What stands around the line is taken off BEFORE it is split (`**ARTICLE: Mount Everest / Geology**`, bold around
   the title and section only, a full stop at the end).
5. `ARTICLE: <Mount Everest>` gives nothing: only a placeholder whose words are the usage's own words (title,
   section) is no use of the line; other words in angle brackets are a title with the brackets taken off.
6. "Mount Everest/Geology" is not read though the instruction says "a slash": split at a bare "/" too, only when
   the part before it is an exact title AND the whole is not a title.
7. The suite's command list (`MODULES:`) is cached and can hold ARTICLE while the reader does not answer, or lack
   it while it does. The entry must be in what the model is shown exactly while `active()`: find how SUITE_INDEX
   builds and keeps its list (you do not own it) and make your entry right at every moment by what YOU register
   and when (add and remove the entry as the library's state changes: `Lantern.library.onChange`,
   `Lantern.libraryLocal.onChange`), without a model ever seeing ARTICLE while not active. If it cannot be done
   from your side, leave the entry out of that list always (a `usage` that is always "") and say so.
8. The four lines that were no use and were run (the instruction's own words copied back, "Article: Mount Everest
   is the highest...", "Article: Title"): a line whose argument is the usage's words, or runs on as a sentence
   after an exact title, is not a use.
Changed by the lead (B):
9. Links are listed by their TARGET's title (the whole path, with `_` as spaces), not by the link's words, so that what the model copies after ARTICLE: opens that
   article ("Hillary" opened a name page). Each once.
10. The cut "at a sentence end" does not stop after a single capital letter and a full stop, after a known short
    form (e.g., i.e., etc., vs., Mt., St., Dr., Mr., Mrs., Ms., No., U.S., U.K.) or inside a number; a lead whose
    first sentence end comes before 200 characters while more would fit takes the next one too.
11. When the title is an article but the section's marking was not understood ("Mount Everest - Geology",
    "Mount Everest: Geology", "section Geology of Mount Everest"), Lantern must not say there is no such article.
    It says the article is there and how the line is written, in words, for this article: "The library has the
    article <title>. To read one of its sections, reply with ARTICLE:, the title, a space, a slash, a space and the
    section's name as listed." and lists the section names. (Only where an exact title begins the argument and
    what follows is not part of a longer exact title.)
12. Chat's note to the person names what Lantern opened (title, and section if any), not what the model wrote.
13. A section name or a link title longer than 80 characters is cut at 80 with an ellipsis written as three dots;
    a name is always one line (newlines in it become spaces).
Known and left: 40 sections and 30 links at most (about 360 tokens for the largest outline); article text that
begins "QUESTION:" passes through as it does in the library's own passages; no model has run on any of this.
