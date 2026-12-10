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
  and never touches `main`. It reads no set C reply.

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

### L3. Does the start the catalog puts on the prompt change with the question?

Not verified (the library was not active offline). If the text
`Lantern.assistPromptWrap` puts at the start of the prompt differs from one
question to the next, nothing after it can be reused, whatever L2 does. That
would also fit the 1.9 s a row that the fit above cannot account for. L1
shows it at once (tokens reused near zero on those rows).

## For information (no request)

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

(nothing yet)

## Done

(nothing yet)
