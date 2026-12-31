# Music and Compose: the sheet

Two tiles that share one row in `agent/CAPABILITIES.md`, weighed against "a notation program and a simple multitrack recorder (MuseScore, GarageBand); a grammar and style checker". The row names no checker: I chose LanguageTool, with Grammarly and Hemingway. Audacity is named on a few recorder lines, also my choice. **The Compose tile is help with writing (letters, CVs, essays), not composing music**; songs are written in the Music tile. So this sheet has two halves. Written 2026-12-30 from the code of `src/lantern.inner.html` (1.24.70), module by module. Nothing is taken from a product: no text, icon or picture; a feature is an idea and only the idea is weighed.

**Where the products' claims come from.** Read: the glossary of Apple's GarageBand Mac guide (support.apple.com/guide/garageband/gbnda1db69fd/mac, a stored copy dated 2026-11-17, read 2026-12-30) and LanguageTool's comparison page (languagetool.org/insights/post/product-languagetool-vs-prowritingaid/, read 2026-12-30). The MuseScore handbook (musescore.org/en/handbook) did not open: the permission was not answered, and it was not retried. Every MuseScore, Audacity, Grammarly and Hemingway claim, and any line marked so, is **from memory, not read**. Lantern's column is from the code: the module in brackets is where it was seen. "Not found" means in the code read; nothing was run or listened to.

**What the two tiles are made of**

| Module | What it is |
|---|---|
| MUSIC, MUSIC_LESSONS | the tile: six lessons (mus_*), a one-octave keyboard, note to frequency, interval ratios; `Lantern.musicCards` for more cards |
| MUSIC_SONG_APP, MUSIC_SONG_READ, MUSIC_SONG, MUSIC_THEORY | the "Make a song" card: a song as a few typed lines, mended and said |
| MUSIC_INST*, MUSIC_DRUMS, MUSIC_SAMPLER, MUSIC_BAND, MUSIC_ARRANGE, MUSIC_SYNTH | 58 instruments made by arithmetic, the drum kit, band styles, orchestra arranging, playback and .wav |
| MUSIC_SCORE, MUSIC_PARTS, MUSIC_MIDI, MUSIC_GMS | the lead sheet, parts as PDF and MusicXML, .mid, a Generative Music Studio project |
| SHEET_MUSIC_ENGINE, _SONG, _APP, _CHAT | printed music read from a photo, scan or PDF |
| MUSIC_SONGBOOK, MUSIC_TUNES | 10 old tunes Lantern knows whole, and tunes it knows by their opening |
| AI_MUSIC, AI_MUSIC_BARS, MUSIC_CHAT | MAKE MUSIC, and talking about a song after it is made |
| COMPOSE_APP, _KIT, _TASKS_*, _PRACTICE, _PROMPTS, _MERGE, _LESSONS_* | 18 guided writing tasks, a practice tab, mail merge, writing lessons |
| COMPOSE_TEXT, _CHECK, _CHECK_STYLE, _RULES*, _SPELL, _DOM, _THESAURUS*, _INFLECT; WRITER_CHECK, WRITER_WORDS, WRITER_SPEAK | the writing checker and word tools, used mostly from the Writer tile |

**AI doors today: none for Music, Compose or Writer.** The AI reaches Music by **MAKE MUSIC** (a new song; a follow-up is given the earlier song to write again) and writing by **MAKE DOC** (AI_DOC, a new document). The Video tile, which is Lantern's nearest thing to a multitrack recorder, has a door (split, move, speed, fade, volume, mute, and picture commands).

Status key: has it / partly / does not / cannot (in a page).

## Music: writing notes and the score

| Feature | Products | Lantern | How the AI reaches it | Where the claim comes from |
|---|---|---|---|---|
| Write a tune and chords | MuseScore, GarageBand | has it, as typed lines (key, chords, melody); no staff to click on [MUSIC_SONG_APP, MUSIC_SONG_READ] | MAKE MUSIC | GarageBand glossary, read; MuseScore from memory, not read |
| Enter notes by clicking the staff, or edit one note on the score | MuseScore; GarageBand (Score editor) | does not: the score is a drawing; edit the text [MUSIC_SCORE] | by hand only | GarageBand glossary, read; MuseScore from memory, not read |
| Enter notes from an on-screen or computer keyboard | MuseScore, GarageBand | does not: the Music keyboard only sounds notes [MUSIC] | by hand only | from memory, not read |
| Piano-roll editor | GarageBand, MuseScore | does not | by hand only | GarageBand glossary, read; MuseScore from memory, not read |
| Lead sheet on screen, chord names over the notes | MuseScore | has it: one treble staff, key and time, ties, triplets, beams, a moving line as it plays [MUSIC_SCORE] | MAKE MUSIC shows it | from memory, not read |
| Several staves on screen (full score, bass clef) | MuseScore | partly: only in the saved PDF and MusicXML, not on screen [MUSIC_SCORE, MUSIC_PARTS] | by hand only (Save parts) | from memory, not read |
| Each player's part, transposed and in its clef, to print | MuseScore | has it: score and parts PDF, drums too [MUSIC_PARTS] | MAKE MUSIC, then the Save parts button | from memory, not read |
| Words under the notes (the person's own lyrics) | MuseScore | does not: a lyrics line is not among the lines read [MUSIC_SONG_READ] | not reachable | from memory, not read |
| Change the key of a whole song (transpose) | MuseScore, GarageBand | does not: changing the key line does not move the note letters; no button found | asked in Chat, the AI rewrites the notes itself | GarageBand glossary, read; MuseScore from memory, not read |
| Time signatures | MuseScore, GarageBand | partly: 4/4, 3/4, 2/4, 6/8 are what the guide offers [AI_MUSIC] | MAKE MUSIC time line | GarageBand glossary, read |
| Change key, time or speed part-way through | MuseScore, GarageBand | does not: one of each for a song [MUSIC_SONG_READ] | by hand only | GarageBand glossary, read; MuseScore from memory, not read |
| Scales other than major and minor | MuseScore, GarageBand | does not: no modes found [MUSIC_THEORY] | not reachable | from memory, not read |
| Dynamics and expression marks (loud, soft, slurs, staccato) | MuseScore | partly: only an orchestra arrangement's sections have loudness; none to write by hand [MUSIC_ARRANGE, MUSIC_PARTS] | arrange and form lines only | from memory, not read |
| Repeats | MuseScore | partly: repeat 2 to 4 of the whole song, or (x2) on a line; no first and second endings [MUSIC_SONG_READ] | MAKE MUSIC | from memory, not read |
| Missing chords chosen for a tune | GarageBand no; MuseScore no | has it: a chord a bar from the key, said under the song [MUSIC_SONG] | MAKE MUSIC with a melody alone | from memory, not read |
| Wrong or clashing notes pointed out | none as such (MuseScore marks range) | has it: says it, and mends the sure ones [MUSIC_SONG] | the reply goes back once [AI_MUSIC] | from memory, not read |
| Undo, redo | both | partly: the browser's undo in the text box | by hand only | from memory, not read |

## Music: instruments, playing, practice

| Feature | Products | Lantern | How the AI reaches it | Where the claim comes from |
|---|---|---|---|---|
| A range of instrument sounds | MuseScore, GarageBand | has it: 58, computed, no sample files [MUSIC_INST] | sound, backing, bass, part lines | GarageBand glossary, read |
| Automatic band from chords (style) | GarageBand (Drummer, loops) | has it: ten styles plus none [MUSIC_BAND] | style line | GarageBand glossary, read |
| Orchestral or ensemble arranging | none does it by itself | has it: orchestra, strings, quartet, brass, winds [MUSIC_ARRANGE] | arrange line | from memory, not read |
| Edit a drum pattern by hand | GarageBand (Drummer editor), MuseScore | does not: the style sets the drums; only off [MUSIC_DRUMS, MUSIC_BAND] | drums on or off | GarageBand glossary, read; MuseScore from memory, not read |
| Library of loops to drag in | GarageBand | does not: nearest is the styles | style line | GarageBand glossary, read |
| Play on an on-screen instrument | GarageBand, MuseScore | partly: one octave from middle C, one plain tone, no chords by held keys, no computer keys [MUSIC] | by hand only | from memory, not read |
| Play a plugged-in MIDI keyboard | GarageBand, MuseScore | does not: no Web MIDI call found (some browsers could) | not reachable | GarageBand glossary, read; MuseScore from memory, not read |
| Metronome | GarageBand, MuseScore, Audacity | does not: none found | not reachable | GarageBand glossary, read; others from memory, not read |
| Count-in before playing | GarageBand, MuseScore | does not | not reachable | from memory, not read |
| Tuner | GarageBand | does not: nearest is the note to frequency card and Hear it [MUSIC] | by hand only | GarageBand glossary, read |
| Play from a chosen bar, pause | MuseScore, GarageBand | partly: Play and Stop from the start only [MUSIC_SONG_APP] | by hand only | from memory, not read |
| Loop a few bars to practise | MuseScore, GarageBand | does not | by hand only | from memory, not read |
| Slow down or speed up for practice | MuseScore, GarageBand | partly: edit the tempo line [MUSIC_SONG_READ] | tempo line | from memory, not read |
| Volume, pan, mute and solo per part (mixer) | GarageBand, MuseScore | does not in Music: backing off and bass off only; levels and pan are fixed [MUSIC_SYNTH, MUSIC_MIDI]. A saved .wav can be a clip in Video | backing off, bass off | GarageBand glossary, read; MuseScore from memory, not read |
| Learn-to-play lessons for guitar or piano | GarageBand | does not: the six lessons are on sound, scales, rhythm and making instruments [MUSIC_LESSONS] | LESSON: for the lessons that are there | GarageBand glossary, read |
| Chord fingerings or instrument fingering charts | MuseScore (fretboard diagrams); GarageBand | does not: none found | not reachable | from memory, not read |
| Music theory, frequencies, ratios explained | neither as such | has it: topic lessons and three cards [MUSIC] | LESSON: ; the cards by hand only | from memory, not read |

## Music: recording and editing sound

| Feature | Products | Lantern | How the AI reaches it | Where the claim comes from |
|---|---|---|---|---|
| Record voice or an instrument from the microphone | GarageBand, Audacity | does not: the microphone is used to turn speech into words and the sound is not offered back to save (not found) [RES_MIC, VOICE_TILE]; Video imports sound but no record button found | not reachable | GarageBand glossary, read; Audacity from memory, not read |
| Record a new track while hearing the others | GarageBand, Audacity | does not | not reachable | from memory, not read |
| Several sound tracks on a timeline | GarageBand, Audacity | has it, in Video: import sound files, several tracks, volume, pan, mute, solo [VIDEO_SEQ, VIDEO_MIX] | Video door for volume and mute; adding a track by hand | GarageBand glossary, read |
| Cut, split, move, trim sound | GarageBand, Audacity | has it, in Video [VIDEO_EDIT] | Video door (split, move, cut) | GarageBand glossary, read; Audacity from memory, not read |
| Fades and volume changes over time | GarageBand, Audacity | has it, in Video: three fade curves, keyframed volume [VIDEO_MIX] | Video door (fade in, fade out, volume); keyframes by hand | GarageBand glossary, read |
| Effects: equaliser, compressor, reverb, echo, noise gate | GarageBand, Audacity | has it, in Video: 15 audio effects [VIDEO_AFX] | by hand only | GarageBand glossary, read |
| Guitar amp and pedal simulations | GarageBand | does not | not reachable | GarageBand glossary, read |
| Remove steady background noise from a recording | Audacity | partly: a Noise Gate only [VIDEO_AFX] | by hand only | from memory, not read |
| Change speed without changing pitch | GarageBand, Audacity | has it, in Video: Maintain Audio Pitch [VIDEO_MIX] | Video door speed; the pitch box by hand | GarageBand glossary, read |
| Change pitch of a recording (tune it) | GarageBand (flex pitch), Audacity | does not: none found | not reachable | from memory, not read |
| Loudness measured and set | Audacity | has it, in Video [VIDEO_LOUD] | by hand only | from memory, not read |
| Spoken narration without a microphone | none as such | has it: Voice reads a script in several voices and saves a .wav [VOICE_TILE] | by hand only | from memory, not read |

## Music: files and reading

| Feature | Products | Lantern | How the AI reaches it | Where the claim comes from |
|---|---|---|---|---|
| Save a sound file | GarageBand, MuseScore, Audacity | has it: .wav; no .mp3 [MUSIC_SYNTH] | the song's Save WAV button | from memory, not read |
| Save MIDI | MuseScore | has it, with a setting for sample libraries [MUSIC_MIDI] | button | from memory, not read |
| Save MusicXML | MuseScore | has it [MUSIC_PARTS] | button | from memory, not read |
| Save the score as PDF or print | MuseScore | has it [MUSIC_PARTS] | button | from memory, not read |
| Open a MIDI or MusicXML file | MuseScore; GarageBand (MIDI) | does not: not found | not reachable | from memory, not read |
| Scan printed music into notes | MuseScore (a separate import service) | has it, offline, from a photo, scan or PDF; engraved music, not handwriting [SHEET_MUSIC_*] | a picture sent to Chat is read and given to the AI [SHEET_MUSIC_CHAT] | from memory, not read |
| Keep many songs, each with a name | all | does not: the card holds one song; a new one takes its place (store key music.song) [MUSIC_SONG_APP]. Save a file to keep it | Open in Music replaces the card | from memory, not read |
| Start from a template or a known tune | both | has it: examples and 10 songbook tunes [MUSIC_SONG_APP, MUSIC_SONGBOOK] | the AI is given a named tune's lines | from memory, not read |
| Share a project with others, online libraries | both | cannot in a page offline: no server. Nearest: files on the stick | not reachable | GarageBand glossary, read |
| Plug-ins (Audio Units and the like), a movie track for a soundtrack | GarageBand | cannot in a page for plug-ins; a soundtrack is done in Video | not reachable | GarageBand glossary, read |

## Compose: checking what was written

| Feature | Products | Lantern | How the AI reaches it | Where the claim comes from |
|---|---|---|---|---|
| Spelling | LanguageTool, Grammarly | partly: a list of 412 common misspellings and the run-together words, not a dictionary; English only [COMPOSE_SPELL] | MAKE DOC text is checked [AI_DOC]; else by hand | LanguageTool page, read |
| Grammar (agreement and other harder rules) | LanguageTool, Grammarly | partly: repeated words, a/an, capital I, and patterns for common slips; no agreement rule seen as such [COMPOSE_CHECK, COMPOSE_RULES_USAGE] | same | LanguageTool page, read |
| Punctuation and capitals | LanguageTool, Grammarly | has it: spacing, capitals, brackets, quotes, full stops; missing commas in a sentence not seen [COMPOSE_CHECK] | same | LanguageTool page, read |
| Confused words (their/there) | LanguageTool, Grammarly | has it, where the context makes it near certain [COMPOSE_RULES_USAGE] | same | LanguageTool page, read |
| Long sentences, wordy phrases, plainer words, passive voice | Hemingway, Grammarly, LanguageTool | has it, as hints [COMPOSE_CHECK_STYLE] | by hand only | LanguageTool page, read (style); others from memory, not read |
| Reading level | Hemingway, Grammarly | has it: school grade and ease, live [COMPOSE_TEXT, WRITER_CHECK] | by hand only | from memory, not read |
| Fix one, fix all the safe ones, ignore, say why | LanguageTool, Grammarly | has it, with a lesson behind Why [WRITER_CHECK] | by hand only | from memory, not read |
| Personal dictionary / ignore for good | LanguageTool, Grammarly | does not: Ignore lasts only while the panel's page is open [WRITER_CHECK] | not reachable | from memory, not read |
| Check text pasted in, without making a document | LanguageTool, Grammarly, Hemingway | partly: the Practice tab's box, first 12 findings; else open Writer [COMPOSE_PRACTICE] | paste into Chat and ask | from memory, not read |
| Underline as you type, in every box | LanguageTool, Grammarly (browser extensions) | partly: Writer's Check is a panel you press; cannot reach other programs from a page | by hand only | from memory, not read |
| Spelling variety (British, American) chosen | LanguageTool, Grammarly | does not | not reachable | LanguageTool page, read |
| Other languages | LanguageTool (many) | does not: the checks are English; tasks and templates still work [GUIDE_COMPOSE] | Chat, as far as the model knows the language | LanguageTool page, read |
| Rephrase a sentence: shorter, formal, simpler | LanguageTool, Grammarly | partly: no button; only by asking Chat | paste into Chat; MAKE DOC for a whole text | LanguageTool page, read |
| Tone of a message | Grammarly | does not | by asking Chat only | from memory, not read |
| Synonyms | LanguageTool, Grammarly | partly: a small offline thesaurus, keeps the word's form; lists overused words [WRITER_WORDS, COMPOSE_THESAURUS] | by hand only | from memory, not read |
| Read aloud to proofread | Grammarly no; word processors yes | has it [WRITER_SPEAK] | by hand only | from memory, not read |
| Check for copied text (plagiarism) | Grammarly | cannot in a page offline: nothing to compare with | not reachable | from memory, not read |

## Compose: helping to write

| Feature | Products | Lantern | How the AI reaches it | Where the claim comes from |
|---|---|---|---|---|
| Guided writing, one part at a time | none of the three as such | has it: 18 tasks with sentence starters, preview, to Writer [COMPOSE_APP, COMPOSE_TASKS_*] | not reachable: MAKE DOC writes its own | from memory, not read |
| Keep several drafts of the same kind | Grammarly (documents) | does not: one draft a task [COMPOSE_KIT]. Open in Writer to keep it | by hand only | from memory, not read |
| The AI drafts a letter or report | Grammarly, LanguageTool (rephrase) | has it: MAKE DOC, with Open in Writer, .pdf, .docx [AI_DOC] | MAKE DOC | from memory, not read |
| AI works on the text already open | Grammarly | does not: no Writer or Compose door | not reachable | from memory, not read |
| Word count and writing goals | Grammarly, Hemingway | has it: counts, a word goal, timer and streak in Practice [COMPOSE_PRACTICE] | by hand only | from memory, not read |
| Writing prompts and lessons | none of the three as such | has it: prompts at three levels, 18 lessons [COMPOSE_PROMPTS, COMPOSE_LESSONS_*] | LESSON: | from memory, not read |
| Mail merge | word processors, not checkers | has it: Writer letter and Sheets list [COMPOSE_MERGE] | by hand only | from memory, not read |

**Count:** 80 features: 33 has it, 15 partly, 29 does not, 3 cannot in a page.

## Candidates to build

In the order most people would miss them. All are meant as new self-registering modules; none is built or tried.

1. **A song shelf: save, name, open, copy and delete several songs.** Beside MUSIC_SONG_APP, a card on `Lantern.musicCards` using `musicDocs.open` and the `music.song` store key. A program can check all of it.
2. **Record from the microphone, play back, save .wav** (then mix it in Video). A new card beside MUSIC. A program with a stand-in microphone can check the file; whether a real device's microphone works when Lantern runs from the stick, and how it sounds, need a person (the sound is Adam Weldon's to judge).
3. **Metronome with count-in.** A new card beside MUSIC. A program can check the beat times; how the click sounds is Adam's to judge.
4. **Change the key of a song** (move melody and chords together). A new module on MUSIC_THEORY's spelling, writing the new lines into the card. A program can check it note for note.
5. **Tap notes in from a two-octave keyboard (and computer keys)** into the melody line, with rest, hold and bar buttons. A new card beside MUSIC. A program can check the lines; the feel needs a person.
6. **Words under the notes, the person's own**, for a class to sing. Not a module alone: MUSIC_SONG_READ, MUSIC_SCORE and MUSIC_PARTS need edits, and MAKE MUSIC must not invite published lyrics. A program can check where each syllable falls; how the page looks is Adam's to judge.
7. **A tuner:** the note heard and how far off it is. A new card beside MUSIC with its own microphone use. A program can check it on made tones; real instruments need a person.
8. **A Check tab in Compose** for pasted text, every finding listed, with a list of the person's own words to leave alone. A new module on `Lantern.composeTabs` using `Lantern.compose.check`. A program can check it; a reviewer who did not write it should try the word list.

Near the line: practising (play from a bar, loop, slow) and opening a MIDI file. Both can be checked by a program; playing needs MUSIC_SYNTH given a cut or slowed plan.

## What was chosen, and what was left

Nothing was built on the night of 2026-12-30 (1.24.71). This sheet is a first draft: most of what it says of the products is from memory and not read, and how a song sounds is Adam's to judge. The eight candidates above stand, in their order, for the next job of the standing work.

## Not weighed / not read

- The MuseScore handbook did not open (permission not answered). Audacity, Grammarly and Hemingway help pages were not tried. From GarageBand only the glossary page was read.
- Nothing was run in a browser or listened to. No bench rows for MAKE MUSIC were read.
- Module headers and user-facing strings were read, not every line: MUSIC_INST engines, SHEET_MUSIC_ENGINE's reading code, the Video panels for audio and the writing checker's rule lists were only sampled. So "does not" for microphone recording in Video, and for single grammar rules, is "not found".
- Whether Writer's page shows the browser's own spelling underline was not checked.
- BandLab, Soundtrap and other browser studios were not weighed: the table names GarageBand. Phone voice recorders were not weighed.
