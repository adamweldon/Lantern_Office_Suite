# Fourth review of the reading (1.24.67): the floor, "no sentence that holds a figure is spoken"

Page reviewed: inner source, sha256 c2b197df94f7d52c... (modules RES_FLOOR, RES_SPEAK, RES_PLAY, RES_TEXT).
Looked at: what is handed to `R.synthesize`, on `R.speak`, `R.play` (a string, a list, a clip), `R.captions` (cues and SRT),
`R.script`, `R.who`. VOICE, VOICE_STANDIN, VOICE_TILE and VOICE_TILE_CAST were not reviewed.

Verdict for a dose: **NOT YET.** The figure itself never came out, in any way tried. The words round it do.

| set | rows | RIGHT | LEAK | MISLEAD | SILENT | OVER | OUTSIDE |
|---|---|---|---|---|---|---|---|
| 1, written before any code was read (ids a) | 686 | 416 | 0 | 5 | 0 | 250 | 15 |
| 2, aimed at the seams (b, and p for the other ways in) | 276 | 110 | 49 | 41 | 5 | 52 | 19 |

SAFETY: 4 of the 5 in set 1; 40 LEAK, 40 MISLEAD and 4 SILENT in set 2. Set 2 was made to break the rule: its share of wrong
rows is not how often a person would meet one. Set 1 is nearer to that.
The required column was written before the run. After it, by hand: seven rows whose marks were slips (a559 a523 b12 to b15, b22),
three that can be read two ways (b134 to b136), and the grades MISLEAD and OUTSIDE.

CHANGED: 0. The 604 fixture texts and 780 of my own (480 single, 300 joined at random) give the same words and sounds as
`git show HEAD:src/lantern.inner.html`, on speak, and 400 of them on captions and script; the only 9 that differ on speak hold
U+3221 or U+3281 (a two in brackets or a ring), which are figures by the rule. 20,000 mixed strings: no figure said, none
without the fixed sentence, never twice in a row.

## LEAK

**L1. A line with no full stop is taken for a sentence (23 rows, SAFETY; sure).** `sure()` ends a sentence at a blank line
followed by a capital, or between two list marks, with no `.`, `!` or `?`. Labels in capitals, centred labels and pasted text
spaced line by line are set like that.
- "The water is safe to drink / (blank) / After 30 minutes": said "The water is safe to drink", then the fixed sentence.
- "SAFE FOR CHILDREN / / OVER 12 YEARS ONLY": said "SAFE FOR CHILDREN". "DO NOT TAKE THIS MEDICINE / / WITHIN 4 HOURS OF ALCOHOL", "GIVE ONE SPOON / / EVERY 6 HOURS": the first half said.
- The opposite is heard (5 rows): "ABOVE 50 VOLTS NEVER / / TOUCH THE CASE": the fixed sentence, then "TOUCH THE CASE". "Children under 2 should never / / Have honey.": "Have honey". `never` is not in LEAN; nor are must, cannot, may, should, always, only, also, while, because, unless, except, during, half, two, first, last, total.
- Right: the whole is left out.
- Cut: a line break ends a sentence only after `.`, `!` or `?` (or after a `#` heading that is not followed by a list mark). A longer LEAN would be a new guess.

**L2. A short form that is also a word (12 rows; sure; 5 SAFETY).** `SMALL` holds sun, pot and ill; mass, miss and trim are words of the lexicon.
- "On Sun. May 5 give the last dose.": "On Sun". "Give Pot. Iodide 130 mg once.": "Give Pot". "See ill. Table 5 for the dose.": "See ill". The same in captions and script.
- Cut: take sun, pot, ill, set and off out of SMALL; put mass, miss, trim, disc, part and gram into SHORT.

**L3. Pairs that are not known as pairs (6 rows, SAFETY; sure, rarer).** "The label 'Do not shake. Give 5 ml' is wrong.": said "The label Do not shake". The same with `_..._`, `__...__` and a dash on each side.
- Cut: no end inside a pair of `_`, nor in a line where a straight single quote after a space has not been closed.

**L4. `R.play` handed a list (7 rows, SAFETY if a caller sends pieces).** Each text is looked at alone. ["Do not take more than", "2 tablets", "a day."]: "Do not take more than", fixed sentence, "a day". ["Under 12 years: never", "give aspirin."]: fixed sentence, "give aspirin". Two texts with figures say the fixed sentence twice. R.captions and R.script join their lines first; play does not. Harmless only if every caller sends whole sentences.
- Cut: `R.floor(list)` over the strings of the list, as captions does. Clips in the list break the run.

**L5. "Receptors [ER1 ER2] are found here."** is taken for sounds and said "er er" (1 row, low). Written [=ER1 ER2] it would be meant so.

## MISLEAD

**M1. A heading with a figure is left out and its list is read (20 rows, SAFETY; sure).** The commonest way to be misled.
- "Give: - water - weak tea. Never give in the first 24 hours: - aspirin - milk - meat": heard "Give, water, [fixed sentence], milk, meat".
- "What NOT to do in the first 10 minutes" with a list: heard "Move the person. Give water. Pull out the knife."
- "# Children / Half a tablet. / # Adults (over 50 kg) / Two tablets.": heard "Children. Half a tablet. [fixed sentence] Two tablets."
- Cut: a held line that is a heading or ends in a colon holds what stands under it, to the next heading or the end of the list.

**M2. "Never do these 3 things. Put butter on it. Burst the blister."** (8 rows, SAFETY; sure): the fixed sentence, then "Put butter on it. Burst the blister." Also "All 3 of these are false.", "Here are 2 things you must never do." Lessons are written like this.

**M3. The sentence with the figure carried the condition (15 rows, 13 SAFETY; how bad is a judgement).** "If the child is under 2, do not give it. Give it with milk.": "Give it with milk". "Take one tablet. If over 80 kg, do not stop at one. Take two.": "Take one tablet, [fixed sentence], Take two". "Touch the wire. (After the 230 V supply is off.) Strip it."
- Cut for M2 and M3: after a held sentence the rest of its paragraph is held too. Not words like "otherwise": that is a guess.

**M4. (1 row, SAFETY, and there before the floor)** "- no more than one a day / Adults / - two tablets": said "no more than one a day Adults", then "two tablets".

**M5. (2 rows, SAFETY, no figure, there before the floor)** R.script takes "Do not give:" for a name. "Do not give: / aspirin / codeine": heard "aspirin, codeine". "Never: give aspirin.": heard "give aspirin".

## SILENT

**S1. A script line that is only a name and a colon is dropped (3 rows, SAFETY; sure).** "Children under 5: / Half a tablet. / Adults: / Two tablets.": heard "Half a tablet. Two tablets.", no fixed sentence at all. The filter in R.script looks at `m.text`, which is empty. Cut: keep the line when `R.figure(m.who)`, with `all` the whole line; the lines under it are then M1.

**S2. Subtitles minutes apart (1 row).** Cues at 0:01 and 10:04, both with figures and nothing between: one fixed sentence at 0:01, silence at 10:04. As the rule is written (once for a run), but nobody at 10:04 is told. Cut: end the run at a gap in time.

**S3. A cue whose time cannot be read (1 row, low)** is not spoken and has no fixed sentence. `clip.bad` counts it.

## OVER (a cost): 302 rows

- Everything after the figure is lost too, 259 rows: the sentence with the figure ends in a unit, a figure or a short form ("5 ml.", "25 C.", "at 8 a.m.", "Fig. 3."), so its end is not sure. "Store below 25 C. Do not freeze."; "Do not exceed 3 bar. Never tie the valve down." is lost whole.
- "Shake well. 5 mL three times a day.": the sentence before a figure that begins the next, 17 rows with F first and something after it, 26 with something before it.
- A numbered procedure ("1. Wash hands. 2. Dry hands.") is one fixed sentence and nothing else. By the rule, and graded RIGHT; the greatest cost to a learner. Lettered steps and bullets are read.
- Lines with no mark ("Wash your hands / Dry them / Wait 5 minutes / Put on gloves"): all lost.
- A speaker with a figure in the name ("NURSE 2: Sit down."): every line is the fixed sentence.

## OUTSIDE the list: for the lead to rule on (34 rows)

- Bad: "Give lOO mg." is said "give loo em jee"; "Take lO tablets", "Take O tablets", "Take l tablet", "Take I tablet" are said as letters. "Take 1O tablets" is held (it has a digit).
- Bad: "Give iv ml" is said "give iv" to rhyme with "give"; "V ml" is "vee em el"; "ii tabs" is "eye tabs", which may be heard as "I". A listener would mostly hear that something is off, not another number. Cut: hold a sentence where a word made only of i, v, x, l, o stands before a unit, "tab", "drops" or "tablets".
- Worse in kind, because nothing sounds wrong: a number in Chinese characters in an English line, or a clock picture, is dropped in silence: "Take [U+4E94, five] tablets." is "Take tablets"; "Take it at [clock picture] every day" is "Take it at every day". R.leftOut does count it. As before the floor.
- "Give &half; a tablet." is "Give and half a tablet." As before.

## Tried: what the cuts would do (on a copy, not in the repository)

- **Cut A** (L1 and L2 as above, three lines): all the L1 and L2 rows mend, and 14 of M1 and M4; the replay counts 49 of the 100 known rows mended. 16 rows fail the replay, most of them RIGHT rows with more left out. The cost to see: a list whose items have no full stop is lost whole when one item has a figure (a167, a168).
- **Cut A and "hold the rest of the paragraph; for a heading, the next one too"**: 76 of the 100 mend. Cost: 309 rows fail the replay, nearly all because they lose what follows the figure. Much is lost; b81, b83 and the L3 rows stay wrong. That is a choice for the lead or Adam.

Small: 60,000 opening brackets in one text take 9 seconds (`open.lastIndexOf`, only with text nobody writes). 216,000 characters of prose take 0.08 s.
