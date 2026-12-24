# Voice: a tile, and speech for the rest of Lantern

Built 2026-12-23 in Adam's Resonance chat, at his direction, on `lantern-1.24.66` (4969ea1). It is on the branch
`voice-1.24.66`, already in `src/lantern.inner.html` and in the built files. The version number was left for you.

    git merge origin/voice-1.24.66

Then bump the version, build, run the gates, and publish as the next version. If the built files conflict, take either
side and build again.

## What it adds: 33 modules, none of yours changed

- `RES_*`: the engine. It speaks and hears in arithmetic, with no server. Nothing runs until it is wanted.
- `VOICE`: the one place to ask for speech: `Lantern.voice.say(text)`, `.listen()`, `.clip(text)`, `.captions(srt)`.
- `VOICE_STANDIN`: where a browser has no reading voice, answers for `speechSynthesis`. Read aloud in Writer and PDF, and
  the buttons in Learn to Read, then work. A device that has voices keeps them.
- `VOICE_CHAT`: Talk, Back and forth, and Read aloud in Chat (hooks `chatTools` and `chatReplyViews`).
- `VOICE_TILE`: the Voice tile: speech to WAV, subtitles to a voice track, a cast for a game, corrections, the ear.
- `VOICE_VIDEO`: "Speak the captions" in the Video tile's Captions panel.
- `GUIDE_VOICE`: its help page and a selftest.
- `tests/browser/voice_e2e.py`: 19 checks in Chromium, with a sound file as the microphone.

## What was run on it, and what was not

- Pass: `structure.py`, `pc_compat.js`, `regex_quotes.js`, `voice_e2e.py`, `ai_isolation.js`.
- **The whole `npm test` was not finished.** About 260 of the 366 suites passed before it was stopped (the machine was
  slow). Run all of it.
- These keep a record of the tiles and need recording again, because the list now ends in Voice: `split_assist_chat`,
  `review_12456.js`, `review_energy_1261.js` and `foreman_probe.js`. With `VOICE_TILE` and `GUIDE_VOICE` taken out the first
  three pass as before. In `review_energy_1261` only the scores of a search move: all 100 questions keep the same first ten
  answers and give the AI the same passages.
- These failed on untouched 1.24.66 as well, on that machine: `engine_unload.js`, `energy_bill_card.js`,
  `supply_days_grammar.js`, `dozen_grammar.js` (the last three want older branches fetched), and the station, lift station,
  float and givens reviews in Python.
- Not tried by anyone: a live microphone, Windows, a phone.
- No reviewer who did not write it has looked at it.

## What to know before building on it

- Open speech from a stranger is heard badly: about one word in five right. One word from a list of 30: 84%. So give it
  the words you expect: `Lantern.voice.listen({ words: "yes no stop", only: true })`.
- Heard words go in Chat's box for the person to check, one button a word. The AI is not asked to guess at a misheard
  word: L6 and L7 in `agent/LAB.md` show a small model takes whatever way out a message offers.
- An ear taught later on Adam's PC loads in the Voice tile and is kept in `Lantern.store` as `voice.ear`.
- A page opened over http from another computer is refused the microphone by the browser. It can still speak.
- From here on the modules in `src/lantern.inner.html` are the ones to edit. `RES_SOURCE` and the packed data are over the
  size gate.

## Only Adam can say

How the voices sound, and whether Talk is good enough to leave on for everyone before the ear has been taught further.

## Credits that stay with it

Pronunciations from the CMU Pronouncing Dictionary, Copyright (C) 1993-2015 Carnegie Mellon University. The ear learned from
generated speech, CMU Flite, a part of LibriSpeech (CC BY 4.0, Vassil Panayotov and others) and Google Speech Commands
(CC BY 4.0, Google). They are named in the help page and in the data modules.
