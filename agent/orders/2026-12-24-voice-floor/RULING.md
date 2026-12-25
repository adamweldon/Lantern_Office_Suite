# The Voice, round three: the floor (the lead's ruling, 2026-12-24, with nobody to ask)

Three reviews each found new ways to write a dose that Lantern's own voice read as another dose, and lines of a
Chat reply dropped in silence. Two rounds of mends each added some. So this round mends nothing: it cuts.
Which way figures are to be SPOKEN (literal, a closed list, or as it is) is still Adam's (`agent/QUESTIONS.md`, 0s).
Until he says, Lantern's own voice speaks no figure at all. Whatever he chooses later only widens this.

## F. Lantern's own voice (the reading voice lent where the device has none, and the Voice tile's saved speech)

1. A sentence that holds a figure is NOT spoken by Lantern's own voice. In its place, once for each run of such
   sentences, it says a fixed sentence: "A line with figures: read it on the screen." (the words are the
   sub-lead's to settle, once, in one place).
2. A figure is: any digit of any script (Unicode Nd), a fraction character, a superscript or subscript digit, a
   Roman-numeral character of the Number Forms block, a circled or parenthesised number character. Number WORDS
   ("two tablets", "half a cup") are words and are read as written.
3. The unit is never smaller than a sentence, and where it is not sure where a sentence ends, the larger unit
   (the line; the paragraph) is left unspoken. No part of a sentence with a figure is spoken: not its words before
   the figure, not its words after.
4. Everything the earlier rounds built to SAY a figure (ranges, ratios, times, units after a figure, decimals,
   fractions) is then never reached. It may stay in the page unreached or be taken out, whichever is surer; no
   new rule that reads a figure is written.
5. The device's own voices (speechSynthesis) are handed the text as 1.24.66 handed it. Nothing here changes them.
6. Where the unspoken count is shown or told already (WRITER_SPEAK's count, the note at the foot), it stays true.

## C. Chat's Read aloud

1. Read aloud says what the PAGE SHOWS of the reply, taken from what is displayed, line by line, in order. It
   does not parse the model's reply a second time, fills in no `{result}`, joins no sum to a sentence, and never
   says a number that does not stand in that place on the page.
2. No line is dropped in silence. A line it does not say (a protocol line, a block) is told at its place in a
   fixed sentence ("Some lines here are for Lantern: see the screen." or the like), and a reply of which nothing
   can be said still gets its button and says so.
3. Each line goes to the same voice as everything else: so with Lantern's own voice, F applies to it.
4. Back and forth stays off by default and is not widened.

## M. The microphone (review 3 of Chat, findings 6 and 7, and any other marked SAFETY that is not about reading)

Each is mended as the review says is right, or the thing that cannot be made sure is switched off and says so.

## What a reviewer will be asked

Not "does it read this dose rightly" but: (a) is any figure ever handed to Lantern's own voice; (b) is any part
of a sentence with a figure spoken; (c) does Read aloud say anything that is not on the page at that place, or
pass over a line without saying so; (d) is prose with no figure read as before (the 12,857 texts).
