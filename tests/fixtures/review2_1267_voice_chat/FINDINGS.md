# Second review of Talk, Back and forth, Read aloud and the lent voice (1.24.67), 2026-12-24

By a reviewer who did not write them. Modules: VOICE_CHAT, VOICE_REPLY, VOICE, RES_REPLY, RES_MIC, VOICE_STANDIN, RES_PLAY,
VOICE_NOTE. Replay: `node tests/review2_voice_chat_1267.js` (jsdom) and `python3 tests/browser/review2_voice_chat_1267.py`
(Chromium). Data: `replies.json` (222 conversations: the question, the model's raw replies, what must be heard), `heard.json`
(32 texts and the words that are right), `known.json` (the rows wrong today, each with its finding's number).

**Counts.** jsdom: 328 rows, 286 right, 42 wrong (26 of the 222 replies, 7 of the 32 texts, 9 others). Chromium: 42 rows,
32 right, 10 wrong (all of them findings below). Each file was run twice with the same result.

"Sure" means seen in Chromium or in the page in jsdom. Where the device, the ear or the sound card was a stand-in it is said.

## Findings, the most harm to a person first

1. **SAFETY. In a reply with two sums, a sentence about the first sum is read with the last sum's number.** Reply:
   `=12/10` / `One coat takes {result} litres.` / `=ANS1*2` / `Two coats take {result} litres.` / `ANSWER: {result} litres`.
   Heard: "One coat takes 2.4 litres." The right number is 1.2; the page shows 1.2 under that sum, and `{result}` unfilled in the
   sentence. `Morning: {result} mg` (20) is heard as "Morning: 10 mg". The same when the first sum stood in an earlier reply
   of the same turn. The number is one that no eye sees in that place. Cause: `fill()` in VOICE_REPLY puts `rec.value` (the
   last value) for every `{result}`. (Lantern tells the model that {result} is the last line; a model that writes it after an
   earlier sum means that sum.) Right: the value of the last `=` line above the sentence, or "a missing number". Sure.
2. **SAFETY. What stands after MAKE SURE: is not read, and it is not said that anything was left out.** `First stop the bleeding.` /
   `MAKE SURE: the water is clean.` / `Wash for 5 minutes.` / `Cover it.` Heard: "First stop the bleeding. Lantern could not
   make it: the water is clean. Warning: Nothing was made...". The page shows the two lines. Also
   `MAKE SURE: no one is inside.` / `lock the valve` / `Then open it 2 turns.` RES_REPLY knows that MAKE SURE is a warning and
   keeps it; VOICE_REPLY's `blocks()` has taken it out before. Any unknown word does it (`MAKE TEA:`). Right: take out only
   the blocks Lantern makes; read the rest. (That Chat itself takes MAKE SURE for a block is older than the voice.) Sure.
3. **SAFETY. A number in square brackets is dropped without a word, also where the reply has no sources.** `Take [2] tablets, then [1]
   more after 6 hours.` is heard "Take tablets, then more after six hours". `Give [5] mL every [4] hours.`, `Set the dial to
   [3]`, `pH in [6, 8] is safe.`, `[1, 2, 3]`. The page shows them. Cause: the last `replace` of `R.reply` (RES_REPLY). Right: take
   `[n]` out only when passages were given and n is one of them. Sure.
4. **SAFETY (what is sent, and when the microphone matters). Stop, pressed while Back and forth listens, sends what was heard so far.**
   Tick, speak, press Stop (its name for a screen reader is "Stop listening") in the middle of the sentence: the half sentence goes
   to the AI at once, and the reply is read. The label says that it sends by itself, but a person who presses Stop wants it to stop. The
   microphone does go off. Right: after Stop, put the words in the box and send nothing. Sure (Chromium, a made microphone, the
   ear's answer stood in for).
5. **SAFETY. Signs and numbers that the engine loses** (RES_NUMBERS, RES_SIGNS or RES_TEXT, not the eight; heard through Read aloud):
   `I = V/R` is "i equals v r" and `P = W/t` "p equals w t": the division is gone. `1 000 L` is "one zero zero zero liters",
   `10 000 L` "ten zero zero zero liters". `~~500 mg~~ 250 mg` is "five hundred milligrams two hundred fifty milligrams" (the
   page shows the wavy lines). `n·xⁿ⁻¹` is "n x to the power n one" (the minus is gone). Sure (as words; nothing was judged by ear).
6. **Sound that never starts is a silent wait without end.** Where the browser holds the sound card suspended (no tap yet; its
   `resume()` refused or never answered), `Lantern.voice.say` and `play` neither end nor give a reason, `speaking()` stays
   true, the button would stay at "Stop reading", and the lent voice tells `start` and nothing more. A refused `resume()` is also a
   rejection nobody catches (`R.audio` in RES_PLAY). Seen in Chromium by asking for speech before any tap. After a tap it does not happen
   there; how often a device's sound card behaves so is not known. Right: if nothing sounds within a few seconds, end it and say
   so; catch `resume()`. Sure of the behaviour.
7. **Words in a fence are called "A block of code, not read" when they are not code.** A recipe (`6 teaspoons sugar`, `1/2
   teaspoon salt`, `1 litre clean water`) in a plain or a `text` fence, `Take 2 tablets now.` in one, `5 mg` between `~~~`. It
   is said to be left out, so the ruling is kept to the letter; but the listener is told it was code, and it was the dose. Right:
   read a fence in which Lantern finds no program. Sure.
8. **"These are the AI's own reasoning, not from the passages - weigh them yourself" is not read**, nor is "the answer uses
   nothing from them". All that is heard is "The sources are on the page, not read." 5 of the 222 replies; in 2 of them (salt in water,
   the drink for diarrhoea) "Lantern still questions this answer" is read, in the other 3 nothing tells the listener. Cause:
   `added()` takes `.danger` and the first line from `la-ground`. Sure.
9. **`= about 5 mL` on a line of its own is dropped** ("Dose:" and silence). `= 5 mL`, `= 5 to 10 mL a day` and `= 2 x 5 mL` are read.
   Cause: `amount()` in RES_REPLY wants the figure first. The page shows the line. Sure; rare.
10. **Writer says nothing about sentences in another script.** A page in Chinese: Read, and nothing at all happens; the panel is empty. `Не
    пейте воду. Boil it first.`: the warning is skipped, "Boil it first" is read, the panel says "Finished." Writer's own
    filter drops them before the lent voice sees them; it is older than the voice, but on a device with no voice Writer used to say so in
    place of the panel. A text with no language mark in Latin letters (Spanish in PDF or Writer) is read with English sounds; only Writer's
    list says "speaks English only", PDF says nothing. Learn to Read, PDF, Chat, Video and Writer all show the line when a text IS refused. Sure.
11. **A device whose voices come while Lantern is reading: the voice changes in the middle.** Measured with a stand-in device,
    tapped 0.2 s after the page opened:

    | the list fills at | heard |
    |---|---|
    | 0.05 s | the device, at once |
    | 1 s, 2.9 s | silence until then, then the device reads all |
    | 3.1 s | silence to 3.0 s; sentence 1 by Lantern (from 3.5 s here, with the time to wake it), 2 to 6 by the device |
    | 10 s | silence to 3.0 s, then Lantern reads what was asked |
    | 10 s, tapped at 2.9 s and at 3.1 s | Lantern after 0.7 s and after 0.5 s |
    | never | silence to 3.0 s, then Lantern |

    So the exception is more than "one tap in the first 3 seconds": any tap before the list fills is read by Lantern, and a queue is
    split between two voices. The page says nothing during the up to 3 seconds of silence. Sure (a stand-in device).
12. **Back and forth ends itself with "the reading was stopped" when nobody stopped it.** While a reply is read, type a question and
    Send: the new reply cuts the old one off, the old one's end is taken for a stop, and the tick goes. The new reply is read. The tick
    tells the truth; the reason it gives does not. Sure.
13. **The line at the foot of the window stays** until the tile is left, also after the next sentence was read without fault; there is
    nothing to close it with. On a 360 pixel wide screen it hides a row of four letters in Learn to Read where the person stands (`U V W
    X`), and seven controls of PDF; scrolled to the end it hides nothing in the five tiles tried. It is a `role=status`, but the element is put
    in the page with its words already inside; many screen readers announce only a change in one that was there. That last is from
    general knowledge: no screen reader was run. The rest: sure.
14. **Talk tapped while the AI is thinking does nothing and says nothing.** Sure. Small.
15. **Cut out alone, two modules leave something odd.** Without VOICE_REPLY a sum is read "The answer is {result} volts" (the word
    "result"); without RES_PLAY the person is shown "This could not be read aloud: wake(...).play is not a function". Nothing throws. Sure. Small.

Also seen, not counted: a reply that is a program with no fence and no sign Lantern knows it by is read out line by line (it is
on the page as text); `{ANS1}` in a sentence whose sum was in the reply before is "a missing number" (the page shows `{ANS1}`);
`V.fix("pump", "garbage")` throws "Unknown sound" where its header says it answers with the reason.

## A fault in the tests, not in the page

jsdom loses `margin-left:auto` after `margin:6px 0`, and VOICE_REPLY knows the person's own bubble by it. In
jsdom a reply after one with no button is therefore read with what stood under the one before, and a reply that is only a
block gets no button. Chromium does neither. This replay puts the margin back, and the words of all 222 replies were then the same in jsdom and
Chromium (compared once, by hand). `tests/voice_chat_1267.js` does not put it back.

## What held

- **A.** 222 conversations (sums, MAKE blocks, a sheet and a film open, lessons, NEED, LOOKUP, READ, EXAMPLE, second turns, Chat left
  and opened again), 304 and more requests: byte for byte the same with and without VOICE_CHAT and VOICE_REPLY, and the page the same but
  for the button. By hand, on 211 of them and Chat opened again: with every voice module cut out, requests and page are byte for byte those of
  commit 4675fc5. (With the rest of the voice in, ", Voice" in the list of tiles is 7 characters more; in 26 long conversations that
  moved where the history is cut.)
- **B.** 196 of 222 replies: nothing seen and not heard, nothing heard and not seen. No number is handed to the voice that
  is nowhere on the page. Corrected sums, "Nothing was made", "did not check it", plans for a sheet and a film, warnings of the doors: all read.
- **C.** Talk sent nothing by itself. 160 taps, heard and typed words by chance (and 3 runs of 1,000 by hand, with leaving, ticking, sending
  and reading): no typed word lost, never two microphones, the button always true to the microphone. Left at 16 moments: off, nothing sent, nothing read.
  Five turns, then off, and said. AI not reachable: said. 25 openings (30 by hand): no listener more.
- **D.** 10 damaged stores, a store that refuses, 13 corrections, 11 odd texts and options, 5 broken sound cards: told or passed over.
- **E.** With voices: 16 runs by chance (60 by hand) the same as without the modules, event for event. Without: 200 in a queue in order,
  a failure in the middle, cancel at 12 moments, pause, one voice at a time both ways round.
- **F.** Each of the eight cut out, and all: no error. ES5, ASCII, no quote in a regex, under 10,000 characters (the largest: VOICE, 9,947 with its two marker lines).

## Not run

A live microphone, a loudspeaker, a device with real voices, a phone, Firefox, Safari, a screen reader, a real model.
