# Review of WRITER_FIND (Match case, Whole word), candidate /tmp/review/inner.html, 2026-12-18

The reviewer did not write the module. The expectations in `cases.json` were written before the first run
(`make_cases.py` builds it). Replay: `python3 tests/browser/review_find_1262.py [source] [--out results.json]`.
Run on the candidate: `run_candidate.txt`, `results_candidate.json`. Chromium (Playwright), one browser.

**299 cases: 236 agree, 37 WRONG, 26 JUDGEMENT. The replay FAILS on the candidate.**
(213 find, 82 replace, 2 Undo, 2 size.) Plain English find, Match case, overlap, start/end of document,
paragraphs, list items, table cells, words split across bold/italic/link, Replace all with $1, $&, backslash,
HTML-looking text, empty replacement, a -> aa: all agree.

After the first run two find cases were moved to judgement (the expectation was kept): hi-01 and em-09
count right, but Chromium widens the shown selection to the whole character cluster. ro-18 to ro-20 were
then added and show Replace still changes the match Next showed. The style in ra-24's expected HTML is what
Writer adds to every picture when it opens one.

## WRONG, by cause

1. **A line break (`<br>`) joins the lines** (`matches()` puts no separator between text nodes in one block).
   - bl-10 `endstart` in `<p>end<br>start</p>`: 1 match (expected 0).
   - bl-11 Whole word `end` in `the end<br>start here`: 0 (expected 1). bl-12 `line` Whole word in `line one<br>line two`: 1 (expected 2).
   - ra-58 Replace all `end` -> `close`, Whole word: 0 replaced.
   - **ra-23 Replace all `dst` -> `X` in `end<br>start` gives `<p>enXart</p>`: the line break is deleted.**
2. **A picture inside a paragraph is deleted:** ra-24, Replace all `bc` -> `X` in `ab<img>cd` gives `<p>aXd</p>`.
   The same happens for anything with no text between two text nodes.
3. **Undo after a replace mangles the text:** un-02, type " two" after "one cat", Replace all `one` -> `a`, then
   Undo: `a cat two` becomes `a cat t`. Replace edits `nodeValue`, which the browser's Undo (Writer's Undo
   button is `execCommand("undo")`) cannot see, so the Undo of the typing is done at the old offsets.
   un-01 (judgement): after Replace all `cat` -> `dog`, Undo takes out the typing and leaves the replacement.
   Replace all cannot be undone.
4. **Greek final sigma** (the case folding works one letter at a time, so a capital Sigma folds to the middle sigma):
   el-01 `οδος` in `ΟΔΟΣ οδος`: 1 (expected 2). el-02 `ΟΔΟΣ` finds nothing in `οδος`. el-07 `λογος` in `ΛΟΓΟΣ`: 0.
   ra-28 Replace all keeps `ΟΔΟΣ`.
5. **Accents typed in two ways (composed and decomposed) are not the same:** la-04, la-05 `café` and `cafe` + U+0301: 0.
   ra-40: 0 replaced. Text from macOS files is often decomposed, and the two look identical.
6. **A no-break space is not a space:** sp-01 `a b` in `a&nbsp;b`: 0. ra-41: 0 replaced. Writer itself puts in
   `&nbsp;` when someone types two spaces.
7. **A soft hyphen (U+00AD, invisible) splits a word:** sp-03 `cooperate`: 0. sp-04 Whole word `co` in `co­operate`: 1.
   ra-59: 0 replaced.
8. **Whole word: the WC list leaves out letters and marks, and takes in a full stop.**
   - Marks: ar-04 `ك` is whole in `كَتَبَ`. he-02 `ש` is whole in `שָׁלוֹם`.
   - Persian and Urdu letters: ar-05 `ارس` in `پارسی`. ar-07 `ستان` in `پاکستان`.
   - Other scripts: hi-07 Bengali, hi-09 Tamil, hi-10 Ethiopic. Any part of a word is "whole" in these.
   - Han and kana outside the list: zh-06 Extension A. zh-09 `家` after an Extension B character.
     zh-08 halfwidth katakana.
   - Digits: nu-12 Persian `۵` in `۱۵`. nu-13 fullwidth `５` in `１５`. th-05 Thai `๕` in `๑๕`.
   - **Devanagari danda (। ॥, the full stop) counts as a letter.** hi-05 `हूँ` before `।`: 0. hi-06 `सीता` before `॥`: 0.
     ra-57: 0 replaced. Every Hindi sentence ends in a danda.
9. **Description list:** bl-14 `termmeaning` across `<dt>Term</dt><dd>Meaning</dd>`: 1 match. DT and DD are not in
   BLOCK. Writer has no button for one, so it only comes in with pasted HTML.
10. **Size:** pf-02, 200,000 characters with every other word bold (about 33,000 matches). Replace all takes 27 to 28 s
    and the page is frozen meanwhile. The limit was set at 20 s before the run. It does end, and the result is right.
    `loc()` searches every node for every match.

## JUDGEMENT (recorded, not failed)
- Next and Replace start at the top, not at the caret (ro-07).
- The first Replace press replaces straight away when no match is selected (ro-06). With a non-match selected it
  replaces the next match (ro-13).
- Pressing Replace again after the last match goes back to the top and replaces the new text: a -> aa a 4th time
  gives `baaanaanaa` (ro-05). `ab` -> `xa` replaces the match the replacement made (ro-14).
- Whole word `5` matches the 5 in 1.5 and in 5,000 (nu-03, nu-04).
- Curly and straight apostrophes are different (ap-03). `homme` is not whole in `L'homme` (ap-16).
- Turkish İ and ı are not folded (tr-01, tr-02). This is Unicode's default.
- `cafe` finds the base letters of a decomposed `café` (la-07).
- A zero-width space splits a word (sp-05). A no-break space is not found by ` ` (sp-07).
- Characters beyond the basic plane: mathematical letters count as breaks (em-05), Adlam is not case-folded (em-06),
  a match can split a flag pair (em-07), and a thumb in a ZWJ sequence is counted but not shown (em-08).
- Kra counts as a break (xc-06). Persian ZWNJ splits a word (ar-09). A picture between letters still allows a match
  (bl-15; Replace then deletes the picture, see WRONG 2).
- A replacement across formats leaves an empty `<i></i>` (ra-54).
- hi-01 and em-09: the selection is widened to the character cluster.

## Timings (Chromium, 2 slow cores)
- pf-01: 198,416 characters in plain paragraphs, Whole word `cat` (11,111 matches among many near ones).
  Count 0.011 s, Next 0.01 s, one Replace 0.02 s, Replace all 0.37 to 0.49 s.
- pf-02: every other word bold, no box (33,334 matches). Count 0.02 s, Next 0.015 s, one Replace 0.04 s,
  Replace all 26.8 to 27.9 s.
