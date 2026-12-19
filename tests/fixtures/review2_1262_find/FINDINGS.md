# Second review of WRITER_FIND (Match case, Whole word), candidate /tmp/review/inner2.html, 2026-12-19

The reviewer did not write the module and did not read the first reviewer's files. Cases and expectations are in
`cases.json` (made by `make_cases.py`); they were written before being run. Replay:
`python3 tests/browser/review2_find_1262.py [source]`. The run on the candidate is in `run_candidate.log` and
`results_candidate.json`.

Expectations corrected after the first run, all of them the reviewer's own mistakes and not the module's: the
Georgian Mtavruli test word was typed wrong (it is now made from the Mkhedruli); the contents-list check wanted
"Dog" where the replacement was typed "dog"; one stale-typing case without Whole word expected "cats" to be left
alone (it holds "cat").

## Counts

382 cases (281 find, 101 replace; 345 must-hold, 37 judgement). Agree: 303. WRONG: 46. JUDGEMENT differences: 33.
The replay FAILS on the candidate (46 must-hold differences). No page error. Every find case also checks that
Next visits as many places as the count says and goes round to the first, and that Replace all with a marker
replaces exactly the counted number and keeps every element with an address or id. These all agreed, except
where a link was lost (below).

## WRONG

1. **A link or bookmark whose words are all inside a match is deleted** (i: loses an element). 4 cases.
   `he<a href="https://x.org">llo</a> world`, find hello, replace bye: got `<p>bye world</p>`, the link and its
   address gone. The same for `<a id="s1">` (a bookmark) and for the second of two links in `onetwo`. Cause:
   `put()` removes the emptied text node, then every inline ancestor it leaves empty, an `A` with `href`/`id`
   included.
2. **Spaces between blocks in the HTML source are counted and replaced** (i: Replace all adds visible text where
   the person had none). 7 cases. `<ul>\n  <li>one two</li>\n  <li>three</li>\n</ul>`, find a space: 5 matches
   (1 seen); Replace all with `_` gives `<ul>\n__<li>...`: underscores between list items, between table rows
   (`<tbody><tr>\n__<td>`, which a browser moves out of the table when it reads the file again) and between
   paragraphs. Writer's Import keeps such whitespace (writerClean copies text nodes as they are).
3. **Whitespace that shows as one space is not found by a typed space** (ii). 5 cases. `<p>hello\n    world</p>`,
   find `hello world`: 0 matches; the same for three spaces, a bare newline, a tab outside `white-space:pre`.
4. **Letters of scripts not in the word-character list are not word characters** (ii; through Replace all it
   changes part of a word). 15 cases. Syriac `ܫܠܡܐ`, Whole word `ܫܠܡ`: 1 match, expected 0; Replace all turned
   `ܫܠܡܐ` into `Xܐ`. Also N'Ko, Tifinagh, Runic, Ogham, Yi, Vai, Javanese, Balinese, Ol Chiki, Baybayin, Tai Le,
   Meetei Mayek, and a Vedic tone mark (U+1CDA) after a letter.
5. **Letters above U+FFFF do not find their other case** (ii). 8 cases. `𐐀𐐁 𐐨𐐩` (Deseret), find `𐐨𐐩`: 1 match,
   expected 2. Also Osage, Adlam, Old Hungarian, Warang Citi, Medefaidrin. Cause: `nc()` lower-cases one UTF-16
   unit at a time and leaves surrogates as they are.
6. **Canonically equal accents in another order do not find each other** (ii). 4 cases. Page `Việt` (U+1EC7),
   find `Vie` + U+0302 + U+0323 (or `Viê` + U+0323): 0, expected 1; the same the other way round. Cause:
   normalisation is per character, so combining marks are never put in canonical order.
7. **A needle that begins with a combining mark finds it only where the page is decomposed** (ii). 3 cases. Find
   U+0301 in `Café cafe\u0301`: 1 match (the decomposed one), expected 2; in `Café` alone 0. The promise
   "composed and decomposed accents find each other" breaks for this needle.

## JUDGEMENT (recorded, not failed)

- Full case folding not done: `strasse`/`Straße`, `find`/`ﬁnd`, micro sign/mu, long s: 0. Defensible (simple
  folding, as most editors).
- Greek capitals without tonos (`ΔΙΑΒΑΣΗ`) do not find `Διάβαση`: accent-sensitive, as Latin. Defensible, though a
  Greek reader would expect it.
- A letter followed by a mark outside the module's mark list is found without Whole word (Hebrew shin with dot,
  Devanagari ka in ki, Cyrillic a with titlo). Latin `e` is not found in `é`; these are. Leaning: should be
  treated as Latin is, but replacing such a base letter is what a person asked for.
- Inline elements not on the list (`kbd var samp cite dfn time big tt bdi bdo label nobr data`, `wbr`) are breaks:
  a word half inside one is not found. Writer's own toolbar and its paste/Import filter cannot make them, so
  only a stored document can hold one. Leaning: add them.
- Text in a `contenteditable=false` island, a `display:none` span and a `<style>` in the page is found and
  replaced. Writer makes no such island with text (its page gaps hold none).
- An emptied highlight span or a link whose words are replaced by nothing is removed with its words (as Word
  does).
- Whole word: `foo` is not whole in `foo_bar` (underscore is a word character); `cat` is whole in `cat²`; needle
  `don'` is found in `don't`; leading spaces that do not show are found by ` hello`.

## What held (examples)

Sigma forms, Cherokee, Glagolitic, Coptic, Georgian, fullwidth, dz digraphs, capital sharp s, Kelvin and Angstrom
signs; composed/decomposed Latin, Greek and Hangul; nbsp and `&nbsp;`; soft hyphen in page, needle and at edges;
Whole word across CJK, kana, danda, Thai, Arabic, Hebrew maqaf, Ethiopic, Tibetan, Khmer, Myanmar, emoji, CJK
extension B, digits of five scripts, apostrophes; matches across three nested inline elements, comments, empty
inline elements, split text nodes, highlight, font, code and the other listed tags; breaks at br, img, hr, table
cells, nested tables, lists in list items, blockquote, dl; entities; the bar's own words never found; overlapping
and 5,000 matches in one node; replacement with markup, nbsp, soft hyphen, emoji typed as written; picture
descriptions, link addresses, heading ids, the Contents list's links, colspan and list start kept; Replace pressed
to the end and round, boxes ticked and find text changed between presses, typing between Next and Replace; Undo
after a replace never made text the person never had; another document opened closes the bar.

## Timings (Chromium, 2 shared slow cores)

300,000 characters in 5,000 paragraphs, 20,000 matches of `lamp`: count 0.03 s, Next 0.03 s, Replace all 0.04 to
0.05 s, all 20,000 replaced. The replay's bound is 1 s for each.
