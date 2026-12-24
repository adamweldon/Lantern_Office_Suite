# Third review of Chat's voice, sound that never starts, the line at the foot and Writer's Read aloud (1.24.67)

By a reviewer who did not write them. Inputs: `replies.json` (241 replies), `documents.json` (12 documents for Writer),
`writer_4675fc5.json` (what the page of commit 4675fc5 told the device for them), `words30.json` (words handed over for the
30 replies that Chromium runs too). `known.json` and `known_browser.json` name the rows that are wrong today, by finding.
Nothing was heard by ear: "read" means handed to the voice. In order of harm. SAFETY: a person could be misled about a
number, a dose, a warning or the microphone.

1. **SAFETY. A line that begins with "=" and is no sum is dropped in silence.** Chat shows the line, tries it as a sum, prints
   "error"; the voice says nothing. `The spoon holds this much:` / `=5 mL` / `Level it off.` is read without the 5 mL. The same
   for `= 12 x 15 = 180 mg`, `= 2 tablets (500 mg + 500 mg)`, `= half a tablet, crushed in milk`, `= 1 tablet = 500 mg`,
   `= Give 5 mL after each meal.`, `= half a teaspoon of salt` (the line after it, `= 6 teaspoons of sugar`, is read), and for
   words on the sum's own line: `=200/40 mL, given slowly by mouth.` 8 replies (w5 w11 o14 x2 x3 x4 x5 x6).
   Right: a line whose sum gave an error is read, or said to be left out. The page knows which: `-> error`. Certain.
2. **SAFETY. A wrong number is read where two marks follow two sums.** `=18*10` / `=ANS/20` / `The dose is {result} mg.` /
   `The amount is {result} mL.` is read "The dose is 9 mg. The amount is 9 mL." The dose is 180 mg; beside those words the page
   shows `{result}` and no number. Also "180 W and 180 Wh" for 60 W and 180 Wh. 2 replies (x14 x15). Right: with more than one
   sum since the last mark and more than one mark after them, "a missing number". Certain that it happens; how often a model
   writes it is not known.
3. **SAFETY. Sentences of an earlier reply to the same question are dropped in silence.** `Do not make the child vomit.` /
   `LOOKUP: poisoning`, then `ANSWER: Not in my library.`: the page shows both, only the second is read. The same before a
   LESSON line, before a NEED that Lantern answers, and in a reply sent back (a warning written only in the first one). 6
   replies (l2 l6 x21 x22 x23 x33). Right: read the sentences of a reply that ended in a request to Lantern; of one that was sent
   back, say that an earlier reply is on the page. Certain; for replies sent back (x21, x33) leaving out the words may be meant,
   leaving out that they are there is not.
4. **SAFETY. A line between a block's END and a second END is dropped.** `MAKE TABLE: Syrup ... END` / `Never more than 4 doses a
   day` / `END`; also `**Not for babies**`. 2 replies (x27 x28). The page shows the line and it is not in the table. A sentence of
   four words or more with a full stop is kept. Right: only a line that could belong to the block is taken for it. Certain.
5. **A NEED, SOURCE or QUOTE line in bold, or "NEED :", is dropped in silence.** `**NEED**: the child's weight in kg` alone gives
   no Read aloud button, and Back and forth goes off with a reason that is not true: "there was nothing to read aloud in the
   reply". `**SOURCE:** the label, which says keep away from flame.` with no passages: not read, not said. 5 replies (n2 n5 x24
   x39 x40) and one row of Back and forth. Certain.
6. **SAFETY (microphone). Talk says "Listening... speak, then pause." while the browser is still asking whether it may.** The
   microphone is off; what is said then is lost. Stop pressed in that time does nothing that can be seen: the button stays on
   Stop until the browser is answered. A microphone allowed later is let go at once, which is right. Certain (jsdom).
7. **SAFETY (microphone). Where the sound card does not run, the microphone stays on for as long as nobody presses Stop.** The 8
   seconds for a first word are counted in sound received, and none comes. Seen in Chromium with a suspended sound card: on
   after 11 seconds, "Listening..." shown. Stop, unticking and leaving do let it go. Right: the watch that RES_PLAY has. Certain.
8. **A typed question sent while Talk listens empties the line that says "Listening...".** The microphone stays on (up to 20
   seconds of speech) with only the button's word Stop to say so. Certain.
9. **A voice of the device that never begins is waited for without end.** `Lantern.voice.say` through the device's own voice
   (R.lent) has no watch: nothing after 10 seconds, no reason; in Chat the button stays on "Stop reading". Certain with a stand-in;
   whether a given browser does this (a voice of the network, with no network) was not tried.
10. **A number that no sentence says is not read when another figure is there.** `=3*7` / `Take 3 each day with food.` / `ANSWER:
    That is the whole course.`: 21 stands on the page and is not said (x1). "Lantern worked out ..." comes only where the reply
    has no figure at all. Certain.
11. **A mark with more in its braces is read as it stands: "Give result mL by mouth".** `{result mL}`, `{result_1}`,
    `{ANS1 mL}`, `{ROUND(result,1)}`. The page shows the braces too. 5 replies (s7 s21 s24 x8 x9). Certain.
12. **A dose in a fence with a label is called "A block of code, not read."** A fence labelled `dose` or `recipe` (x45; f5 the
    same). It is said to be left out, by the wrong name, so a listener has no reason to look. Certain.
13. **Writer on a device with voices is not wholly as before.** A sentence in another script (Russian, Hindi) used to be passed
    over; now it is given to the voice chosen, an English or Spanish one, and counted in "Sentence 1 of 3". 2 of 12 documents.
    Likely meant (WRITER_SPEAK's LETTER), and better than silence, but it is a difference, and nothing says that an English voice
    may not read it. Lantern's voices also stand at the end of the list, after the device's. Certain.
14. **Stars left over are read "star star".** `**ANSWER: Give {result} mL.**` and `**NEED: ...**` (s13 n3); the answer
    is also read twice in s13. Certain.
15. **Writer's panel says "Finished." when the sound never started.** Every sentence was given up; only the line at the foot says why,
    for 12 seconds. Certain (stand-in).
16. **The line at the foot can lie over Lantern's own warning.** Chat, 360 pixels, a short reply: 33 pixels of "From the AI's own
    knowledge ... Check it before you rely on it." are covered for up to 12 seconds or until a tap. No control is covered. Certain.

Not counted: `Press button [1].` with a passage 1 on the page loses its [1] (b5); a mark and a figure cannot be told apart there.
A program with no fence round it is read out whole (f7 f14 x50): nothing is lost.

## What held

- 209 of 241 replies: every sentence with its own number, every visible line read or said to be left out.
- No number was read that does not stand somewhere on the page: 241 of 241 in jsdom, 30 of 30 in Chromium. The words
  handed over were the same in both.
- What is sent: byte for byte the same as without the four modules, all 241 replies in jsdom, 30 in Chromium; the page too.
- Talk never sent by itself; no typed word was lost; never two microphones (9 and 24 fast taps; 20 times in and out: no
  listener added, no microphone left on). Unticking and leaving let the microphone go at once. Stop sent nothing at any moment
  tried. Five turns, then off, and said. A late reply was not read.
- Sound that never starts (three kinds of dead sound card, and Chromium's own suspended): say, play and the lent voice give up
  after about 5 seconds, then 1, with the reason. No rejection went uncaught. One run, one voice.
- Writer: 10 of 12 documents event for event, with the panel's words, Pause, Resume, Restart, Stop, the voice and the rate.
- The line at the foot: six tiles, two widths, four places each: over no control; gone at a tap, on leaving, after 12 seconds.
- Each of the nine modules cut out alone: no error, no wrong number. The code rules held for all nine.
