# Voice: the sheet

**Not yet weighed against a product.** Written 2026-12-25 from the code of `src/lantern.inner.html` (1.24.67), its help page and its reviews; brought up to 1.24.68 on 2026-12-27. It says what the tile and its parts in other tiles do today. The weighing (a text-to-speech program, a dictation program) is owed.

**What it is made of:** 51 modules. The engine is RES_* (text to sounds, sounds to sound, the ear, the packed data). `VOICE` is the one place the rest of Lantern asks for speech. VOICE_TILE, VOICE_TILE_CAST and VOICE_TILE_EAR are the tile; VOICE_CHAT, VOICE_HEARD and VOICE_REPLY are in Chat; VOICE_STANDIN and VOICE_NOTE lend the voice to other tiles; VOICE_VIDEO is in Video (switched off); GUIDE_VOICE is the help. How it came: `agent/drafts/voice/README.md`.

**The floor.** Lantern's own voice reads a text only when the whole of it holds no figure and no letter it has no sounds for. Else it says one sentence ("This text has figures: read it on the screen.") and none of the text (RES_FLOOR; `agent/orders/2026-12-24-voice-floor/RULING.md`). A sign that carries a number (per mille, a clock face, a die face, a root) counts as a figure. From 1.24.68 so do a control character; a keycap mark without its digit; half and quarter signs (circles, blocks, squares, triangles, stars, moons with a face); a pill, drop, spoon or syringe; the same picture twice or more in a row; two black or white circles within 8 signs of each other; medals, the 1234 sign, the 8-ball and the plastic-kind signs. Calendars are left alone. A text refused for a picture is told "This text has figures" too. A device's own voices are not held to it. Below, "the floor" means this.

**What is stored.** `voice.id` (the voice Lantern reads with), `voice.words` (corrections), `voice.ear` (an ear loaded from a file). All three are in a backup.

**An AI door today: none.** The AI can find the help page in its search. `Lantern.voice` is for modules.

Status key: has it / partly / does not.

## The Voice tile

| Feature | Lantern | How the AI reaches it | Owed |
|---|---|---|---|
| Typed words spoken | has it, under the floor; English only [VOICE_TILE] | `Lantern.voice.say` for a module | figures: Adam's (0s, 1) |
| Saved as a sound file | has it: WAV. With a figure in the text the file holds only the fixed sentence, and the card says to write the number in words [VOICE_TILE] | `Lantern.voice.clip` for a module | |
| Choice of voices | has it: ready-made ones, or an invented person by number, the same number always the same person [RES_CAST] | `Lantern.voice.names` | nobody has heard them |
| Speed, pitch, feeling | has it: three sliders [VOICE_TILE] | options of `say` and `clip` | |
| Subtitles to a voice track | has it, under the floor: .srt and .vtt, pasted or opened, saved as a sound file and put on a film by hand; each line at its own time, faster in a short slot; a line that runs over is named [RES_CUES] | `Lantern.voice.captions` for a module | a lone number above a time line is a cue number; `position:0%` and like settings refuse the track with no need |
| A cast for a game or a story | has it: a name and a colon, a voice for each name; the scene played, or one numbered file a line in one zip [VOICE_TILE_CAST] | `Lantern.voice.script` for a module | "Do not give:" is taken for a name |
| A word said wrong, corrected | has it: looked up, changed, heard, kept, taken out [VOICE_TILE_EAR] | `Lantern.voice.fix` for a module | |
| The voice Lantern reads with | has it: "Read to me with", Lantern's or the device's; Writer has a list of its own [VOICE_TILE_EAR] | `Lantern.voice.choose` for a module | |
| What is said, written down | partly: the ear is small. About one word in five right in a stranger's open speech, 84% for one word from a list of 30 (measured where it was built) [RES_HEAR] | `Lantern.voice.listen` for a module; a list of expected words helps it | hears "milligrams" as "kilograms", fifteen as fifty; 20 seconds at a time |
| Another ear loaded | has it: a file; one cut short or changed is refused [RES_EAR] | `Lantern.voice.ear` for a module | |

## In other tiles

| Feature | Lantern | How the AI reaches it | Owed |
|---|---|---|---|
| Talk, in Chat | has it: the words heard go in the box, a button a word, and the person sends them [VOICE_CHAT, VOICE_HEARD] | gets the question as typed text | no live microphone has tried it. Typing in the box while it listens ends it ("Talk was stopped: you are typing."), from 1.24.68 |
| Back and forth, in Chat | has it, off by default: sends when sure of every word, reads the reply, listens again; stops after 5 turns with no tap; from 1.24.68 it does not listen again while words stand in the box, and says so [VOICE_CHAT] | the same | keep it? Adam's (0s, 4). Unsure heard words cleared by hand leave the tick on |
| Read aloud under a reply | has it: what the page shows, in order; what is not read is told at its place [VOICE_REPLY]. With Lantern's own voice, under the floor (a source mark like [1] is a figure) | by hand only | a warning only in a reply that was sent back is told, not read |
| Read aloud in Writer, the buttons in Learn to Read, on a device with no voice | partly: under the floor [VOICE_STANDIN] | by hand only | a word is a whole of its own; numbered steps and dates (0s, 6) |
| Read aloud in PDF | partly: only with a device's own voices. With Lantern's own it reads nothing and says why: a PDF's text can lack what the page shows [PDF_VIEW] | by hand only | PDF_TEXT says since 1.24.68 when a page holds letters it cannot name, and Text Reader puts a line above them; PDF's Read aloud with a device's voice does not say that line yet |
| What was not read, said | has it: a line at the foot of the page for 12 seconds, over no control and no warning [VOICE_NOTE]; Writer counts it in its panel [WRITER_SPEAK_TOLD] | not needed | Adam to look at it |
| Speak the captions, in Video | does not: switched off, and the button says why. Video's import can lose words, and imported captions cannot be told from typed ones [VOICE_VIDEO] | not needed while it is off | VIDEO_PANELS to keep an imported file's text or mark it; it still says Lantern has no speech model |

## The microphone

Off until Talk or Listen is pressed. Let go at Stop, after a pause, after 8 seconds with no word, 20 seconds after the first, after 5 seconds with no sound from the device, at every send, when the tile is left, and when the page is hidden (another tab, another app). "Listening" is said from the first sound on. Nothing said leaves the page. The browser refuses the microphone to a page opened over http from another computer. A hidden page was tried only as Chromium and jsdom make one.

## Owed, in order

1. PDF's own Read aloud with a device's voice to say first that the page has letters Lantern cannot read (`tests/fixtures/review2_1268_pdf_told/FINDINGS.md`, F4). The seventh review's T, K, H and G were closed in 1.24.68: T by telling (the missing figure is not brought back; the line above the text holds a figure, so Lantern's voice refuses it), the others by the floor. An AI's reply that repeats such a page without the line and with no figure can still be read.
2. Adam's answer on repeated pictures that carry no amount (0t, 1). Left beside it: unseen marks between two pictures; a circle that ends a line above a circle bullet; other squares, coloured circles, small dots, a glass or a bottle (`review_1268_floor`, `review2_1268_mends`).
3. VIDEO_PANELS keeps an imported subtitle file's text, so that Speak the captions can come back.
4. PDF's and Learn to Read's pieces handed over as one whole; "Do not give:" as a speaker's name; `position:0%` and five more kinds of subtitle text refused with no need.
5. Adam's answer on figures, and on list numbers (0s, 1 and 6): then one order that widens the floor by that and no more.
6. The licences, before any merge to `main` (0s, 2). T, K and H are closed; nobody has listened yet (0s, 7).
7. Someone to hear it: a loudspeaker, a live microphone, a phone, Firefox, Safari.
8. "lOO mg" said "loo"; `[ER2]` alone read as sounds.
9. The Voice door (`agent/DOORS.md`), and the weighing.
10. RES_FLOOR (9,991 of 10,000 characters), VOICE, VOICE_STANDIN, WRITER_SPEAK and VOICE_TILE are full: a split before any change.
11. Known in the reading, from the first night: a dash between words is a rest; algebra in letters loses its minus; words spelled alike and said differently.

The reviews are in `tests/fixtures/`, FINDINGS.md in each: `review_1267_voice_*`, `review2_1267_voice_*`, `review3_1267_voice_*`, `review4_1267_voice_floor_*`, `review5_1267_voice_*`, `review6_1267_voice_*`, `review7_1267_voice_cuts`, `review_1268_floor`, `review_1268_talk_typing`, `review2_1268_mends`.
