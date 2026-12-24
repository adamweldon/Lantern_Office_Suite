# First review of VOICE_CHAT, VOICE_TILE, VOICE_VIDEO, GUIDE_VOICE (1.24.67)

By a reviewer who did not write them. 239 inputs are replayed: 171 in `tests/review_voice_tiles_1267.js` (125 right, 46
wrong) and 68 in `tests/browser/review_voice_tiles_1267.py` (36 right, 32 wrong). The 78 wrong rows are the 25 findings
below, most harmful first; the number stands beside each KNOWN row. Each file was run twice with the same result.
Tried by hand and not replayed: 220 spoken sentences, 380 spoken phrases and 11 whole replies through Chat.
Several causes are in VOICE or the RES_ engine; they are here because a person meets them in these four modules.
Sure = seen happen in Chromium or node. "Ear stood in for" = the microphone was real to the page, the ear's answer was given.

1. **Read aloud says "the answer is result milliamps".** Reply `=12/470*1000` / `ANSWER: {result} mA`: the page shows
   25.532 mA; what is read is "The answer is result mA". This is how Lantern asks a model to answer every sum. `rec.final`
   is the model's raw text. Correct: read the filled answer. Sure.
2. **A word in square brackets stops the speech.** `Boil it [see the note below] for one minute.` throws "Unknown sound
   SEE" and nothing is read: the button stays at "Stop reading", Back and forth ends silently, and nothing after the
   bracket in a longer text is ever said. One caption `[door slams]` (usual in subtitles) loses the whole voice track; in
   Video the status stays "speaking 2 captions..." for good; "Save every line" with `MAYA: [sighs] Fine.` says nothing.
   Correct: brackets are sounds only when every part is a sound; else read or leave out the words. Sure.
3. **Leaving Chat while it listens: the microphone stays on, and what it hears is still sent.** Back and forth ticked, go
   Home: the track is live, the sentence is sent to the AI from the closed tile and the reply is read out there (ear stood
   in for). Talk, leave, return, Talk: two microphones open. "Listen" in the Voice tile, then leave: still on (to 20 s).
   `hashchange` stops speech only; nothing calls `cancel`. Sure.
4. **What follows a program is not read, and part of the program is.** "Use this:" / a python block with an empty line /
   "Never run it on a live pump.": read as "Use this. x equals five". The warning is lost. The text is cut into
   sentences before the code fence is looked for. Sure.
5. **A caption with < and > loses the words between them.** `Stop if it is < 3 volts or > 5 volts.` is spoken "Stop if it
   is five volts"; in Video `Keep it < 5 volts and > 3 volts.` is "Keep it three volts". Nothing is said about it.
   VIDEO_CAPTIONS takes off only real tags; `R.captions` takes off anything between < and >. Sure.
6. **Back and forth sends what was heard before the person has agreed to it.** Every word 60% sure is enough. Voice 7
   said "hospital", the ear heard "possible" (66%): it would be sent. A voice left on in the room asked the AI
   question after question with nobody touching anything (ear stood in for); there is no limit of turns. Neither the
   tick's label nor the help page says that it sends by itself; only a comment in the source does. Rare with this
   ear: 0 of 220 sentences and 1 of 380 phrases were misheard and sent. Sure of the behaviour; how often with real
   people is not known.
7. **Back and forth almost never goes by itself.** Of 220 sentences in Lantern's own voice (the easiest there is), 60
   were heard right and none was sure enough, so each turn waits for a tap on Send. Short phrases near the
   conversation's words went 100 times in 380. Safe, but not what the label promises. Sure for Lantern's voice.
8. **Speech longer than 20 seconds is cut and nobody is told.** 31 s: the end (often the question) is missing, and the
   note is the usual "Some of that was not clear". Waiting time counts in the 20. Sure.
9. **Speak the captions twice: both voices sound together.** A second track is added, the first is neither replaced nor
   muted, and it is not said. After mending one caption this is what everybody will do. Sure.
10. **Play the scene cannot always be stopped.** Pressed twice, two scenes sound; Stop stops the last only, and the first
    plays to its end. Leaving the tile stops neither. It plays past Lantern.voice, so `stop()` does not know it. Sure.
11. **An ear file cut off half way is taken in and kept.** Half, or nine tenths, of the ear that came: "In use: t-test";
    then "stop" is heard as "go" or "it", also after the next opening. A copy broken off a full stick does this. A check
    sum, or hearing one known clip, would tell. A damaged file (five letters of data) is refused, after 6.6 s in which
    the page is frozen. Sure.
12. **Typed words are lost.** Text in the box is replaced by Talk without a word; and after typing a mend ("boil the
    water for how long"), a tap on any heard word puts the old sentence back. The note tells the person to do both.
    A row of words from an earlier question does the same to the next one. Sure (the last by reading).
13. **Subtitles that are not perfect.** Out of order: `Second` at 10 s then `First` at 1 s puts First at 10.6 s and advises
    "shorten it". No empty line between cues: the number and the times are read out. An empty line after the time, or
    `->`: the cue is dropped and "Saved 1.5 seconds" is all that is said. An end before its start is spoken at the
    slowest speed. `&lt;` in a .vtt is "and lt"; `{\an8}` is "an eight". 99:59:05: "Invalid typed array length".
    `Lantern.video.cap.parse` already sorts, and reads the references. Sure.
14. **Read aloud is not what the page shows.** A block with no END, and a block with an END inside it, are read as raw
    lines ("circle one hundred..."). "Nothing was made" is shown and not read, so "The motor runs" is heard of a picture
    that does not exist. "Lantern did not check it. Check it before you rely on it" is not read either. `F = m*a` is
    "F equals m a". Sure.
15. **Video says what did not happen.** Captions with no words (a music sign): "The captions are spoken on A4", an empty
    clip. A caption with an empty line in it is spoken to that line only. The module's header says a caption that starts
    with a name can have its own voice; no cast is passed and "MAYA" is read out. Sure.
16. **Who speaks.** `At 10:30 we leave the camp.` is a person called "At 10" saying "thirty we leave the camp". A name with
    an accent (Jose with one) or `MAYA (whispering):` is read as words by the narrator. `constructor:` gets no voice of
    its own. Through Lantern.voice.script, CRLF lines lose their names (the tile's own box is not affected). Sure.
17. **A correction taken out stays until Lantern is closed.** "water" = W, then emptied and kept: still "W". Nothing says
    how a correction is taken out. Sure.
18. **A correction kept under another word.** cafe with an accent is kept as "caf", 3M as "m" (the letter, everywhere),
    New York as "newyork" (never used), `a.*(` as "a". A word with no Latin letters is refused without a word. Sure.
19. **The tick and the ear disagree.** Unticking leaves the microphone on. Ticking while Talk listens stops the listening
    and unticks itself with "Nothing was heard. Check the microphone". After a cough it stays ticked and nothing listens;
    so it does (by reading) when the server cannot be reached or a reply has nothing to read. Sure.
20. **Names for a screen reader.** While it listens the button shows Stop but is still named "Talk to the AI...". The
    script box is named "MAYA: Did you hear that?..." . Two buttons are called Stop. Sure.
21. **Long or empty text.** 50,000 characters and Save WAV: right file (45 min, 131 MB), after about 7 s of a frozen page
    with nothing said first (node; a phone will take longer). Play with nothing typed, or only dots, says nothing. Sure.
22. **No microphone** is said as "Requested device not found". Sure.
23. **Search** finds the tile by "voice" and "speech" only: not "text to speech", "subtitles", "microphone", "read aloud".
24. **Small.** The narrator adds an empty picture track (V4) and three steps in History; the header says two. The selftest
    is real (a wrong ear fails it) but tests the engine, none of the four modules; and a person's own correction to
    "warm" makes it fail, which by the Forge's rule stops every activation. `likely()` drops the word "constructor" (a plain
    object used as a table). VOICE_TILE calls Lantern.resonance itself and does not name it in Depends. The Captions panel
    still says "Lantern has no speech model".
25. **The help page's own example is not true:** "1/2 h" is read "one half h", not "one half hour". Sure.

## Tried and right

- Talk never sent anything by itself. No cough, hiss, clap, hum, whistle, knock, bark or silence would have been sent.
- 15 WAV files strictly parsed: sizes, rate, length and format agree; empty and dots-only text give no sound and it is said.
- Refused microphone, and Lantern opened over http from another computer: said, and true, in both tiles.
- No file-supplied or heard text reaches innerHTML (each use of it is an empty string); a script with `<img onerror>` made
  no element. Hostile JSON, a heading only and other files are refused as ear files. A full store is said by the bar.
- Video: no captions is said; locked tracks are left alone; Undo takes everything out; a caption at one hour works (346 MB).
- Each of the four cut out, all four, and VOICE cut out: no error, every selftest passes, Chat, Captions and the tile list
  as without them. "As 1.24.66" was judged by cutting the modules out, not against a 1.24.66 build.
- VOICE_CHAT changes nothing sent to the model (16 questions by hand, 4 in the replay, byte for byte). The tile adds
  ", Voice" to the list of tiles in every prompt, one to a count, and one catalog line when a person asks what Lantern has.
- ES5, no quote in a regex, no character above 127, markers: right in all four.
- 360 pixels wide: five white cards one under another, controls wrap, nothing past the edge, buttons about 40 pixels high;
  only the hint in "only these words" is cut off. In Chat the tick stands above Talk, the box and Send. The Tab key
  reaches every control.

## Not run

No live microphone, no loudspeaker, no real person's speech (all "speech" was Lantern's own voice, so real hearing will be
worse), no echo of the reply into the microphone, no model, no device that has voices of its own (that path of
Lantern.voice.say was read, not run), no screen reader, no Firefox, Safari or phone.
