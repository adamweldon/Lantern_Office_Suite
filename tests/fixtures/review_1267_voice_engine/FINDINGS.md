# Review of the speech engine (RES_ modules, VOICE): what it says, what it hears, where it came from

A reviewer who did not write it, 2026-12-23. Replayed by `node tests/review_voice_engine_1267.js` (about 10 seconds).

- `say.json`: what is written, what a careful person would read out (`[x]` may be left out, `(a|b)` is either), what the engine read on the day. A wrong row has a grade and the number of its finding here.
- `words.json`: how a word sounds in its sentence. `more.json`: captions, Chat replies, the ear. `known.json`: the rows wrong on the day, by name.
- Grades: **S** a meaning somebody would act on is changed or dropped; **W** wrong or not to be understood; **P** poor (letters for a word, a clumsy form) but not misleading.
- If a mend reads a row rightly in words that are not in its `right`, the row should be widened.

The engine's reading applies when Lantern's own voice speaks: on a device with no voice, or when a Lantern voice is chosen, and always for Save WAV, captions and scripts. A device's own voice gets the text and reads it its own way.

## Counts

| A. What it says | inputs | right | wrong |
|---|---|---|---|
| written by hand, read as words | 552 | 355 | 197 (106 S, 64 W, 27 P) |
| numbers with units made by the test (whole to ten million, decimals, commas, minus U+2212, 14 units) | 700 | 700 | 0 |
| how a word sounds | 50 | 30 | 20 |
| captions | 5 | 2 | 3 |
| Chat replies through `Lantern.voice.plain` | 6 | 2 | 4 |

Right, and worth keeping: plain whole numbers and decimals (0.05, 1.05, .5 keep every nought and the point), commas, `-5` and U+2212, `5-10` and an en dash between numbers, kg g mg ml L V A W and most units, mg/kg, mg/L, at most / at least / less than / more than, NOT and n't, dollars, ordinals, clock times, 1/2 1/4 3/4 alone.

The inputs were chosen to break it, so 197 of 552 is not how often it is wrong in ordinary text. Over 7,984 sentences taken from Lantern's own strings, 156 stopped it (finding 0), 12 held a fraction character (finding 1; several are lessons a person acts on), 18 had a spaced dash before a number (finding 9, a few of them true minus signs) and 24 a colon between numbers (finding 6, some of them clock times).

## A. Findings, by how much harm each could do

**0. SAFETY. A word in square brackets, or a web link written as Markdown, stops the reading, and nothing is said about it.** Sure (seen in Chromium).
`Take 5 mg [not 50 mg]`, `Dear [Name], do not take more than 4 g.`, `See [the WHO guide](https://who.int/ors).`: `readText` throws `Unknown sound NOT. Use sounds like [HH AH0 L OW1].` Brackets are the engine's own notation for sounds, and any text can hold them. The link rule for bare addresses runs before the Markdown one and eats its closing bracket, so every Markdown link with http ends here too.
In Writer: sentence 1 was read, sentence 2 threw, the panel stayed at "Sentence 2 of 3", sentence 3 was never read, `speechSynthesis.speaking` stayed true and a later `speak()` was never started until something called `cancel()`. In a PDF page, read as one piece, everything after the bracket is lost. The promise `done` never settles, so what waits for it (Chat's Back and forth uses the same `play`) waits for ever. 156 of Lantern's own sentences do it, the letter templates among them.

**1. SAFETY. Fraction characters are read as other numbers.** Sure.
Half (U+00BD) alone is "one two"; `1½` is "eleven two"; `2½ tablets` is "twenty one two tablets"; `¾` is "three four"; `1⅓` is "eleven three". In Lantern's own lesson: `6 level teaspoons sugar + ½ level teaspoon salt` (the rehydration drink) is read "plus **one two** level teaspoon salt"; `3 tablespoons of salt to 2¼ kg of cabbage` "to **twenty one four K G**"; `1½ tablespoons of salt to a quart` "**eleven two** tablespoons". Cause: NFKD turns the character into 1, U+2044, 2, and U+2044 is dropped.

**2. SAFETY. `1 1/2 tablets` is "one one half tablets"; `2 3/4 cups` "two three quarters cups".** Sure of the words; many listeners would guess right. No "and". `1-1/2` is the same.

**3. SAFETY. The micro sign is dropped.** Sure. `5 µg` (U+00B5 or U+03BC) is "five G", which is grams to the ear: a million times. `100 µL` "one hundred L", `0.5 µSv/h` "zero point five S V H", `5 µA` "five a". Only µF is known.

**5. SAFETY. A minus sign is lost in these places.** Sure. After an en dash used as a minus: `Freeze at –18 °C` is "freeze at eighteen degrees celsius". Straight after a sign or a colon: `≤-18 °C` "at most eighteen", `<-5`, `>-5`, `≈-5`, `Store at:-5 °C`. After a range dash: `−20–−10 °C` "minus twenty, ten". Between numbers with no spaces, U+2212: `5−3` "five three". Before a letter: `income − costs` "income costs".

**5b. SAFETY. "Not equal" is read as "equals".** Sure. `Methanol ≠ ethanol` is "methanol equals ethanol"; `5 != 3` is "five! equals three". The stroke is stripped as if it were an accent.

**6. SAFETY. A ratio is read as a clock time or as two numbers.** Sure. `1:50` is "one fifty" (as 150 is often said), `1:10` "one ten", `1:25` "one twenty five" (Lantern's own fuel-mix sentence), `1:100` "one, one hundred", `30:2` "thirty, two". Never "to".

**7. SAFETY. A space before the percent sign loses it.** Sure. `0.5 % chlorine` is "zero point five chlorine"; `50 %` "fifty".

**8. SAFETY. Ranges.** Sure. With ordinary spaces and hyphen: `every 4 - 6 hours` is "every four **minus** six hours". With the non-breaking hyphen U+2011: `5‑10 mg` "five ten milligrams". With the unit on both sides: `5 mg-10 mg` "five milligrams ten milligrams"; `2°C–8°C`; `30 °C - 40 °C` "thirty degrees celsius minus forty". `1/2-1 tablet` "one half minus one tablet".

**9. SAFETY. A dash before a number is "minus".** Sure. `Paracetamol - 500 mg` is "paracetamol minus five hundred milligrams"; `1 tablet - 4 times a day` "one tablet minus four times a day". Lantern's own food lesson: `never left out for more than 2 hours - 1 hour when it is hotter than 32 °C` is "two hours **minus one hour** when it is hotter".

**4. SAFETY. Powers from 4 up, and minus powers, join the number.** Sure. `10⁶ cells` is "one hundred six cells"; `3 × 10⁸` "three times one hundred eight"; `10⁻³` "ten three"; `10²⁴` "ten squared four"; `1e-3` "one E three" (the minus is lost); `Ca²⁺` "ca squared plus". `10^8`, `10²`, `10³` are right.

**10. SAFETY (electrical). Milli becomes mega.** Sure. `5 mW` "five megawatts", `5 mΩ` "five megohms", `5 mPa` "five megapascals": units are looked up in small letters. `5 mM` is "millimeters".

**11. SAFETY (electrical). The ohm sign U+2126 is dropped:** `4.7 kΩ` written with it is "four point seven K"; `100 Ω` "one hundred". The Greek capital U+03A9 is right after a number.

**13. SAFETY for a syrup, else W. "Per" is lost in `125 mg/5 ml`** ("one hundred twenty five milligrams five milliliters"), `500 mg/day`, `4 g/day`, `2 tablets/day`, `10 mg/kg/day`, `4 drops/L`. Sure. mg/kg, mg/L, km/h are right.

**17. SAFETY. Marks that carry the sense are dropped without a word:** `❌ Drink this` and `✅ Drink this` are both "drink this"; `↑ dose` and `↓ dose` both "dose"; the skull, `✗`, and infinity. `Lantern.voice.plain` takes emoji out first. Lantern's writing lessons mark wrong and right examples with ✗ and ✓. Sure of what is said; what should be said is a matter of choice.

**25. SAFETY. Other scripts are left out in silence.** Sure. Russian, Chinese, Arabic, Hindi sentences vanish; `Не пить 5 мг` is "five"; Arabic digits vanish (`٥ mg` is "M G"). A document wholly in one makes no sound and Writer says it is finished. `cœur` "C ur", `Øre` "re". Spanish and French are read as if English.

**18. SAFETY, rare. "Can't" with an accent for its apostrophe** (U+00B4, or U+02BC): "can T", "don T". The usual two apostrophes are right. A soft hyphen splits a word.

**22. SAFETY, rare. A missing space after a full stop:** `Take at night.2 tablets` is "take at night zero point two tablets".

**A32. SAFETY, captions. Anything between `<` and `>` is cut as a tag:** `Keep it at <5 °C or >60 °C.` is spoken "Keep it at sixty degrees Celsius". Sure.

**A33. A Chat reply's line is dropped whole** when it begins with NEED, SOURCE, QUOTE or LOOKUP in capitals or with `=`: `NEED a doctor now` is silence. By design for Lantern's own lines; rare otherwise. Sure.

**12. Teaspoon and tablespoon are spelled out:** `1 tsp` "one T S P", `1 tbsp` "one T B S P": one letter apart by ear, three times apart in dose. `5 mcg` "five M C G". Sure of the words; that they would be confused is my judgement. Lantern's rehydration card uses "tsp".

**27. `a dose of 1250 mg` is "a dose of twelve fifty milligrams"; `of 1205 mg` "twelve oh five".** After in, of, to, by, from and others a number from 1100 to 2099 is read as a year, unit or no unit. Sure.

**14. A letter after a number is a unit:** `Step 2a` "step two amps", `Step 3c` "three degrees celsius", `10W-30 oil` "ten watts thirty oil", `1990s` "one thousand nine hundred ninety seconds", `2 c flour` "two degrees celsius flour", `2 T` "two tonnes". Sure.

**H. One sound for each spelling** (`words.json`, 12 rows). "Clean the **wound**" as in wound up; "the **wind** is strong" as in wind a clock; "they **live** here" as in live wire; "you **lead** the way" as the metal; "**Close** the valve" as in near; "**Use** clean water" as the noun; "**Read** the label" as red; "burn the **refuse**" as the verb. `6 am` says the word "am"; "vitamin **A**" says "uh".
**L. Words the network gets wrong:** *litre* "LIE-tr", *litres* "LIE-trulz", *millilitres* "mil-LIL-itralz" (54 of Lantern's sentences have litre); *sepsis* loses its last s; *oxytocin*, *chloroquine*, *hypochlorite*, *chamomile*, *colonel*, *sieve*. Paracetamol, ibuprofen, amoxicillin, penicillin, chlorine, bleach, ammonia, insulin are right. Pronunciations judged by me by reading the sounds, not by listening.

**15.** `2 x 500 mg` "two by five hundred milligrams"; `2x daily` "two X daily"; `2*3` "two three" (the star is taken as markup before the rule for times).
**16.** `~5 mg` loses "about"; `x <= 5` "less than equals".
**19.** Capitals not in the table are spelled: TOXIC, FATAL (AVOID, NEVER, DANGER, POISON, STOP are right). `CO alarm` says "co", WHO "who", US "us", NaCl "nacl", H2SO4 "two so four".
**20.** Spaces between thousands: `1 000 mg` "one zero zero zero milligrams". **21.** Comma decimals: `1,5 mg` "one, five milligrams".
**23.** `No. 4` "no. four". **24.** `6'` and `6"` lose feet and inches. **26.** `555-1234` "five hundred fifty five to one thousand two hundred thirty four"; 911 as a number. **28.** Pounds, euros, cents, rupees lose their name. **29.** `12:00 am`: see H. **30.** `2026-12-23` "two thousand twenty six to twelve to twenty three". **31.** `100 ℃` and `100ºC` (U+00BA) "one hundred C / oc".

### As a machine
- Deterministic: the same samples twice in one run, in a second run, and in Chromium (sha256 begins fcf99f80d4310ebe in all).
- Time here (2 processors): the first sentence 0.6 to 1.2 s (the tables are unpacked), later ones 35 to 150 ms for 3.8 s of speech. 2,002 words in 143 sentences: 2.8 s of work for 573 s of speech, 55 MB of samples when made as one clip.
- `play` works on the page's own thread, one sentence ahead. Ordinary text: longest stall 28 ms in 8 s of reading, after the first. One sentence of 2,002 words with no full stop: the page is frozen 2.8 s, and no sound until it is done. Save WAV and captions also run on the page's thread. The worker (`helper`) is used only to listen.
- After 50 sentences the heap is as before (139.0, then 139.2 MB). Empty and blank input gives an empty clip, no error.
- With no AudioContext: no error and no sound, and no word about it. Writer went to "Finished." at once. What `play` returns then has no `stop`.

## B. The ear

**All sounds were made by programs. Nobody spoke; no recording of a person was used.** The headers say the ear learned from this engine and from CMU Flite, so those are its best cases. eSpeak (meSpeak 2.0.2) and SAM (sam-js) are voices it was not said to have learned from; they are not people either. Those three were run for the review and are not in the replay (their sounds are not kept here); the replay makes its own.

Words from a given list (`only`, `single`), the engine's 14 voices, plain, slow, fast, higher, lower, resampled, noise at 20, 10 and 5 dB:

| list | right |
|---|---|
| yes no | 252 of 252 |
| yes no stop go start help cancel | 879 of 882 |
| zero to ten | 1,364 of 1,386 (18 of the 22 at 5 dB) |
| thirteen thirty ... nineteen ninety | 1,460 of 1,764; 253 of the 304 are a teen heard as its ten (fifteen as fifty), none the other way |

One of the 329 was wrong with .8 or more (zero as two, .87). Other voices: Flite's four 109 of 116 (yes/no/stop/go and digits 60 of 60), SAM 20 of 29, eSpeak en-us 26 of 29.

Open sentences: the engine's own voice clean, 219 word errors in 720 words, 20 of 120 sentences whole; with 15 dB noise 337 in 720, 8 of 120. Flite 100 in 344 (9 of 56 whole). eSpeak en-us 45 in 86. SAM 56 in 86.

**B1. SAFETY. "Milligrams" is always heard as something else, most often "kilograms", and it is sure of it.** "Take five milligrams": "kilograms" in 10 of 14 voices, .77 to .87. "The dose is fifty milligrams": "the dose is **sixteen kilograms**" (.85); from Flite "**fifteen kilograms**" in all four voices. The open list has kilograms and does not have milligrams, micrograms, tablespoons, iodine, unconscious or diarrhea; "micrograms" is heard "mike programs". With `words: 'milligrams'` given it is heard in all 14. Sure.
**B2. SAFETY. "Not" lost.** Never in 84 of the engine's sentences or 24 of Flite's. From eSpeak in 3 of 6: "do not drink the water" is "raw treat **the water**" (water .92), "do not start the engine" "wrote start me and each"; SAM 1 of 6. The words left were unsure (.2 to .6), except the noun.
**B3. SAFETY. With a list, a word that is not on it is heard as one that is, and it is sure.** From yes/no/stop/go: "yet" is yes .99; "top" and "step" stop .87; "shop" stop .80; "**help**" **yes .77**; "**start**" **stop .76**; "note" no .71; "now" no .62. "Do not go" is "stop go". There is no "none of these".
**B4. Sounds that are not speech.** Silence, white and brown noise, mains hum, knocks, a bird's chirp, a wavering buzz: nothing, as it should be. A siren: "high you can hide", with the list "stop" .68. An engine-like buzz with the list: "no" .78. A dog-like bark with the list: "yes" .84. A plain tune: five words, and "stop" .12. (All made by arithmetic.)
**B5.** "Two" is "to" and "four" is "for" in open speech: a dose loses its number.
No "no" was heard as "go", and no "stop" as "start" with both on the list.

## C. Where it came from (laid out, not decided)

**The code.** I found no part that looks ported from Pink Trombone, eSpeak, Flite, SAM, Vosk, PocketSphinx or a Klatt program. Read by eye and from memory; no plagiarism tool was run.
- `RES_PERSON` `stream`: **mulberry32** (constant 0x6D2B79F5, shifts 15, 7, 14, `61 |`), Tommy Ettinger's generator as it goes round in JavaScript; released to the public domain. Near certain. Not said in the header.
- `RES_SOURCE` flutter `sin(12.7) + sin(7.1) + sin(4.7)`: the published formula of Klatt and Klatt 1990 (also in the klatt.c programs). The two-pole filter `A = 2e cos, B = -e*e, G = 1-A-B`, and the pole-zero pairs: Klatt 1980. `noise`: Marsaglia's xorshift 13, 17, 5. Textbook.
- `RES_SCORE` `(ms - floor) * q + floor`: Klatt's published duration rule, with other numbers.
- `RES_GLOTTIS`: Fant's 1995 Rd formulas for the Liljencrants-Fant pulse. Pink Trombone (MIT) uses the same formulas but solves them otherwise; here a table by bisection. Not ported, fairly sure.
- `RES_GLIDE`, `RES_TRACT`: locus equations and Lindblom's undershoot, formant averages: published science, written afresh. No named table is given for the numbers ("published surveys").
- `RES_COCHLEA`: an ordinary log-mel front end (pre-emphasis .97, 25 ms window, 10 ms step, 512-point FFT), not a cochlea model. `RES_PATHS`, `RES_WORDS`: Viterbi over a word tree. `RES_NET`: a small dilated residual network. Textbook.
- `RES_UNPACK`: five characters to four bytes with an alphabet of its own, then a binary range decoder with adapting odds, of the family of LZMA's (public domain). Not inflate, not a base-91 library.
- The code is compiler output (`_loop_1`, `_a !== void 0`): TypeScript turned into ES5. The source it was made from, and the program and settings that trained the nets, are not in this repository.

**The data**, unpacked with the engine's own reader.
- `RES_DATA_WORDS` (27,010 characters): 5,596 words with their sounds, a cost for each, and 3,500 pairs of words that follow each other. **5,426 (97%) are, sound for sound and stress for stress, the first entry in the CMU Pronouncing Dictionary** (cmusphinx/cmudict as fetched on 2026-12-23), 6 more a second entry, 164 differ (75 only in stress; a few are expansions: gen = general, oct = october). Against version 0.7b: 5,365 and 5. Every word is in the dictionary. So the choice of words is Lantern's and the pronunciations are the dictionary's.
- `RES_DATA_SPELL` (54,860 characters): weights only, 96,570 numbers in small whole steps, and 90 labels (groups of sounds). No words. It gives the dictionary's sounds, stress aside, for 1,948 of 3,000 dictionary words outside the table.
- `RES_DATA_EAR` (161,715 characters): weights only, 296,879 numbers, with 79 odds and two settings. No sound.

**Not public domain or CC0, in my reading:** the 5,432 dictionary entries. The licence is BSD style: it asks that its copyright line, its conditions and its disclaimer stay with any copy. The module's header and the Voice guide have the copyright line and "free for any use with this notice", not the conditions or the disclaimer, and `LICENSE` does not name it. The other view: how a word is said is a fact, and CLAUDE.md allows facts from anywhere. **Learned weights:** the spelling net (from the dictionary) and the ear (from Flite's sound, LibriSpeech and Speech Commands, both CC BY 4.0). Whether weights carry their sources' terms is not settled; both CC BY sources are named in the header and the guide, without a link to the licence. For Adam: is a BSD-noticed table allowed in a CC0/0BSD file, or is it to be rebuilt; and are CC BY-trained weights allowed.

**The rules of CLAUDE.md and the file's header.** All 27 parse as ES5; no quote in a regex; no character outside ASCII. Every one can be taken out and the page still loads, but reading "a cat" then throws for 14 of them (a reading button would fail as in finding 0; without RES_CAST `Lantern.voice.names()` throws). Sizes: code modules 1,210 to 9,726 characters, the largest RES_PATHS 9,726, RES_SCORE 9,287, RES_TEXT 9,075; RES_SOURCE is 1,564 words by white space, over the header's "about 1,500". Data: 27,773, 55,476 and 162,684 characters. `VOICE_STANDIN` replaces the browser's `speechSynthesis` for the whole page.

## Not run
No human voice; no real microphone, room or loudspeaker. Nobody listened: every judgement of what it says is from the words and sounds it chose, not the audio. Chromium only. The ear's worker was not timed. eSpeak's second voice broke in its own program after 8 sentences.
