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

# The second ruling of the round (2026-12-25, after the fourth reviews)

The fourth review of the reading (`tests/fixtures/review4_1267_voice_floor_reading/FINDINGS.md`) found no figure
read as a number in 20,000 strings, but 49 rows where words of a sentence with a figure were spoken (a line with
no full stop, "Pot." taken for a sentence end, a list checked text by text) and 41 where what WAS spoken misled
with the figure's sentence gone ("What NOT to do in the first 10 minutes" held back, then "Give water. Pull out
the knife." read). Cutting by the sentence cannot be made sure: where a sentence ends is itself a guess, and a
sentence with no figure can depend on one that has. So the unit is made as large as it can be.

## F2. All or nothing

1. Lantern's own voice reads a text only when the WHOLE of what it was handed holds no figure. The whole is: the
   text of one call (speak, play with a string, script); every text of a list given to play; every cue of a
   subtitle track; the whole document or page a tile reads piece by piece (what WRITER_SPEAK gives as
   `u.near.list`, and the like for PDF and Learn to Read); the whole of a Chat reply as Read aloud hands it over;
   every line of a cast or of "Save every line".
2. If it holds a figure anywhere, NOTHING of it is spoken. It says once: "This text has figures: read it on the
   screen." and what a person is told on the page says the same, with no count of parts.
3. The same holds for a letter the voice cannot say (a letter of a script it has no sounds for, such as a CJK
   numeral or word, Cyrillic, Arabic): the whole is not spoken, and the page says so ("This text has letters
   Lantern's voice cannot say: read it on the screen."). Signs and emoji that are only left out stay as today.
4. No sentence is cut, no paragraph is cut, no name is weighed: the code that did those for the floor comes OUT.
   A figure is what the first ruling lists, tested over the whole text, at the first gate and again at the last
   (the one call of R.synthesize refuses any text with a figure, whatever came before).
5. The device's own voices are handed what 1.24.66 handed them. Unchanged.

## C2. Chat's Read aloud: four cuts and a button

1. The CODE test comes out: a program is read as the page shows it (a dose table in a plain fence was told "A
   program is here").
2. "A number is missing" only where the page itself shows an unfilled mark: braces that hold nothing but the
   word result or ans (digits may follow). No test on "?" unless the "?" stands exactly where the page put it
   for a mark and that can be known from the page; if it cannot be known, the line is read as it stands.
3. A MAKE block is "Lantern's working" only when the page shows the thing was made; else its lines are read.
4. A reply whose request to Lantern failed (a warning shown, then the server fails) still has its button.

## M2. Words

While the microphone may already be on, the page does not say or imply that it is off: the waiting line says
only that Lantern is waiting for sound, and Stop then does not say "was not on yet". Writer: "Finished." is
never said alone after a sentence the device interrupted or could not say; such a sentence is counted.

# The third ruling of the round (2026-12-25, after the fifth reviews)

The fifth reviews: no figure was ever spoken (300,000 mixed strings; 1,089 of 1,102 blind rows right, the rest
SILENT); Read aloud's text: YES for a dose reply (no UNSEEN, ORDER or NOBUTTON in 377 replies and 1,550 random).
Still NOT YET at the seams where the WHOLE is put together, and for the microphone in one case. Each is cut:

1. Subtitles. The whole of a track is its RAW text, less only: the WEBVTT header line, a line that is wholly a
   strict time line (two times and the arrow, nothing else on it but VTT's own settings words with no figure of
   their own counted as text... if anything else stands on the line, the line is text), and a line that is wholly
   one whole number standing directly above a strict time line. Every other line is text, whatever the parser
   makes of it. A track with a time it cannot read is refused whole by Lantern's own voice. Video's line says
   what was done: when only the fixed sentence was said, it says so, never "The captions are spoken".
2. Writer. What it gives as the whole (`u.near.list`) holds every paragraph of what is to be read, also one with
   no letter in it. With Lantern's own voice refusing, the panel says the fixed sentence and never "Finished."
   alone; for letters the fixed sentence too, with no count of parts. "Finished." alone never after a read that
   left out a line, began mid-page without saying so, or was a second press that read only the end.
3. Letters. Where it is not sure that a character is a sign that may be left out, it is a letter the voice
   cannot say, and the whole is refused (half-width katakana, mathematical letters). A currency sign is a sign.
   `play` given a number treats it as its text.
4. The microphone is let go when a question is sent, by whatever way the answer then comes (also when Lantern
   answers by rule without the model).
5. Read aloud: no line is passed over as a drawn rule: a line of signs only is handed over as it stands. A MAKE
   block is Lantern's working only when the displayed line itself begins with MAKE (not a quoted one).

# The fourth ruling of the round (2026-12-25, after the sixth reviews)

The sixth reviews: the microphone may ship (every send and every leave inside Lantern lets it go; 1,000 random
orders clean) and Read aloud of a dose reply may ship (nothing unseen said, nothing passed over in silence, in
1,968 replies). The reading by Lantern's own voice: no figure spoken, and the Voice tile, Writer, Learn to Read,
`voice.say` and saved WAVs half-said no dose; NOT YET for two ways in whose text is made by another tile before
the voice is asked: a PDF's text can lack a figure the page shows, and Video's subtitle import drops words.
What cannot be made sure tonight is switched off and says so:

1. PDF. Where the voice that would read is Lantern's own (lent because the device has none), PDF's Read aloud
   reads nothing and says: "Lantern's own voice does not read PDF pages: a PDF's text can lack what the page
   shows. Read it on the screen." With a device's own voices PDF reads as before.
2. Video's Speak the captions takes its whole from the track's raw text as it was imported, through R.captions;
   if the Video tile does not keep that text, Speak the captions is switched off and says why.
3. The small cuts of review 6 of the whole, each as its reviewer tried it: A (an accent with no letter before
   it), C (text above the first time of a track belongs to the whole), S (a sign that stands for a number or a
   measure, such as the per-mille sign, a clock face or an age mark, is a figure), L (a list handed where a text
   is expected is one whole, also nested).
4. The microphone is let go when the page is hidden (review 6 of Chat, HOT).
5. Read aloud: "A number is missing" for a shown answer only when a "?" stands in it (review 6, FALSE). Talk
   does not put the cursor in the box when the words arrive (review 6, SENT: an Enter meant for Stop sent them).
