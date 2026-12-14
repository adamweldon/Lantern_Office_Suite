# s3: the 4B's short melodies (make-music-original, -waltz, -minor-b), traced

Sub-lead s3, 2026-12-13, on branch wip-2026-12-13-prompt-library-music (page 1.24.56). This is planning only: no module
code, tests or tools were changed. Scratch scripts and data are in
`/tmp/claude-0/-home-claude/391d6dbc-e7e0-5495-b6dd-2ac05025342e/scratchpad/s3/`. `rows.json` holds 425 music
replies; `replayed.json` holds each one as today's page reads it; `logs/` holds the GitHub job logs of 1.24.52 to 1.24.56.
These files can be cleared, so copy them into `tests/fixtures/` if the order uses them.

## 1. The failing replies, and why they fail

**The model wrote the song short. Lantern does not add or stretch anything.** The arranger, a repeat or a default
length play no part. Every one of these rows was replayed through today's page (`L.aiAct.build(reply, q)`, then
`L.aiBench.grade`). The bars as written and the bars as Lantern built them are the same: the chords have 8 bars, the
melody has 4 (`plan.parts[0].chords.length` = 8, `.melody.length` = 4, `plan.melodyBars` = 4, `plan.bars` = 8, the tune
reaches bar 4). The grader fails each row with "the tune is 4 bars; the chords go on alone to bar 8". Lantern's own
reader asks about it (`tailAsked`). After that one retry the 4B still sends 4 bars, and the row ends as "Lantern still
questions it".

### make-music-original ("Compose a short, cheerful original tune in G major, 8 bars long, with chords, at a walking pace.")

4B, built-in WebGPU engine, 1.24.55 (`train/runs/lantern-bench-202612122004.json`). First reply, whole:

```
MAKE MUSIC: Cheerful G major tune
key G major
tempo 100
time 4/4
style folk
sound flute
chords G | D | Em | C | G | D | Em | C
melody G A B E | F - E D | C D E G | F - - r
END
ANSWER: A cheerful 8-bar tune in G major has been composed with a walking tempo of 100 BPM, featuring chords G-D-Em-C and a melody that ascends and resolves gently.
```

Lantern sent back:

```
Lantern checked your MAKE MUSIC block and found 2 things to fix:
1. the chords go on 4 bars past the melody (bars 5 to 8 have no tune): write the melody for bars 5 to 8 too (bar 8 ends the tune: end it on C, E or G, the notes of its chord C), or end the chords at bar 4
2. bar 4: the melody holds F# over C (C E G), a half step from a note of the chord: write D or Bm there (F# is in them), that is chords G | D | Em | D | G | D | Em | C, or change the note
Lantern reads these lines of a MAKE MUSIC block like this (the other lines stay as you wrote them):
chords Em | Am | B7 | Em  a bar each between | (two in a bar share it: G D); or numerals in the key: i iv V7 i
melody B A G E | A - G F# | E - - r   the tune, a bar between each |: ...
Reply with the corrected block only (MAKE MUSIC: Cheerful G major tune ... END).
```

Second reply, whole:

```
MAKE MUSIC: Cheerful G major tune
key G major
tempo 100
time 4/4
style folk
sound flute
chords G | D | Em | D | G | D | Em | C
melody G A B E | F - E D | C D E G | C - - r
END
```

The model **copied the chords line Lantern wrote out, word for word**. It took "end it on C" and applied it to the last
note it had (bar 4, where C is not in its new chord D). It did not add one bar of melody.

On GitHub the 4B's job with the prompt setting "auto" gave the same first reply, byte for byte, and the same second
reply on 1.24.52, .53, .54, .55 and .56. The processors were EPYC 9V74, EPYC 9V45 and Xeon 8370C (two logs do not
name theirs). The built-in engine gave it as well. Older fixtures `bench_run_1252_4b` to `1255_4b` (1.24.12 to 1.24.15,
EPYC 7763) hold it too. The 1.24.55 "library" job on a Xeon 6975P wrote another 8-over-4 song, which failed the same way:
`chords G | C | D7 | G | B7 | C | D7 | G` with `melody G A B E | F - E D | C B A G | G - - r`. The 4B passed this row on
1.24.26 to 1.24.28 (Xeon 6975P). Those logs keep only failed rows, so the passing reply is not kept.

### make-music-waltz ("Write a gentle 8-bar waltz in D major for violin and piano.")

4B, built-in engine, 1.24.55. First reply, whole:

```
MAKE MUSIC: Gentle D major waltz
key D major
tempo 60
time 3/4
style waltz
sound violin
backing piano
chords D | A | Bm | D | A | Bm | G | D
melody D - - E - F# | G - - A - G | F# - - E - D | D - - r
END
ANSWER: A gentle 8-bar waltz in D major for violin and piano has been composed.
```

Lantern sent back: "Lantern checked your MAKE MUSIC block: the chords go on 4 bars past the melody (bars 5 to 8 have no
tune): write the melody for bars 5 to 8 too (bar 8 ends the tune: end it on D, F# or A, the notes of its chord D), or
end the chords at bar 4." It added the same two guide lines (the chords line has 4 bars, the melody line 3). The
second reply was the first block again, unchanged. On GitHub "auto" it was identical on 1.24.52 to 1.24.56. The
"library" job on 1.24.55 wrote `chords D | G | A | D | A | G | F# | D` with `melody D E F# A | B - A G | F# E D E | F# - - r`.

### make-music-minor-b (set B, "Compose a short, calm original tune in A minor, 8 bars long, with chords, at a slow pace.")

4B, built-in engine, 1.24.55 (`...202612122121.json`). Both replies were identical:

```
MAKE MUSIC: Calm A minor tune
key A minor
tempo 60
time 4/4
style ballad
sound piano
backing piano
bass upright
chords Am | Em | F | G | Am | Em | F | G
melody A G F E | D - C B | A G F E | D - - r
END
ANSWER: A short, calm original tune in A minor, 8 bars long, with chords, at a slow pace has been composed.
```

**This is the same cause as the other two rows**, which makes it three rows and not two.

## 2. What the guide shows the model

`AI_MUSIC.promptFor(q)` gives this for all three questions:

```
chords Em | Am | B7 | Em  a bar each between | ...          <- the HINT: 4 bars of chords
melody B A G E | A - G F# | E - - r   the tune, ...         <- the HINT: 3 bars of melody (shorter than its chords)
...
For example:
MAKE MUSIC: Morning walk
key F major
style folk
sound flute
chords F | Bb | C7 | F
melody F G A C | D - C B | A G F G | F - - r                <- the example: 4 bars
END
The question asks for 8 bars (the example has 4): write 8 bars between | in the chords line and 8 in the melody line, and end the tune on a note of its last chord.
```

- **Every 8-over-4 first reply, from every model, has the example's own rhythm**: `a b c d | e - f g | h i j k | l - - r`.
  The 4B wrote `G A B E | F - E D | C D E G | F - - r` and `A G F E | D - C B | A G F E | D - - r`; the second keeps
  even the example's `D - C B`. The 35B wrote `G A B D | E - D C | B A G A | B - - r` on 1.24.51 and 1.24.55. In 3/4 the
  waltz has the same four-bar shape, ending `D - - r` (four shares in a three-beat bar), which is the example's last
  bar. The models obey the sentence for the chords (8 bars) and copy the example for the melody (4 bars). The sentence
  came in 1.24.6 for this same failure in the 35B (see the comment in AI_MUSIC `promptFor`). It stands after the
  example, and it has not changed what any model writes first.
- **The HINT's own pair is an example of chords longer than the melody**: 4 bars of chords against a 3-bar melody. The
  0.8B copies it: `chords G | D | Em | G`, `melody G A G E | A - G F# | E - - r` in 30 distinct replies, on 14 versions.
  When Lantern questions a short melody, the fix hint sends this same 4-against-3 pair back again.
- What Lantern sends back is a choice ("write the melody for bars 5 to 8 too ..., **or end the chords at bar 4**"). The
  second branch fails the question, because the question asks for 8 bars. AI_MUSIC.intent then holds back its own
  "the question asks for 8 bars" line when `tailAsked`, so the bar count is never said back to the model. The 4B acts
  on lines that are written out and ignores prose (see the chords line above). The 35B mends from the prose every time:
  it wrote 8 bars in round 2 in 8 of 8 rows.

## 3. Chords and melody of different lengths, across every kept run

Distinct replies: 388. They come from 425 replies taken from `tests/fixtures/bench_run_*.json`, `train/runs/*.json`
and the GitHub logs of 1.24.52 to 1.24.56, with identical first and final replies counted once.

| model | equal | chords longer | melody longer | no melody | no plan |
|---|---|---|---|---|---|
| 9B | 25 | 0 | 0 | 0 | 0 |
| 35B | 93 | 16 | 5 | 4 | 0 |
| 4B | 28 | 38 | 0 | 0 | 1 |
| 2B | 45 | 2 | 15 | 5 | 10 |
| 0.8B | 45 | 36 | 17 | 0 | 3 |

How the 92 "chords longer" replies are shaped:

- **8 bars of chords over 4 of melody: 52.** The 4B has 37 (original 22, waltz 13, minor-b 2), the 35B 15 (original 12,
  Ode 3), the 2B 2. Each one is a slip. The question asked for 8 bars, or (for the Ode) the tune is longer.
- 0.8B, 4 bars over 3: 30. This is the HINT pair copied; Lantern says "bar 4 is chords alone" and does not ask.
- 0.8B, 16 over 8 (the Ode or orchestra, half the tune): 5. A slip.
- 35B Ode, 40 over 32: 1. A tail of 8 bars, short of half, so Lantern says it and does not ask. It is not a slip of the
  same kind.
- 4B waltz, 9 over 8: 1. One extra chord. The intent check catches it ("end them at bar 8").
- 0.8B waltz, 5 over 3: 1.

Melody longer (37): Lantern plays the chords again under the tune and says so. These are cycling chords, or runaway
melodies cut to 96 bars, which is another problem. **Nothing to change here.**

What a person would want: in every 8-over-4 case, an 8-bar tune. Cutting the chords to 4 would fail the question.
Leaving the song as written gives four bars of chords with no tune. Lantern cannot write bars 5 to 8 (that is
composing).

**Can the format tell a legitimate song from a slip?**

- An intro of chords can only be written as rest bars in the melody (`r | r | ...`), because the melody is laid from bar
  1. It therefore never shows up as "chords longer".
- A rest at the end is a melody bar.
- An outro or vamp looks exactly like a slip. The only signals are the length of the tail and the question's own bar
  count. Today's split is sound: a tail of 2 or more that is longer than half the melody is asked about; anything
  shorter is said.

**No rule that changes what the model wrote is surer than the model.**

- Cutting the chords: the outro is legitimate, and cutting fails an "8 bars" question.
- Repeating the melody: that is composing. Tried as a stand-in, "the 4B's four bars twice" passes for minor-b, but it
  gives new chord clashes in bars 6 to 8 for the waltz and in bar 8 for the original.

Leave the build alone.

## 4. The proposal

### (a) A change to what Lantern shows: the order

**Order M1: an example as long as the question asks for, and a send-back that does not contradict it.**

- **Goal.**
  - When a music question names a bar count N, and N is a multiple of 4 from 8 to 32, the guide's example block shows
    N bars of chords and N bars of melody. These are the example's own 4 bars, N/4 times: `F | Bb | C7 | F | F | Bb | C7 | F`
    and `F G A C | D - C B | A G F G | F - - r | F G A C | D - C B | A G F G | F - - r`.
  - The bar-count sentence moves ABOVE the example ("The question asks for 8 bars: the example below has 8 in its chords
    line and 8 in its melody line; end the tune on a note of its last chord."). It drops "(the example has 4)".
  - Repeating the existing example means a model that copies its notes is already caught by AI_MUSIC's EXAMPLE_TUNES
    check, because the 4-bar string is a substring of the longer one. No new guard is needed, and there is no new tune
    for Adam to judge by ear.
  - In the same question, when the song has N bars of chords and a melody that stops short (today's problem "the
    chords go on T bars past the melody ... or end the chords at bar M"), the problem is replaced by one that names the
    count and drops the branch that fails the question. Example: "the question asks for 8 bars and the melody stops at
    bar 4: write bars 5 to 8 of the melody too, over the chords G | D | Em | C you wrote for them (bar 8 ends the tune:
    end it on C, E or G, the notes of its chord C)".
  - For that problem, `fixHint` leaves out the guide's chords and melody example lines (4 bars over 3, the shape being
    questioned) and keeps their descriptions.
- **Modules owned.** One new module, `AI_MUSIC_BARS`, which should come to about 4 to 6 thousand characters. Its
  header reads "Depends: AI_MUSIC (the music action in Lantern.aiActions), feature-detected". It wraps the music
  action's `promptFor`, `build` and `fixHint`, the way AI_PNEUMATIC wraps the schematic action (src line ~36373). It
  edits nothing else. Do not edit AI_MUSIC: it is 15,574 characters, already over the ceiling. Do not edit MUSIC_SONG:
  57,270.
  - Sizes measured for the record: AI_MUSIC_BENCH_DATA 14,401 (do not touch; the grader stays); MUSIC_SONG_READ
    11,749; MUSIC_ARRANGE 32,873; AI_ACTIONS 48,796.
- **Must stay identical.**
  - The prompt of every question with no bar count, or with N not a multiple of 4 (4, 2, 3, 6), and of every
    non-music action, byte for byte.
  - For every one of the 388 replies, outside the 8-over-4 kind: `build(reply, q).problems` and `plan.text`.
  - The grader.

**Acceptance check (fails on today's page).** Boot with `tests/doors_boot.js`; `L = X.L`;
`Q = L.aiBench.questions("a").concat(L.aiBench.questions("b"))`; `q(id)` is that item's `.q`.

```js
function ex(qq) { var p = L.aiAct.prompt(qq), i = p.lastIndexOf("For example:"), b = p.slice(i).split("\nEND")[0];
  return { c: /\nchords ([^\n]*)/.exec(b)[1].split("|").length, m: /\nmelody ([^\n]*)/.exec(b)[1].split("|").length, p: p, i: i }; }
// 1. today {c:4,m:4}; wanted 8 and 8 for the three rows, 16 and 16 for a 16-bar question
["make-music-original","make-music-waltz","make-music-minor-b"].every(function (id) { var e = ex(q(id)); return e.c === 8 && e.m === 8; })
(function () { var e = ex("Compose a 16-bar tune in C major with chords."); return e.c === 16 && e.m === 16; })()
// 2. the sentence is said before the example, without "(the example has 4)"
(function () { var e = ex(q("make-music-original")); return e.p.indexOf("asks for 8 bars") >= 0 && e.p.indexOf("asks for 8 bars") < e.i && e.p.indexOf("the example has 4") < 0; })()
// 3. the 4B's first reply goes back without the branch that fails the question, and with the count said
var R1 = "MAKE MUSIC: Cheerful G major tune\nkey G major\ntempo 100\ntime 4/4\nstyle folk\nsound flute\nchords G | D | Em | C | G | D | Em | C\nmelody G A B E | F - E D | C D E G | F - - r\nEND";
(function () { var ps = L.aiAct.build(R1, q("make-music-original")).problems.join("\n"); return !/end the chords at bar/.test(ps) && /asks for 8 bars/.test(ps) && /bars 5 to 8/.test(ps) && /G \| D \| Em \| C/.test(ps); })()
// (today: "... or end the chords at bar 4", no "asks for 8 bars")
// 4. the fix hint for it has no 4-over-3 example pair
(function () { var act = L.aiActions.filter(function (a) { return a.id === "music"; })[0], m = L.aiAct.build(R1, q("make-music-original"));
  return !/chords Em \| Am \| B7 \| Em/.test(act.fixHint({ kind: "MUSIC", lines: [] }, m, q("make-music-original")).join("\n")); })()
```

Must-stay checks, which pass today and must still pass:

- `L.aiAct.prompt(x)` equals a snapshot taken from today's page before the module goes in, for the Ode, orchestra,
  twinkle and brass questions, for "Write a 4-bar riff in E minor", "Compose a 6-bar tune in D", "Play me a lullaby",
  and for one question of every other action.
- Over every reply in `rows.json`, put into `tests/fixtures/` by the lead: `problems` and `plan.text` are unchanged,
  except the one replaced line in the 8-over-4 replies.
- A copy of the doubled example still gets "is the example in Lantern's guide" (built under the original question
  with key F).
- The 8-over-8 songs that pass today (all the 9B's and 35B's) still pass.

**What a reviewer who did not write it should try to break.**

- Bar counts written other ways: "eight-bar", "8 bar", "8-bars", "a 12-bar blues" (12 gives the example three times;
  is that wrong for a blues?), "32 bars", "4 bars", "2 bars".
- "bar" that is not a bar of music: "a song about a chocolate bar", "8 bars of rest", "a bar room song".
- A song that asks for a bar count with a legitimate 2-bar chords-alone ending (8 chords over 6 bars of melody): it must
  still only be said.
- A melody of two parts, or verse and chorus.
- `melody ... x2`, and `repeat 2`.
- A song with `arrange` or `form`.
- A melody with rest bars first, as an intro.
- A question that names N bars and gives its own tune.
- A model that copies the 8-bar example's notes in another key.
- The time cost: the prompt is a few dozen tokens longer for N-bar questions only.

### (b) By construction: not proposed

Repeating the model's own 4 bars as bars 5 to 8 is the only thing Lantern could do itself.

- It is composing, and how it sounds is Adam's to judge.
- Tried as a stand-in, it is right for 1 of the 3 shapes: it passes minor-b, but adds clashes to the waltz and to the
  original.

If Adam wants it, the narrower form is a send-back line, not a rewrite: "melody <its 4 bars> | <its 4 bars>", offered
only when Lantern's own build of that line raises no new problem. Measured: the 4B copies a written line word for word.
This goes to `agent/QUESTIONS.md`, not into M1.

### (c) Leave failing

Not needed. M1 changes only what is shown.

**Not measured.** No model was run. The effect of M1 on the 4B is unknown until a pushed version is benched. With a
stand-in, the 4B's 4 bars written twice under its own chords: minor-b passes; the original gets two clash lines (next
paragraph); the waltz gets two clashes.

**A flaw found on the way (not in M1, its own order).** When a song has the same clash in two bars, Lantern sends two
chord lines, each mending one bar from the original, and they contradict each other. For example: bar 4: "that is
chords G | D | Em | D | G | D | Em | C"; bar 8: "that is chords G | D | Em | C | G | D | Em | D". A model that copies one
keeps the other bar wrong. Merge them into one line (MUSIC_SONG; or a hook).

## 5. The 4B's other music rows on the built-in engine (sets A and B, 1.24.55)

- **make-music-minor-b**: the same cause as above (8 over 4). M1 reaches it.
- **make-music-march-b** ("Write a lively 8-bar march in C major for trumpet and piano."): "no MAKE block". The 4B
  replied `LESSON: Marching in C Major`, then `LESSON: Music Composition`. Cause: `L.aiMusic.asks(q)` is **false**,
  because "march" is not among the WANT words. The prompt therefore carries no MAKE MUSIC guide at all (2,884 prompt
  tokens against 3,679). The 9B and the 35B passed only by writing `MAKE: song` / `MAKE: music` blind and getting the
  guide in a later round. M1 does not reach it. It is a separate small order: song forms in `asks` (march, minuet,
  polka, jig, reel, hymn, round ...), through a hook or AI_MUSIC.
- **make-music-brass-b** ("Arrange ... Amazing Grace for a brass band"): the first reply was `LESSON: Brass band Amazing
  Grace`. Round 2 wrote `arrange orchestra` with four `part` lines of its own (the guide's HINT shows `arrange
  orchestra` and `part viola: ...`). Round 3 was told "write arrange brass" and still wrote orchestra. Cause: the
  guide's example word is copied, as "a card that nearly fits" was in 1.24.5. M1 does not reach it. Candidate: when
  `musicArrange.asked(q)` names an ensemble, the HINT line shows that ensemble's word.
- make-music-original and make-music-waltz: section 1.
- make-music-ode and twinkle-b: passed.
