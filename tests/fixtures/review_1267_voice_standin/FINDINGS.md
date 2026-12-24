# Review of VOICE and VOICE_STANDIN, 2026-12-23, by a reviewer who did not write them

Replay: `node tests/review_voice_standin_1267.js` (352 rows, jsdom, about two and a half minutes) and
`python3 tests/browser/review_voice_standin_1267.py` (16 rows, Chromium, about a minute). `cases.json` holds the inputs;
`known.json` holds the rows wrong today, each with its finding's number. Both were run twice with the same result.

**Counts.** jsdom: 352 rows, 306 right, 46 wrong. Chromium: 16 rows, 11 right, 5 wrong (all five are findings below).
The engine's sound was not judged by ear. "Sure" means seen in a run; where the browser was a stand-in it is said.

## Findings, the most harm first

1. **A word in square brackets stops the reading for good, with no word to the person.** The engine takes `[...]` as a
   list of sounds and throws `Unknown sound`; VOICE_STANDIN does not catch it, so the utterance gets neither onend nor
   onerror. Input: `Dear [Name], thank you.`, `They was [sic] late.`, `Open the valve [see figure 3] slowly.`,
   `Boil it for one minute [WHO].`, `Set pin [A0] high.` 25 of Lantern's own 30 Writer letter templates have such gaps and
   none of the 25 is read to its end: the job application letter says "Sentence 1 of 17" and stays silent. In PDF the
   button stays at "Stop reading". `Lantern.voice.say`, `.clip` and `.captions` (`[door opens] Hello.`) throw as well;
   Chat's "Read aloud" uses `say`, so its button would stay at "Stop reading" (read in the code, not run).
   Right: read the words. Take brackets as sounds only when every item in them is a sound, or only when `sound()`
   asks; and in `next()` catch, tell onerror and go on to the next in the queue. Sure (jsdom and Chromium).
   `[3]`, `[ ]` and `[text](link)` are read rightly.
2. **Two voices at once, and an ear that hears the page being read.** VOICE and VOICE_STANDIN do not stop each other:
   `Lantern.voice.say` while PDF or Learn to Read speaks plays both, either way round. PDF goes on reading after its tile
   is left (it did before), so Chat's Talk then listens while the page is read: `listen()` calls only VOICE's own `stop`.
   Right: one voice at a time, and quiet before listening. Sure (jsdom; the microphone not tried).
3. **A device with voices gets Lantern's robot voice for the first tap.** Where getVoices() is empty at first and fills
   later (Chrome does this), an utterance spoken before the list arrives is read by Warden; without the modules the
   device read it. The first letter tapped in Learn to Read, or a whole PDF page. The second is right.
   Right: if speechSynthesis exists, wait for voiceschanged a short while before standing in. Sure of the behaviour with a
   stand-in device in jsdom and Chromium; not seen on a real computer with voices.
4. **"Read to me with" is not obeyed.** The guide says Writer, PDF and Learn to Read use the voice chosen there. With
   `voice.id` = Bright, Learn to Read still speaks as Warden (no voices) or as the device (voices), and Writer opens on
   Warden. PDF asks in the same way as Learn to Read, so it does too (not run). Right: `Lantern.voice.chosen()` when an
   utterance names no voice, or change the guide. Sure.
5. **Text that is not English.** Spanish is read with English sounds, even when the utterance says `es-ES` and Lantern is
   set to Spanish, and nothing on the panel says the voice knows only English. Chinese, Hindi, Russian and Arabic make no
   sound and are reported as read (onstart, onend). In Writer such a page is silent anyway: its own filter, there before,
   drops sentences with no a-z or digit. Right: onerror (`language-unavailable`), and one line on the panel. Sure.
6. **A browser with no sound (no AudioContext) and no voice is promised speech.** Learn to Read says "Tap any letter to
   hear it" and nothing is heard; Writer runs to "Finished."; without the modules both said plainly that there is no voice.
   `Lantern.voice.say` twice throws `n.stop is not a function` (RES_PLAY returns before it has a `stop`). Right: no
   stand-in where there is no AudioContext. Rare. Sure.
7. **cancel tells nobody, and a failure is told as success.** Browsers fire onerror (Chrome) or onend (Firefox) on the
   utterance being read when it is cancelled; the stand-in fires nothing, also on a device with voices. The device's
   onerror arrives as onend. What a person meets: PDF reading, a letter tapped in Learn to Read, back to PDF: "Read
   aloud" does nothing at the first press (Chromium). In Chrome with voices it was so before, as PDF hears only onend; for
   Firefox it is new (stand-in). Right: onerror `interrupted` on cancel, and pass on the device's error. Sure.
8. **Older Safari: voices that come late never reach Writer's list.** The stand-in always has addEventListener, so
   Writer uses it, but where the browser's own speechSynthesis has none it passes nothing on, and its `onvoiceschanged` is
   never called on any browser. Writer keeps Lantern's voices only, and its list no longer matches getVoices(). Right: keep
   listeners itself and hang one `onvoiceschanged` on the browser's. Sure with a stand-in; no Safari here.
9. **A correction taken away goes on being used** until Lantern is opened again, while the tile shows it gone
   (`fix("valve", "B AO1 L")`, then `fix("valve", "")`). And one typed with a curly apostrophe (`Don’t`, as phones
   type it) is kept as `dont` and never used. Sure.
10. **A device with voices but no English one** (only Spanish and French), Lantern in English: Writer now opens on Lantern
    Warden; before, on the first device voice. Better for an English page, worse for a Spanish one, and not "exactly as
    before". Adam's to choose. Sure.
11. **Learn to Read's sounds.** "Say it slowly" asks 0.45 and gets 0.55, the engine's floor. The letter A is read "uh.
    apple", where the other 25 are read by their names (B "bee", E "ee"). Sure of what the engine is told to say.
12. **Backup shows bare keys**: `voice.id`, `voice.words`, `voice.ear` have no name in RESTORE_GROUPS, so a person
    restoring sees "voice.words: replaces what is here". They are saved and restored. An ear is about 160,000
    characters of the browser's space. Right: `Lantern.backupGroups.words("voice.id=...")`. Sure.
13. **A numbered voice cannot be the chosen one**: `choose(412)` is stored, then `chosen()` throws `c.indexOf is not a
    function`, and so do `say` and the Voice tile at every opening after. No button offers it today. Sure.
14. **plain() drops a line that begins NEED, QUOTE, SOURCE or LOOKUP in capitals, whatever follows**: "NEED TO KNOW: turn
    off the power first." is not read out. Right: ask for the colon after the word. Sure; how often a model writes it is not known.
15. **One RES_ module cut alone** (15 of them): the page loads, but the buttons are still offered, a tap is silent and an
    error is thrown. VOICE cut, VOICE_STANDIN cut, or every RES_ cut: right. The catch of finding 1 mends this too.
16. **VOICE_STANDIN's Depends** names VOICE only; it calls `Lantern.resonance.wake().play` itself. Sure.

## Seen, and not counted wrong

- A PDF parts list with no full stop (2,478 characters) is one sentence to the engine, made in one go: the page stood
  still 0.66 to 0.74 s here. Ten times that is likely on a slow tablet (an estimate). An ordinary sentence: under 0.25 s.
- An utterance here has no addEventListener (a browser's has); nothing in Lantern uses it.
- The first of a queue starts a moment later than before (setTimeout 0). Whether iPhone still counts it as part of the
  tap was not tried.

## What was right

With voices, side by side with the page without the modules: 19 of 20 Writer runs (five devices, four languages: voice,
lang, rate, pitch, volume, text, order), Learn to Read on all five, Quick, Pause and Resume, Stop, late voices with
addEventListener, a listener taken away, instanceof, a queue of 12, cancel then speak; the engine stays asleep. With none:
32 of 39 kinds of text, 5 of 5 with nothing to say, a queue of 40 in order, cancel, pause and resume, 25 of 26 letters
and all 26 of their words, all 66 family words, all 36 sight words, all 8 sentences. The page opens with no error with
VOICE, VOICE_STANDIN, both, or every RES_ cut, with webkitAudioContext only, and with no sound. A refused store and a
damaged one are borne. The other code rules hold. Every user of speechSynthesis in the source: WRITER_SPEAK, PDF_VIEW,
LITERACY_DATA, VOICE; no other.

## Not run

Firefox, Safari, Android, an iPhone; a device with real voices; a real microphone; anything by ear.
