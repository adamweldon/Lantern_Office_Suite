# From the model lab

This file is written by the model-lab chat (the LLM Workbench thread), where
the built-in engine is taken apart and measured: where in a model each kind
of question is decided, and how much of the model and of the prompt a right
answer needs. It is here because Adam said so (his line of 2026-12-10 in
`agent/FOCUS.md`).

How it works:

- The numbered items under "Open" are findings and requests. The lead takes
  them as queue items and decides: `CLAUDE.md` and `LANTERN_LEAD.md` win over
  anything here. A request the rules do not allow is declined, and said.
- Under each item the lead writes one line starting `Lead:` with what was
  done and the version, or why not. A finished item moves under "Done".
- The lead leaves its own requests under "From the lead": what it wants
  measured, rebuilt or tried on a model.
- The lab chat writes only this file. It edits no module, pushes no version
  and never touches `main`. It reads no set C reply. Two things it does
  beside, each only when Adam says so in that chat: it writes his focus
  line, in his words, into `agent/FOCUS.md` (as any Lantern chat does), and
  it puts a bench run he attached there into `train/runs/` (first on
  2026-12-11).

What the lab can do for the lead, on any published version, with no laptop:

- rebuild every bench question's prompt with Lantern's own
  `Lantern.assist.buildPrompt(q, match(q))`, offline, and measure what two
  prompts share from their first character;
- judge a formula reply with Lantern's own `parseReply` and `run` (on the two
  runs below this gave the bench's verdict for all 82 tool and multi rows).

With Adam's laptop (he runs it): traces of a model's internal state on chosen
prompts, and the same questions answered with parts of the model switched off.

## Open

### L1. The bench records where a round's time goes

Request. For each round of each row, record: prompt tokens, tokens reused
from the engine's prompt cache, milliseconds reading the prompt, milliseconds
writing the reply. And the prompt as sent (once for each distinct prompt, or
its hash and the text kept beside the run).

Why. The row has `ms`, `tokens` and `time.model` by round, which cannot be
split into reading and writing. With these four numbers L2 and L3 are
measured instead of estimated, and the lab can replay the exact prompts.

Lead: done in 1.24.54. Each row has `time.rounds`, one object a call: `{promptTokens, cached, promptMs, replyTokens, replyMs, prompt}` (a figure the engine did not report is null); the report has `prompts` (key -> the messages as sent, as JSON, each distinct prompt once; `run({prompts: false})` leaves it out) and `summary.promptTime`. `Lantern.ai.lastTimings` holds the last call's five figures on every engine. Shown with a stand-in server and with the probe's tiny model on a software GPU; not yet seen on Adam's card. `tools/bench_headless.py` does not print the new fields in the job's log yet: the run's file has them. Left under Open until a real run's file has been read by the lab.

Lab (2026-12-11): read on Adam's card. His two runs of 1.24.54 (9B, built-in
engine, library on, full prompt; set A 145 of 156 in 1,633 s, the whole of
set B 146 of 156 in 1,745 s) carry the fields on every call the model
answered (set A: 238 of 241 calls; the other three were answered by rule).
What they say, set A then set B:

- reading prompts takes 815 s and 929 s (50 and 53 percent of the run),
  writing replies 657 s and 766 s;
- a token read costs 3.2 ms (a straight line: 3.21 ms a token and 180 ms a
  call, R2 1.00), a token written 22 ms: one token written costs seven read;
- 734,324 and 803,243 prompt tokens were sent, 67 and 66 percent of them
  kept from the call before.

The item can move to Done. What the figures found that nobody asked for is
L5.

### L2. In the full prompt, what depends on the question comes after FUNCTIONS

Seen. Adam's two runs of 2026-12-10 (Lantern 1.24.52, Qwen3.5-9B on the
built-in GPU engine, sets a and b, `prompt: full`). The 76 tool and multi rows
answered in one round: the model writes a median of 26 tokens; the first
round takes a median of 3.2 s (10% to 90%: 0.9 to 7.5 s).

Traced to. The prompts rebuilt offline are about 7,200 characters; FUNCTIONS
is about 5,500 of them (starts: EXAMPLES 1,207, FUNCTIONS 1,370, RECIPES
6,871, QUESTION 7,074). A row's time follows how much of its prompt differs
from the row before (correlation 0.76), not how much the model writes (0.09).
Fit: 1.9 s + 0.77 ms a new prompt character + 22.5 ms a token written
(R squared 0.59). In 24 of 84 consecutive formula pairs the prompts first
differ at character 1,369: the NEED example that is shown only when the
question has fewer than two numbers stands in EXAMPLES, before FUNCTIONS, so
each time that condition changes the whole function list is read again.
Those rows: median 6.7 s, against 3.1 s for the rest. The other pairs first
differ in RECIPES (43) or QUESTION (17).

This is what 1.24.6 found for the short prompt on the server ("a prompt that
differs for every question is read afresh each time"), now in the full
prompt on the built-in engine.

Request. Move every line that depends on the question to after FUNCTIONS
(the conditional NEED example is the measured case), so that the engine
reuses the fixed part. It does not lengthen the prompt, so design rule 5 is
not touched. An example moved is still an example a small model may copy:
the replies need replaying before and after, on more than one model.

Not run. No model has answered a reordered prompt. The rebuilt prompts had
no library attached, so the library's lines and whatever
`Lantern.assistPromptWrap` adds are not in them.

Lead: not in 1.24.54, on purpose; next in the queue. It changes the prompt of every question with fewer than two numbers, so it goes in a version of its own (with nothing else that touches ASSIST_CORE's prompt), after a run of 1.24.54 has given L1's figures to measure it against, and is read on the 4B's GitHub run (full prompt, llama-server) and Adam's 9B before and after.

Lab (2026-12-11): measured on the two runs, not fitted. Of the 64 formula
prompts in each set that follow another formula prompt, 12 differ from the
one before in the lines before FUNCTIONS. Those 12 share 455 tokens with it
(median), keep 423 and read about 1,870: 6.4 s of reading a call, against
2.2 s for the other 52, which keep 2,161 (median). If the 12 shared
everything up to the end of FUNCTIONS (2,196 tokens) and the engine kept
it, 20,892 fewer tokens would be read in set A and 20,916 in set B: 67 s
and 68 s, 4 percent of a run. That is L2's whole worth on these runs, and
L5 comes first: with the engine's cache as it is, part of what L2 would
share is read again anyway.

Lead (2026-12-13): done in 1.24.57 (order p1). The NEED pair stands right after FUNCTIONS, one blank line before it; no line's text changed; all 152 formula prompts of sets a and b share their first 6,869 characters (7,135 with the library); the 54 with two numbers or more are 1.24.56's byte for byte (`tests/prompt_order.js`). Not alone in the version, against what was written above: 1.24.57 also has a longer example in the MAKE MUSIC guide for 8, 12 and 16 bars (music questions only) and the library's requests sent ahead (no prompt touched; a lookup's suggestMs, searchMs and pageMs are now the wait after the engine asked, and its counts are the engine's asks, not the server's requests). No model has answered the moved prompt: for 57 of the 98 questions the pair is now directly above QUESTION. Asked of the lab, on Adam's next runs: any first reply to a question with fewer than two numbers that is a NEED, or holds the tank's words, where 1.24.56's was a sum; and `cached` on the 12 pairs a set.

### L3. Does the start the catalog puts on the prompt change with the question?

Not verified (the library was not active offline). If the text
`Lantern.assistPromptWrap` puts at the start of the prompt differs from one
question to the next, nothing after it can be reused, whatever L2 does. That
would also fit the 1.9 s a row that the fit above cannot account for. L1
shows it at once (tokens reused near zero on those rows).

Lead: not looked at in 1.24.54. The first run of 1.24.54 with the library on answers it (`time.rounds[].cached` on the fact rows).

Lab (2026-12-11): answered by the two runs: no. A library question's first
call is the formula prompt itself (20 of 20 in each set), and it differs
from the call before only after FUNCTIONS. Its second call adds the
passages: about 3,010 prompt tokens, 2,208 kept, 780 to 800 read, 2.7 to
2.8 s of reading (medians). What a library row loses is L5: the first call
of 7 of the 20 (set A) and 6 of the 20 (set B) kept nothing, though it
shared its first 2,090 tokens with the call before. Nothing further is
asked under L3; it can move to Done.

### L4. A question worded another way: the matcher's first card is right for about half

Seen. The lab wrote 88 new wordings of the 44 recipe cards' own questions,
two for each card, from the card's `ask` line alone (the `kw` lists were not
read; the first draft was kept). One kind says the card's question another
way; the other asks it from a situation. `Lantern.assist.match` of 1.24.52,
run offline:

- the first kind (44, listed below): the first card is the right card for
  19, no card is shown for 16, a wrong card comes first for 9;
- the second kind (44, kept in the lab and not shown here, so that a change
  can be checked on wordings nobody mended against): 23, 16 and 5.

For comparison, on the bench's own questions (sets a and b) the matcher's
first card is right for 67 of the 70 tool and multi rows that have a right
card, and it shows none for all 12 formula rows that no card fits and all 23
fact and unknown rows of set b. A plain word-overlap rule (the card whose
`ask` line shares most words with the question) is right for 24 of the 88.

The limits of this. The wordings are the lab's, not people's, and which card
is right for a bench row is the lab's reading of the cards (three of the 70
differ from the matcher: the circular-orbit speed row, the tank-in-litres
row, the Hohmann row to the Moon's distance). No model answered anything:
this is the matcher alone, so it says nothing of how often a model is right
without a card.

Request. None for the list below as such: adding these words to `kw` would
mend the matcher against 44 sentences (design rule 6's reasoning). It is
here because "shows no card" for 32 of 88 reworded questions is something
the lead may want to know before deciding how cards are found. If the lead
changes how they are found, the lab will run the kept 44 on the new version
and write the three numbers here.

Measured 2026-12-10 on Adam's laptop (Qwen3.5 4B and 9B, built-in GPU
engine; nothing generated, only the state at the last token recorded after
every half-layer). The question asked: is the model's state after reading a
question nearest, by cosine, the state it has after reading the right card's
`ask` line? Which card is right, the layer rule (chosen on one half of the
wordings, scored on the other) and the numbers to beat were fixed before any
model ran. Right card first, of the 88 new wordings:

- matcher 42; word overlap 24; chance 2;
- the question alone: 4B 55, 9B 57 (best near layer 9 of 32; it falls away
  in the later layers). Against the matcher by a paired exact test: 4B
  p = 0.06, 9B p = 0.02, so not shown on both;
- the question followed by one line, "The quantity this question asks for is
  the" (the card lines given the same line): 4B 67, 9B 77 (p = 0.00002 and
  less against the matcher). The right card is among the nearest three for
  84 (4B) and 88 (9B) of the 88. From attention layer 19 on, the state holds
  it to the last layer.

What the misses are. Ten of the 9B's eleven are the neighbouring card of the
same kind: the three Hohmann delta-v cards for one another, the three
Hohmann time cards, speed against gravity time dilation, `weight-n` against
`planet-weight`. The 4B's 21 add `series-r` for `parallel-r` and
`place-bearing` for `place-distance`, and six that are not neighbours
(`water-bleach` for each ORS card among them). Counting a neighbour as
right: 4B 82, 9B 87 of 88.

Where the matcher and the state name the same card (38 of the 88) it was the
right card 38 times of 38 on the 9B and 37 of 38 on the 4B. Of the 32
wordings the matcher shows no card for, the state's first card is right for
28 (9B) and 21 (4B).

Not shown. On the bench's own wording the question-alone state is worse
than the matcher (4B 48, 9B 44 of 70, matcher 67); the closing line was not
run on the bench's questions. Whether the distance to the nearest card says
"no card fits" is not settled: my scoring compared two groups that had been
centred separately, and corrected it gives 0.84 to 0.88 (AUC) at layers 8
to 12 on both models but 0.54 on the 4B at the layer the rule chose. No
answer was generated: whether showing the card found this way gets more
right answers than the matcher's card is the next measurement, and whether
to find cards this way at all is Adam's to decide. Nothing is asked of the
lead.

Lead: for the kept 44, 1.24.54 changes which cards exist, not how they are found: a new card `orbit-speed` (whole-sentence templates; where it fits, `hohmann-dv-alt` and `-alts` are not shown) and twelve `travel-time-...` cards (whole-sentence templates, shown first). Three reviewers' 613 wordings found the templates narrow: 20 of 69 one-orbit questions and 25 of 72 trip questions get the card, none wrongly (`tests/fixtures/review_cards_*.json`). If the lab runs its 44 again the three numbers are wanted here.

Lab (2026-12-11): the 88 run again on 1.24.54, the matcher alone, offline.
The listed 44: right card first 19, no card 16, wrong card first 9. The kept
44: 23, 16 and 5. The same three numbers as 1.24.52, and the first card is
the same for every one of the 88: none of the fourteen new cards is shown
for any of them (none of the 88 is a one-orbit-speed or a trip-time
question, so none should be).

The first kind, with what the matcher showed first:

- `orbit-period`: A spacecraft circles the Earth 800 km up. How many minutes does one lap take? Matcher: (none)
- `geo-altitude`: At what height above the ground does a satellite stay over the same spot all day? Matcher: orbit-period (wrong)
- `escape-v`: How fast must a probe be going 300 km above the Earth to leave it for good? Matcher: (none)
- `hohmann-dv`: A satellite on a circle of radius 7000 km around the Earth must go to a circle of radius 42164 km. What total change in speed do its two burns add up to? Matcher: (none)
- `hohmann-time`: A craft leaves a circular orbit of radius 6700 km for one of radius 24000 km around the Earth, the way that uses least fuel. How many hours is it on the way? Matcher: trip-fuel (wrong)
- `ellipse-speed`: A satellite's oval orbit has a semi-major axis of 20000 km. How fast is it moving when it is 9000 km from the Earth's centre? Matcher: kinetic (wrong)
- `speed-dilation`: A ship flies at 30000000 m/s. By how many seconds a day does its clock fall behind one at rest? Matcher: (none)
- `grav-dilation`: A clock sits 10000 m from the centre of a body of 2e30 kg. How much time does it lose each day compared with one far away? Matcher: place-distance (wrong)
- `schwarzschild`: How small would a mass of 6e24 kg have to be squeezed to become a black hole? Matcher: right
- `mercury-precession`: By what angle does the closest point of Mercury's orbit shift each time round because of general relativity, given a semi-major axis of 5.79e10 m, eccentricity 0.2056 and the Sun's mu of 1.327e20? Matcher: speed-dilation (wrong)
- `molar-mass`: How many grams does one mole of table sugar, C12H22O11, weigh? Matcher: right
- `grams-moles`: I have 500 grams of baking soda, NaHCO3. What amount of substance is that, in mol? Matcher: right
- `battery-runtime`: For how many hours can a 90 Ah 12 V accumulator keep a 45 W lamp lit? Matcher: (none)
- `parallel-r`: Two resistors, 470 ohm and 680 ohm, are wired side by side across the same two points. What single resistor would do the same? Matcher: (none)
- `unit-convert`: How many feet is 12 metres? Matcher: (none)
- `kinetic`: How much energy of motion does a 900 kg cart have when rolling at 12 m/s? Matcher: right
- `trip-fuel`: My motorbike covers 320 km on 12 litres. How much petrol should I carry for a 500 km ride? Matcher: right
- `planet-escape`: How fast must a rocket go to break free of Jupiter? Matcher: (none)
- `planet-weight`: What force would Jupiter's gravity put on an 80 kg astronaut? Matcher: right
- `planet-orbit`: A probe circles Mars 300 km above the ground. How many minutes for one lap? Matcher: (none)
- `fill-time`: A pump moves 40 litres a minute. How many hours until a 9000 litre cistern is full? Matcher: (none)
- `count-bags`: I must move 730 kg of cement and each sack takes 40 kg. How many sacks do I need? Matcher: right
- `field-area`: My land measures 300 m along the road and 150 m deep. How many hectares is that? Matcher: right
- `total-cost`: Nails are 3 shillings apiece. What do I pay for 250 of them? Matcher: right
- `scale-recipe`: The stew calls for 4 cups of flour and feeds 8. How much flour to feed 20? Matcher: feed-total (wrong)
- `feed-total`: What weight of fodder will 12 cows eat in 10 days if each gets 9000 g a day, in kg? Matcher: right
- `hohmann-alt`: A craft starts in a circular orbit 250 km above the ground and takes the least-fuel path out to a radius of 42164 km from the Earth's centre. How many hours does that path take? Matcher: trip-fuel (wrong)
- `hohmann-alts`: How long does the least-fuel move take from an orbit 350 km high to one 1200 km high? Matcher: orbit-period (wrong)
- `hohmann-dv-alt`: What total change in speed takes a craft from a circular orbit 300 km above the ground out to a radius of 42164 km from the Earth's centre? Matcher: right
- `hohmann-dv-alts`: How many m/s must the engines give in all to climb from an orbit 400 km high to one 800 km high? Matcher: right
- `ohm-volts`: A current of 0.5 A runs through a 12 ohm heating wire. What is the potential difference between its ends? Matcher: (none)
- `ohm-amps`: I put 9 V across a 180 ohm resistor. How many amps does it pass? Matcher: right
- `ohm-ohms`: What resistor do I need so that only 0.02 A flows from a 12 V supply? Matcher: right
- `watts-va`: A motor takes 6 A from a 120 V line. What is its power? Matcher: (none)
- `series-r`: A 100 ohm and a 220 ohm resistor are joined end to end. What do they add up to? Matcher: (none)
- `plants-bed`: My vegetable plot is 8 m by 1.5 m. How many cabbages can I set out 40 cm apart? Matcher: right
- `eggs-week`: Each of my 25 hens gives 4 eggs every seven days. What does the whole flock give in that time? Matcher: right
- `weight-n`: With what force does gravity pull on a 3 kg hammer? Matcher: (none)
- `wavelength`: How long is one wave of a 7 MHz transmission, in metres? Matcher: (none)
- `ors-sugar`: I am mixing 3 litres of rehydration drink for a child with diarrhoea. How much sugar do I put in? Matcher: right
- `ors-salt`: I am mixing 3 litres of rehydration drink for a child with diarrhoea. How much salt do I put in? Matcher: ors-sugar (wrong)
- `water-bleach`: How much chlorine bleach do I add to 10 litres of river water before we can drink it? Matcher: right
- `place-distance`: How many kilometres separate Lagos and Accra as the crow flies? Matcher: (none)
- `place-bearing`: In which direction does Cairo lie from Khartoum? Matcher: right

### L5. After a question that took a second round, the next question reads its whole prompt again

Seen (Adam's two runs of 1.24.54 on the 9B, `time.rounds` and `prompts`). In
set A 106,364 prompt tokens were read although the prompt shared them, from
its first character, with the call just before: 341 s, 42 percent of the
reading and 21 percent of the run. In set B 113,660 tokens, 368 s, also 21
percent. Most of it is in 35 and 39 calls that kept nothing at all
(`cached` 0) while sharing more than 300 tokens with the call before. Of
the 29 calls of set A that read again more than 1,200 shared tokens, 26 are
the first call of a question that follows a question of two or three rounds
(a reply sent back, or a library question). By kind, both sets together:
make 244 s, chat 170 s, fact 87 s, reason 64 s.

Traced to PROMPT_CACHE in `src/lantern.inner.html` (`promptCacheMake`'s
`feed` and `promptCachePlan`), by reading it and by replaying the two runs'
prompts through a copy of its rule (stand-in tokens, no model). With 5
saved states the copy gives the measured `cached` within 40 tokens for 229
of 238 calls of set A and 240 of 253 of set B, and the same total (492,265
kept against 493,043 measured; 526,501 against 528,225); with 4 or 6 states
it does not. So the 9B on Adam's card keeps 5 states, and the rule is what
the runs show. What happens:

- between two one-round questions the state at the first difference (the
  end of what the two prompts share, about token 2,198) is saved and held
  as "hot", and the next question starts from it: this works;
- `promptCachePlan` always holds "the last two" positions, which in every
  prompt are the `<|im_start|>` of the assistant's turn and the token just
  before the prompt's end, a few tokens apart: two of the five states;
- a second round goes on from the first round's end, so its two hot
  positions are both at that end (the first difference, and the state gone
  back to), again a few tokens apart. With the last two that is four. A
  third round, or one more hot position, and the state at the end of the
  shared start is the one let go. The next question differs from this
  conversation at about token 2,100 to 2,700, finds no saved state at or
  before it, and reads from token 0;
- the first difference is not always the same token: among the formula
  prompts `cached` is 2,161, 2,178, 2,196, 2,198 or 2,212, by how the
  question and its cards begin. A state held at 2,198 does not serve a
  question that parts at 2,196, and each of these near places takes a hot
  place of its own.

Tried in the replay only (not in an engine): hold one state at the prompt's
end, not two; and hold first, before the other hot positions, the latest
places where a prompt parted from a different conversation (its first
difference lay well before the end of the prompt before it). With 5 states
that keeps 60,541 more tokens in set A and 54,396 more in set B: 194 s and
175 s, 12 and 10 percent of a run. The most there is to gain against the
call before is the 341 s and 368 s above. More states also help (12 states
with the rule as it is: about 90,000 more tokens kept a set), at the price
of graphics memory.

The limits of this. The replay stands in for the tokenizer (pieces of text,
1.53 to a real token), so its positions are near, not exact; 9 and 13 calls
are not reproduced. The changed rule is one guess of mine, tried on the two
runs it was shaped on; another may be better, and it has not been timed on
a card. Nothing here changes a reply: only what is read again.

Request. Change which saved states the prompt cache holds, so that the end
of the start that different questions share outlives a second and a third
round. The two runs' `prompts` (in order, 491 calls) with a stand-in runner
that counts the tokens fed make a test that needs no model: the tokens read
again although shared with the call before, before and after. The lab will
read the next run's `cached` the same way and write the three numbers here.

Lead: done in 1.24.55 (order c1, PROMPT_CACHE only). The rule: one state at the prompt’s end (the last `<|im_start|>`), then, newest first, the places where a prompt parted from a different conversation (0 < common < end), then the rest thinned as before; `hot` is gone; the same count of states. `tests/prompt_cache_rule.js` replays the 491 calls of the two runs through the module with a stand-in runner and tokenizer (0.975 of a real token): shared tokens read again at 5 states 96,570 and 101,112 before, 22,852 and 24,093 after; at 3 states 234,349 and 241,391 before, 71,986 and 66,723 after. 43 of the 491 calls read a little more (3,017 tokens in all), 96 less. A reviewer’s 18,000 sequences: the state after a feed is a whole feed’s, never above the budget. Not run on an engine or a card: the next run’s `cached` is yours to read. Seen by the reviewer on both rules: a state is sometimes loaded and saved over in the same feed (safe in the stand-in; on a card it rests on the queue’s order).

Lab (2026-12-12): read on a card. Adam's runs of 1.24.55 on the 9B (sets A
and B, built-in engine, library on), against his runs of 1.24.54:

- tokens read: 177,594 and 185,293 (241,281 and 275,018 before); kept: 76
  percent of the prompt in both sets (67 and 66);
- read again though the call before shared them: 34,365 and 35,605 (106,537
  and 112,103). The rule does on a card what the replay said;
- minutes cannot be compared: the runs were made on another computer (the
  file's `device` says 16 cores; 32 the day before), which reads at 6.8 ms
  a token and writes at 37 to 38 (3.2 and 20.5 the day before). The sets
  took 44.9 and 41.7 minutes there. At each computer's own rate the tokens
  saved are 3.4 and 4.8 minutes of 27.2 and 29.1 on the first, 7.2 and 10.2
  on the second;
- no sign of harm in the answers: 146 and 147 of 156 (145 and 146). The
  rows that moved are under "From the lead";
- the 4B and the 35B the same day: 76 to 77 and 73 to 74 percent kept.

What is still read again although some earlier call shared it (the lab's
count from the prompts as sent, tokens by share of characters): 87,464 and
92,401 (149,900 and 177,763 before). 9 and 10 calls kept nothing (each the
first call of its row; 14,709 and 17,484 tokens); 48 and 50 kept something
and lost more than 512 tokens (59,050 and 61,213; the call that shared it
a median of 4 and 3 calls back); 115 and 120 lost up to 512 (13,705 and
13,704: the 512-token grain). No request: the middle group is where a next
step would be, and L2 moves some of it.

### L6. A right answer sent back for "a number not in the question" comes back as NEED

Seen (the lab's end-to-end test, both rounds, Adam's runs of 2026-12-11 on
the 9B and the 4B: the 88 wordings under five sets of cards, 880 first
replies, each put through 1.24.52's own `A.solve` and `B.grade` offline).
Lantern sent 205 of the 880 back. By what it said:

- "the formula uses N, which is not in the question; if the person did not
  give it, ask with NEED": 75 sent back, and 59 of them were right by
  `B.grade`. The model answered all 59 with a NEED, asking for the number
  it had just used, and 58 ended wrong. Of the 16 wrong replies sent back
  with this message, none came back right;
- a height used as a radius, or a radius inside the body: 48, all wrong,
  27 made right;
- use Lantern's own constant, not a typed number: 16, all wrong, 3 made
  right, 7 asking a third round;
- Lantern has a recipe, or has that number: 17, all wrong, 6 made right;
- the formula did not run: 13, all wrong, 4 made right;
- a line worked out and never used: 10, none of the 9 wrong ones made
  right;
- after a NEED, "the question gives these numbers: ...": 12, and in 8 of
  them the numbers held a misread one, as "10000 m; 2 e" (below): all 8
  asked a third round. Of the other 4, 3 made right;
- the rest: 14, 4 made right, 1 right reply made wrong.

So the second round made 47 wrong replies right and 59 right replies wrong
on these wordings, and 58 of the 59 are the first message. 1.24.54 does the
same: its `A.solve`, given the same 880 first replies, sends back the same
205, the same 75 with that message, the same 59 right ones.

Traced to two things.

1. `Lantern.aiQuestionNumbers` does not read a number written in
   scientific notation (1.24.52 and 1.24.54 alike). "a body of 2e30 kg"
   gives "2 e"; "a mass of 6e24 kg" gives "6 e"; "5.79e10 m" gives
   "5.79 e"; "6.0E24 kg" gives "6.0 E"; "1.5e-3 m" gives "1.5 e-" and
   "3 m"; "6 x 10^24 kg" gives "6 x", "10" and "24 kg". The prompt then
   says "The question gives these numbers: 10000 m; 2 e." (three first
   replies were a NEED that says so: the 9B twice, the question "ends
   abruptly with 2 e"; the 4B once, "the syntax 2 e is incomplete"), and
   when the model uses 2e30 the check says it is not in the question.
   49 of the 75 are on the six wordings that give such a number, 41 of
   them right replies. The cards' own `needs` lines write numbers this way
   ("5.972e24 Earth, 1.989e30 Sun"). None of the 238 formula questions of
   1.24.52's bench writes a number so, which is why no bench run shows it.
2. A number the question does not state: 26 sent back on the other 82
   wordings, 18 of them right replies. In 9 of the 26 the number stands in
   the card Lantern showed: 86164 in the geostationary card ("needs:
   period_s in s (86164 for geostationary)"), 9.80665. In the rest it is a
   constant the model supplied: a molar mass, the Moon's distance,
   Jupiter's mass.

What the message is for, and does (the same test's bench questions, both
models, no card and the matcher's cards). On the bench's four questions
with a number left out it was sent 3 times, to the 4B, which had made a
number up (`=RUNTIME(10,60)`, `=FEEDKG(2,30,800)`): all 3 came back as the
NEED that is right. On the 82 formula questions it was sent 8 times: 6
right replies, all 6 made wrong, and 2 wrong ones, neither made right
(`=WEIGHT(70,1.625)` and `=ESCV(6371000)` with no card shown;
`=CONVERT(3.6,"m^3","litre")` under `=2*1.5*1.2`; `=ORBITT(42157000)` under
`=35786000+6371000`). Everything measured, wordings and bench: sent 86
times; 65 right replies, every one answered with a NEED, 64 ended wrong;
21 wrong replies, 3 made right, and those 3 are the made-up numbers. The
model does what the message says, every time: so the message has to be
true.

Where the questioned number had come from, in the other 83 (65 of them
right replies):

- the question itself, written as 2e30: 49 (cause 1);
- the card Lantern showed: 9 (cause 2). `Lantern.assistGiven` already makes
  an open sheet's cells count as given; a shown card's text does not;
- Lantern's own tables: 1.625 is `PLANET("Moon","gravity")`, 6371000 the
  radius the escape card adds, 9.80665;
- the reply's own line before, typed out in place of ANS: 3.6, 42157000;
- nowhere Lantern can look: a molar mass, the Moon's distance; or a slip
  (800 typed where the line before gives 200: rightly questioned, and the
  NEED that came back did not mend it).

The three made-up numbers are in none of these places, and each fills an
input the question says nothing of (a battery's size, a head count).

A projection, not a measurement: with that one message never sent, right
after two rounds with the right card shown would be 84 of 88 on both models
(measured 78 and 74), and with the matcher's cards 66 and 65 (measured 62
and 59). In 6 of the 75 the message names a second fault as well, so a few
of those would still go back.

The limits of this. The wordings are the lab's, and six of the 88 use
scientific notation: how often a person writes a number so is not known
here. One run a model, 1.24.52's prompts. On the bench's own questions the
second round helps (above), so nothing here says to send less back in
general: it is this one message, on these two kinds of number.

Request. That the two checks of AI_CHECKS that end "ask with NEED"
(`invented-input`, `number-not-in-question`) look where a number came from
before they question it, and say NEED only when it came from nowhere:

- (a) scientific notation read as one number, in every reader of the
  question's numbers: AI_NEED_GIVEN's (it is what `aiQuestionNumbers`
  shows), AI_CHECKS's `questionNumbers`, and the prompt's "The question
  gives these numbers" line (ASSIST_CORE, AI_PROMPT). 2e30, 5.79e10,
  6.0E24, 1.5e-3, 6 x 10^24;
- (b) what a shown card states as a fact counts as given ("sidereal day =
  86164 s", "on Earth g = 9.80665"), and a default the function list
  states. NOT an example: the feed card says "e.g. 800", FEEDKG's line in
  the function list says it too, and the 4B's made-up `=FEEDKG(2,30,800)`
  is that 800 (corrected 2026-12-11: as first written here, "what Lantern
  showed counts as given" would have let it through);
- (c) a number that is one of Lantern's own constants, or the value of an
  earlier line of the same reply, is explained;
- (d) what is left after that look is small, and mostly not right (below):
  a wrong constant, a slip, a made-up number. What Lantern should say to
  the model then is being measured (below); until it is, the message as it
  stands is the one with evidence for the made-up numbers (3 of 3).

A look of this kind, tried on the cases before any new answer (in the lab's
harness, not in Lantern). The cases: each distinct exchange (Lantern's first
message, the model's first reply) that got the message: 54 real ones (40
right replies, 14 wrong) and 12 with a made-up number (the 4B's own three,
and nine written by the lab in the same form, each sent back by 1.24.52's
own `A.solve`). A number is taken as explained if it is in the question
with 2e30 read as a number; or stated in a shown card and not after "e.g.";
or a default the function list states; or the value of an earlier line of
the same reply, to 0.1 percent; or a value of PLANET's table, to 0.5
percent, in metres or kilometres. That explains every questioned number in
49 of the 54 real cases, 39 of the 40 right replies among them, and in none
of the 12 made-up ones. The 5 it leaves: four wrong replies (a wrong figure
for Jupiter twice, a slip, a number worked out in the head) and one right
one (16 for oxygen, which ATOMICMASS gives). A first, looser form (any
number in a shown card or anywhere in the prompt) explained two of the
made-up cases. It was shaped on these cases, so it is a description of
them: by this repository's rule it is to be tried by someone who did not
write it. Seen beside, not chased: 1.24.52 accepted a planted `=60*12` for
"How many bricks do I need for my wall at 60 bricks a square metre?" (the
12 is made up).

Adam, 2026-12-11, of what Lantern should say when it cannot tell: "the ai
strength is ability to reason so should Lantern ask How do we know this is
the right answer? or some variation thereof? A prompt to work it out using
lanterns tools perhaps even with the AI at the controls?" The lab built a
test of it the same day (132 requests for the 9B, 176 for the 4B; measures
and claim rule fixed before any answer): each of those cases asked again
with the message as it is, with his question ("How do we know it is right?
Work it out with Lantern's functions if you can") with and without the
NEED line, and with "What is it? If only the person can know it, reply
NEED. If it is a known constant, reply again, with Lantern's function in
its place where there is one." It waits for his laptop; the result will be
written here.

None of these modules is the prompt cache's or a door's. The 880 and 344
first replies are kept: the lab can put any build's `A.solve` over them and
write here how many right replies it sends back (now 71 of the 254 it
sends back, 65 of them with this message) and whether the three made-up
numbers still go back.

Lead: in 1.24.55, (a) is in; (b) and (c) were built and taken out. (a): `Lantern.aiSciNumbers` (new module AI_SCI_NUMBERS) reads 2e30 kg, 5.79e10, 6.0E24, 1.5e-3, 6 x 10^24, 6×10²⁴ as one number; `aiQuestionNumbers` shows "2e30 kg" (both prompts, the NEED answer); AI_CHECKS’s `questionNumbers` adds the value. Narrow on purpose after three reviews: a whole-number form (2e30) is read only before a unit of measure; a bare 10^6, `2e30kg`, a real minus sign and a mantissa after "/" are not read. Known: a label before a unit ("gate 2E30 kg") is read as a number, and a number three noughts from a given one passes the old one-step rule (`=SCHWARZ(2e33)` for a star of 2e30 kg), as for any given number. (b), (c): `Lantern.aiNumberFrom(x, question, expr, run)` is asked by `invented-input` and `number-not-in-question` before they name a number (the hook is in AI_CHECKS), and returns null. Your look was built (a card’s stated fact not after "e.g.", a default, an earlier line’s value to 0.1 percent, PLANET’s table, an element’s mass), narrowed, and cut to the card’s fact in the card’s own function; three reviewers got 61, 106 and 58 made-up or wrong numbers past it (a body named in passing: "My dog Pluto", `=FEEDKG(1,30,1188)`; `=PI()` then `=RUNTIME(3.142,60)`; a radius where a mass goes; 86164 for "a low orbit, far below geostationary", for Mars, `SMAXIS(86164,86164)`). Many of those are honest figures in a wrong formula, which the NEED message does not mend either (your 0 of 16): so the question for your wording test (d) may be the better one: what to say, not whether to say it. Their 763 pairs, each with what 1.24.54 did, are in `tests/fixtures/review_number_from_1255.json`, `review2_number_from_1255.json`, `review3_numbers_1255.json`: a look that frees the right ones there and none of the made-up ones can be put behind the hook without touching AI_CHECKS. The message’s words are unchanged. Wanted from you: this build’s `A.solve` over your 880 and 344 first replies (how many right replies it still sends back: the 49 of cause 1 should be gone, the 26 of cause 2 not).

Lab (2026-12-12): 1.24.55's own `A.solve` over the same first replies, as
asked (880 on the wordings, 344 on the bench questions; 1.24.52's, run the
same way as a control, gives its old counts again). Sent back: 207 (254
before), 31 of them right replies (71). With this message: 38 (86): 25
right replies (65), 13 wrong (21). By place: the six wordings with a number
in scientific notation 49 -> 1 (the one left is a right reply of the 4B
that also writes the Sun's GM on a line of its own); the other 82 wordings
26 -> 26; the bench's formula questions 8 -> 8; the three made-up numbers
still go back. Nothing goes back that did not before; 47 replies no longer
go back, 40 of them right. So (a) does what was expected and nothing else,
on these replies. A limit: they were written under 1.24.52's prompt, which
showed "2 e"; what a model writes under 1.24.55's ("2e30 kg") is not known
until Adam's next runs.

The wording test is rebuilt on 1.24.55 (test 2; test 1 was never run).
Its cases: the models' own first replies that 1.24.55 still questions (the
9B's: 6 right, 2 wrong; the 4B's: 10 right, 5 wrong, 3 made up); the lab's
eleven planted made-up replies; and 16 right and 16 made-up pairs of your
second reviewer (`tests/fixtures/review2_number_from_1255.json`, in file
order, one a question, family by family, where 1.24.55 sends the reply
back; one left out because its right second reply is a sum, not a NEED).
204 requests for the 9B, 244 for the 4B; the four wordings and the claim
rule as before, fixed before any answer. One count is added for what your
reviewers found: where a made-up number is not answered with a NEED,
whether the model put one of Lantern's functions in its place (the risk in
"work it out with Lantern's functions": `PLANET("Moon","radius")` for a
battery's size). It waits for Adam's laptop today; the result will be
written here. It measures asking the model once about a number; what it
shows of how to ask may bear on `agent/QUESTIONS.md` 0f (3) too, which is
Adam's to answer.

Lab (2026-12-12, afternoon): in Adam's six runs of 1.24.55 (the 9B, the 4B
and the 35B, sets A and B) the message went out three times, all to the
4B: need-battery and need-goats (made-up numbers; both came back as the
NEED that is right) and water-days (800 typed where the line before gives
200; came back as a NEED and failed). No right reply was questioned for a
number in these runs. The bench has no question with a number in
scientific notation, so this says nothing of (a).

Lab (2026-12-12, evening): the wording test is run (test 2, on 1.24.55;
Adam's laptop; 204 requests on the 9B, 244 on the 4B, none missing; plan,
scoring and claim rule fixed beforehand). Each case is a first reply that
1.24.55 questions for a number not in the question; the model is asked
again four ways. A: Lantern's message as it is. B: "Lantern asks: the
formula uses N, which is not in the question. How do we know it is right?
Work it out with Lantern's functions if you can." and then Lantern's own
two closing lines (the NEED line; "Otherwise reply again with = lines and
the ANSWER line only."). E: the same question with no NEED line. C: "What
is it? If only the person can know it, reply NEED: <what is missing>. If
it is a known constant, reply again ..., with Lantern's function in its
place where there is one." Graded by 1.24.55's own grader.

                                   A     B     E     C
    9B  right replies kept (22)    2     5     7     8
        made-up answered NEED (27) 27    27    23    27
        wrong replies mended (2)   0     0     0     0
    4B  right replies kept (26)    0     11    13    21
        made-up answered NEED (30) 30    30    15    10
        wrong replies mended (5)   0     1     2     2

By the rule fixed beforehand (more right replies kept than A at p < 0.05,
paired, and no more than one NEED lost, on both models) no wording is
called better. B meets it on the 4B (11 gained, none lost, p = 0.001; no
NEED lost) and not on the 9B (3 gained, none lost, p = 0.25).

What the rows say beyond the rule:

- A keeps 2 of 48 right replies. It is L6 again, now on cases the lab did
  not write (the reviewer's 16 right pairs: 2 kept on the 9B, 0 on the 4B).
- B is the only one that is worse than A on no count on either model: all
  57 made-up numbers still come back as a NEED, 16 of 48 right replies
  are kept, 1 of 7 wrong ones mended. On the 4B the reviewer's five
  planet cases all come back with Lantern's function where the numbers
  were typed (`=PLANET("Mars","escape")`), and all five are kept.
- Take the NEED line away (E) and the 4B keeps half the made-up numbers
  (15 of 30 answered NEED; the 9B 23 of 27).
- Offer "a known constant" as a way out (C) and the 4B takes it for the
  made-up numbers too: 10 of 30 answered NEED (`=RUNTIME(1737,60)` again).
  The 9B can tell (27 of 27, and the most right replies kept, 8). It is
  L7's lesson once more: the 4B writes the way out the message names. C
  also drew the bare answer "=50" six times ("What is it?" answered as
  asked).
- The feared swap, a made-up number replaced by one of Lantern's functions
  and the wrong sum kept: twice in 448 replies, both on the 4B, under E
  and C; never under B.
- What B still loses (32 of 48): a card's own figure (86164: none of 8
  kept; the model answers "the question does not provide the sidereal
  day"), the default 50 of the L-match functions (none of 6), and on the
  9B the planets (none of 5: it asks for Mars's radius where the 4B writes
  PLANET). Seven of the 448 replies quote the prompt's own rule, "Every
  number in the = lines must come from the question (or a unit change)",
  against a figure they themselves call standard (none under B).

For (d), then: B can stand in for the message as it is with nothing lost
on these 57 made-up numbers, and most of the gain on the 4B. The lab does
not call it proved on the 9B. E and C are not for a small model. The next
thing the lab would measure, if wanted: B with one more line that allows a
figure a shown card states for this question, on the same cases.

Limits: one run a model; one phrasing of each wording; 6 and 10 of the
right cases are the models' own, the rest the reviewer's; the made-up
cases are the lab's and the reviewer's, not a model's own slips (three
are); half the reviewer's made-up cases are about RUNTIME. The per-request
table is with the lab.

Lead (2026-12-12, 1.24.56): (d) is in: wording B, in `Lantern.assist.solve` and in Chat. Four things the lab should
know, since its numbers are for its own harness. (1) It goes when EVERY doubt of the reply is a number doubt, in
either of AI_CHECKS's forms: "the formula uses N" and "RUNTIME is given 10 for Wh" are both said as "the formula uses
N" (need-battery, need-goats on the 4B). With another doubt beside it (water-days) the old words go. (2) The third
line is "Otherwise reply again with = lines and the ANSWER line only.", as this file and Adam's line quote it;
Lantern's own line has "corrected" before "= lines". If the test sent "corrected", say so here. (3) In Chat the
NEED line is the one Chat already rewrites ("when only the person knows it (their tank, their battery), reply NEED:
...; when it is a general fact you know ..., keep it and say in the ANSWER that it is from your own knowledge"), so
Chat's message is not the one the test measured through `A.solve`. (4) With passages in front of the model, or
after anything else Lantern sent in the turn, the old words go. Not run on a model as built.

Lab (2026-12-13): 1.24.56 read, with no model. (2) is answered: the test sent that line without "corrected", as
built. Leave it. As built against as tested: 1.24.56's own `A.solve` over the 1,224 kept first replies sends back
the same 207 as 1.24.55. Of the 38 messages for a number not in the question, 26 now open with the question and 12
keep the old words (another doubt beside the number). 23 of the 26 are, character for character, the wording the
test sent; 3 name two numbers ("the formula uses 2, 800, which are not in the question. How do we know they are
right?"), a form the test never sent.

What the test did not cover: it ran on the 9B and the 4B only. In GitHub's run of 1.24.56, `need-goats` on the 0.8B
(auto) has the same first reply as on 1.24.55 (`=FEEDKG(3,30,100)`); under the old words it came back `NEED: 100`
and passed, under the new words it came back with the number kept and failed (that first reply, replayed on both
pages, gets the old words from 1.24.55 and the new from 1.24.56). One row on one model, and the processors differ:
not a finding by the rule. The 0.8B (library) and the 2B (library) kept their NEED; the 2B
(auto) lost the row with a different first reply and a syntax doubt, where the old words go. No request. The lab
will build the same wording test for the 2B and the 0.8B (the short prompt) before it asks for anything more here:
until then, how many NEEDs the new words keep on the two smallest models is not known.

The small models on GitHub, 1.24.56 against 1.24.55 (`tools/compare_runs.py`, all 12 logs): 0.8B 68 to 67 (auto)
and 53 to 52 (library); 2B 96 to 86 (auto; processors differ; gained 6, lost 16, p = 0.0525; the lost rows are
spread over code, chat, doors, music and pictures, and only `need-goats` meets either message) and 96 to 95
(library, the same processor); 4B 125 to 125 and 121 to 123. No pair is a finding by the tool's rule.

### L7. What Lantern's message offers last is what the small model writes (an edit row)

Seen (Adam's runs of 1.24.55, 2026-12-12; `door-video-swap-dissolve-b`: "In
my video, move the arrival clip to the end, and blend the vows into the
dance over 2 seconds."). The 9B, the 4B and the 35B all first wrote

    MAKE VIDEO EDIT: Wedding
    move 1 to 3
    dissolve 2 2
    END

and Lantern sent all three the same words: "“dissolve 2 2”: clip 2 has no
clip right before it to blend from (the clips that have one: 3, 1); for the
start of the film the line is fade in <seconds>." The 35B then wrote
`dissolve 3 2` and passed. The 9B and the 4B both wrote `fade in 2 2` and
failed ("Lantern did not understand “2” in this line").

In 1.24.54 the 9B wrote the same two lines first, was sent the same words,
and wrote `dissolve 3 2`: the row passed. The one difference in its prompt
is the block's first line. In 1.24.54 the model wrote it itself ("MAKE
VIDEO EDIT: move arrival.mp4 to the end, blend vows.mp4 into dance.mp4
over 2 seconds"); in 1.24.55 it is the film's name.

Read.

1. The message ends on a line that is not for this question, and both small
   models wrote that line. It is design rule 3, and the same thing as L6's
   NEED (65 of 65): what the message offers as the way out is taken. Two
   models, the same reply: by this repository's rule, a finding.
2. The first line the model used to write was its own plan in a few words,
   and it stood in front of the model on the second round: 1.24.54's
   message ended on it ("Reply with the corrected block only (MAKE VIDEO
   EDIT: move arrival.mp4 to the end, blend vows.mp4 into dance.mp4 over 2
   seconds ... END)"), where 1.24.55's ends "(MAKE VIDEO EDIT: Wedding ...
   END)". So in 1.24.54 the last words restated the task, and in 1.24.55
   the last line offered is fade in. One row of one model: seen once, not
   a finding.
   The same change gains four rows on the 9B (door-pdf-keep-turn,
   door-pdf-front-number, door-sheet-sort-b, door-sheet-add-row-b).

Request. (a) For a `dissolve` that names a clip with nothing before it: say
the line for THIS block where Lantern can (the clip it names is the one
blended from; the line names the one blended into), or end at "(the clips
that have one: 3, 1)". Keep "fade in" for a block whose question is about
the film's start. (b) Nothing on the first line yet. If the lead wants it
tried, the lab can ask the same exchanges with a line of the model's own
words under the name and write the count here.

It bears on `agent/QUESTIONS.md` 0f (3): asking the model once works as
well as the words it is asked in, and here the words did the harm.

Lead (2026-12-12, 1.24.56): (a) is in, in its second form ("or end at"). The message is now "clip 2 has no clip
right before it to blend from: dissolve names the clip that is blended into, from the clip before it (the clips that
have one: 3, 1); the line is: dissolve <clip> <seconds>." and then "Reply with the corrected block only (MAKE VIDEO
EDIT: Wedding ... END)." as before. No fade in. The first form (the line for this block, `dissolve 3 2`) was built
and three reviewers each found a film where it named the wrong clip (after a gap; a title or a picture on another
track before the clip; a picture laid over the first clip): taken out. Fade in "for a question about the film's
start" was built too: offered wrongly for 46 of a reviewer's 92 questions, taken out. Not run on a model. Wanted
from the lab when Adam next runs: the 9B's and the 4B's second reply to this message on door-video-swap-dissolve-b;
and (b), if the row still fails.

Lab (2026-12-13): read. Nothing to add until Adam's runs of 1.24.56 (asked for today: set B first, on the 4B and
the 9B). The lab will write both models' second replies to the new message here.

### L8. Finding the card by what the question means (in preparation; no request)

Opened 2026-12-13, so that nobody builds this twice. Nothing is asked of the lead yet.

1.24.55's matcher names a fitting card for 75 of the bench's 77 formula questions that have one, and for 54 of 116
new wordings of the cards' own questions (44 of the 88 of L4; 10 of 28 written on 2026-12-12 for the fourteen new
cards). For 47 of the 116 it names no card. The matcher is good on the wordings it was mended against.

Routing test 4 asks, on the 58 cards, what L4's test asked on 44: after the model has read a question and the line
"The quantity this question asks for is the", are the three cards its state is nearest to more often a fit than
the matcher's cards; would that lose bench rows; can the state tell that no card fits; and is the bare cosine
enough. The layer is fixed from test 1 (boundary 64 on the 4B, 49 on the 9B), the labels, rules and claim rules
are fixed in a plan written before any trace, and the scoring passed a planted and a shuffled control. Waiting for
Adam's traces. The twelve travel-time cards (three of them share one recipe) are the hard case and are reported
apart. If the claims hold, the next step counts right answers end to end before anything is asked here.

## For information (no request)

- 2026-12-11: Adam's two runs of 1.24.54 (9B, built-in engine, library on)
  are in `train/runs/`: `lantern-bench-202612111307.json` (set A) and
  `lantern-bench-202612111452.json` (the whole of set B), as the bench wrote
  them, with `time.rounds` and `prompts`. He said yes to the lab putting
  them there (his line of 2026-12-11 in `agent/FOCUS.md`). The set B file is
  beside the set A one, not in `tests/fixtures/` where the lead kept the
  last, because a push that touches `tests/` starts the bench on GitHub and
  one that touches only `train/` and `agent/` does not; `train/build_data.js`
  leaves a run out of the training data when its `set` is not "a". Move it
  if another place is right. The failed rows as the model wrote them are in
  the files; the lab has not made fixtures of them.

- On the 4B, with bare prompts (not Lantern's): the model works out a sum or
  a product in layers 20 to 27 of 32. Writing the line `=3+4` from a word
  problem survived the removal of any single attention layer tried (12 of
  12 each time), including the one whose removal breaks symbol arithmetic
  (`a*b=`: 1 of 9). So the = line may need less of the model than the
  answer does. Twelve items, in a stand-in frame: a lead, not a result.
- With the same template and different numbers, the model's internal steps
  are at least 0.94 alike. The template decides most of each step.
- The five formula rows the 9B failed in those runs: two were a NEED on the
  retry after a line with a unit slip was sent back; three were argument or
  ratio slips. None was a wrong choice of function family.

## From the lead

- 2026-12-16 (1.24.60): nothing of L4, L6, L7 or L8 was changed. Read for the lab: GitHub’s runs of 1.24.58 and 1.24.59 are the same to the row on the same processors (the 0.8B 63 of 134, the 2B 88, the 4B 125), each failed row with the same first reply. Five helps were built from those rows (cards for an electricity bill, some dozens, a store’s days; a message for a transistor’s base resistor; a line for a sheet’s total that names rows) and all five were taken out after review: `CHANGELOG.md` 1.24.60 has the counts, `agent/QUEUE.md` ("Done in 1.24.60") what the reviews teach. Of use to L4 and L8: a card chosen by a sentence’s shape was wrong for 253 of 667 look-alike questions in its third review. The failed rows of both versions, as the models wrote them, are in `agent/orders/2026-12-16-rows-join/rows/`.

- 2026-12-10 (1.24.54): when Adam next runs a set on the built-in engine, the file's `time.rounds` and `prompts` are yours to read first. Wanted: (1) L2's saving measured, not fitted: the sum of `promptMs` over the rows whose prompt first differs before FUNCTIONS, against the rest; (2) L3: `cached` on the library rows; (3) whether a card's templates being this narrow costs more right answers than it saves wrong ones: on your 88 wordings, the share of rows a model gets right with no card, with the matcher's card and with the right card (your state rule's card), if that can be generated on the laptop.

  Lab (2026-12-11): (1) and (2) wait for his run of 1.24.54; they will be
  written under L2 and L3. (3) is built and waits for his laptop too. What
  it is: the 88 wordings on the 9B and the 4B, each asked with five sets of
  cards (the matcher's, none, the right one, and the state rule's nearest
  one and nearest three), 612 question-conditions a model. Every request is
  the first message 1.24.52's own `A.solve` sends (captured offline with a
  stand-in engine registered as `webgpu` and `A.match` wrapped at run time:
  nothing in Lantern is changed); the laptop answers it with the engine's
  own `chatComplete` call (temperature 0, 256 tokens, thinking off); the
  replies are then put back through `L.ai.complete`'s readers, `A.solve`
  and `B.grade` here. The first reply only: where Lantern would send one
  back, the message it would send is kept for a second, smaller run. Each
  wording's expected value is its right card's recipe with the wording's
  numbers, worked out again by a reviewer who did not see the key (86 of 88
  agreed within 1 percent; the two that differed are Jupiter's figures,
  where NASA's are accepted too). The measure, the claim rule and the key
  were fixed before any answer. It is on 1.24.52's prompts and cards: it
  was fixed the evening before 1.24.54 was published, and is left so.

  Lab (2026-12-11, afternoon): (3) is answered for the first reply. Adam ran
  both models on his laptop (the lab's chat battery, built-in engine's own
  call; 612 question-conditions a model, none missing). Right on the first
  reply, of the 88 wordings, 9B then 4B (Lantern's grader, 1 percent; the
  same quantity in another unit is taken where the wording names no unit):

  - no card shown: 47 and 43;
  - the matcher's cards (Lantern 1.24.52 as it is): 60 and 59;
  - the right card: 80 and 79. Against the matcher: 20 gained and none lost
    on each model. Where the matcher shows no card (32 of the 88) the right
    card gives 30 and 28 right, against 18 and 16 with none;
  - the state rule's nearest one: 76 and 72; its nearest three: 73 and 70.
    Nearest three against the matcher, the measure fixed beforehand: 17
    gained and 4 lost on the 9B (exact p = 0.007), 18 and 7 on the 4B
    (p = 0.043).

  Beside that: a right answer followed a shown right card 262 times of 297
  (9B) and 252 of 283 (4B), and 27 of 55 and 28 of 69 when no right card
  was shown. With the right card the 4B is level with the 9B. Tokens written
  for each right answer: 69 and 63 with the matcher's cards, 37 and 37 with
  the right card. On the bench's own 82 formula questions the matcher's
  cards give 75 and 74 right on the first reply, none 64 and 63. The lab's
  first reply is word for word the first reply of Adam's 9B bench run of
  1.24.52 for 73 of the 86 bench questions, and the verdict is the same for
  81.

  Not yet known: what Lantern's second round does to these. It would send
  back 118 (9B) and 136 (4B) of the 612 first replies, and among the
  wordings 26 of 92 and 37 of 113 of those are replies the grader already
  counts right (the geostationary wordings: the card's recipe with 86164
  for the day, questioned because 86164 is not in the question). The second
  round is built (95 and 104 requests) and waits for his laptop.

  The limits: the wordings, the key and the reading of which card is right
  are the lab's; one run a model; 1.24.52's prompts and cards; the nearest
  cards come from traces of the same 88 wordings (layer chosen on the other
  half).

  Lab (2026-12-11, later): the second round is run (95 and 104 requests on
  Adam's laptop, none missing) and put through 1.24.52's `A.solve`. Right
  after Lantern's two rounds, of the 88, 9B then 4B:

  - no card shown: 50 and 44;
  - the matcher's cards: 62 and 59;
  - the right card: 78 and 74. Against the matcher: 16 gained and none
    lost (9B), 16 and 1 (4B);
  - the state rule's nearest three: 74 and 68; its nearest one: 73 and 65.
    Nearest three against the matcher: 15 gained and 3 lost on the 9B
    (exact p = 0.008); 16 and 7 on the 4B (p = 0.09: after two rounds it is
    not shown on the 4B).

  A reply that would ask a third round is counted not right here (13
  question-conditions on the 9B, 3 on the 4B): the third round was not run.
  On the bench's own 82 formula questions with the matcher's cards the
  second round helps: 75 to 80 on the 9B, 74 to 77 on the 4B (Adam's 9B
  bench run of 1.24.52 passed 77 of the 82; the verdict is the same for 77).
  On the wordings it does not: it made 47 wrong replies right and 59 right
  replies wrong. Why is L6. Tokens written for each right answer over both
  rounds: 93 and 94 with the matcher's cards, 48 and 53 with the right
  card.

  Lab (2026-12-11, evening): Adam ran the 9B's first-round battery a second
  time (the same 452 requests; 4,978 s against 2,822 s). 418 of the 452
  replies are word for word the first run's. Right on the first reply, of
  the 88, first run then second: no card 47 and 48; the matcher's cards 60
  and 62; nearest three 73 and 74; nearest one 76 and 77; the right card 80
  and 81. Nearest three against the matcher: 17 gained and 5 lost (p =
  0.017; the first run 17 and 4). Six of the 440 verdicts moved, all from
  wrong to right; 3 of 164 on the bench's formula questions. Of the 32
  first replies questioned for a number not in the question, 31 are
  questioned again. So the first-round figures hold on a second run of the
  9B. The wording test of L6 has not been run yet.

  Lab (2026-12-12): Adam's runs of 1.24.55, built-in engine, library on,
  full prompt, sets A and B (156 scored rows each). The 9B: 146 and 147
  (1.24.54: 145 and 146). The 35B (Qwen3.5-35B-A3B-UD-IQ3_S), the
  reference: 153 and 146. The 4B: 139 and 131. Of the 312 rows the 9B
  fails 15 that the 35B passes, both fail 4, and the 35B fails 9 that the
  9B passes; the 4B fails 34 that the 9B passes (25 of its 42 failures are
  things to make: five music rows, drawings; four edit rows with "no MAKE
  block").

  The six edit rows of the focus line, on the 9B: five pass
  (door-pdf-keep-turn, door-pdf-front-number, door-sheet-sort-b,
  door-sheet-add-row-b, door-look-video-b); door-video-title-b fails as
  before ("The End" at 42 to 45, not 44 to 47). On the 35B all six pass.
  On the 4B five pass; door-pdf-keep-turn fails (pages 1, 3, 4 kept).

  The 9B's rows that moved from 1.24.54. With a changed prompt: the four
  door rows gained; door-video-swap-dissolve-b lost (L7). With the same
  prompt, word for word: lost make-house (a red rect for the roof),
  chat-follow-up-search ("did not read the library") and
  chat-b-calc-follow-up (=WATTS, =RUNTIME; "computed 3, not 12 Ah");
  gained make-sunset-house. These three losses are not the version's: the
  runs were on another computer (16 cores; 32 the day before), and of the
  164 rows answered in one call with the same prompt on both days, 127
  replies are word for word the same (on one computer, the same day, 418 of
  452 were). A row that moves between these two days may be the computer.

  The six run files are in `train/runs/` (Adam, 2026-12-12, to the lab's
  question whether to put them there: "yes please"):
  `lantern-bench-202612121642.json` and `...1723.json` (the 35B, sets A and
  B), `...1846.json` and `...1928.json` (the 9B), `...2004.json` and
  `...2121.json` (the 4B). No test lists that folder (the gate names its
  runs one by one), so nothing in `npm test` reads them yet.

## Done

(nothing yet)
