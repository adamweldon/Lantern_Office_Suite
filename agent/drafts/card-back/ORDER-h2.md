# Order h2: A wrong sum for a question Lantern reads whole goes back once with the line to write

Owns: AI_CARD_BACK (one module, under 10,000 characters)
Reads: AI_CARD_READ, AI_CARD_LINE, AI_NO_FORMULA, AI_QUESTION_SAY, ASSIST_CORE

## Goal

One new module, AI_CARD_BACK. Where r = Lantern.aiCardRead.read(question) is not null, Lantern knows the sum and what it gives. Today a reply that runs and is wrong is shown to the person with nothing said ('= 36' for 432; =2000/40*5 for 2000/(5*40)), and one that cannot be run ('= 5 days') goes back with an error and an offer of NEED. For every other question this module does nothing at all.

THE WORDS sent to the model, always the same, exactly these four lines (\u2019 in question\u2019s), nothing after them and no NEED:
Lantern has a recipe for this question and has put the question\u2019s numbers in it.
Now reply with these two lines and nothing else:
<r.line>
ANSWER: <r.say>

Three ways in, all feature-detected:
1. A check pushed onto Lantern.assistChecks, its id 'card-differs': function (question, exprText, run, ctx). It gives null when exprText is empty, run.value is not a finite number, ctx.sources is a list that is not empty, read gives null, or agrees(r, run, ctx). Otherwise it gives, and remembers beside THE WORDS for r, this doubt, which a person reads too:
Lantern\u2019s recipe for this question gives <A.fmtResult(r.value)> (<r.out>), and this sum gives <A.fmtResult(run.value)>; the recipe\u2019s line is <r.line>
   (A is Lantern.assist.)
2. Lantern.aiQuestionSay(doubts, opts) wrapped: when doubts is a list that holds the doubt last remembered, whatever stands beside it, and opts.sources is not set, it gives THE WORDS; otherwise what the function it wrapped gives (null when there was none).
3. A function put FIRST in Lantern.assistNoFormula (ASSIST_CORE's solve calls them as fn(question, text, parsed, cards) before anything else and takes the first {kind, prompt}): null when parsed.lookup is set or read gives null. With parsed.exprText: {kind: 'card', prompt: THE WORDS} when A.run(exprText).value is null and a step of it failed, else null. With no exprText: the same object when one of the OTHER functions in the list would answer this reply (so which replies count as a number with no sum stays AI_NO_FORMULA's), else null. Keep kind 'card': older tests hold it.

agrees(r, run, ctx), also Lantern.aiCardBack.agrees, is where right replies are kept safe; when unsure it says true. True when any of these numbers is 'the same' as r.value: run.value; the value of any step of run.steps that is ok (so the right line with anything after it stays AI_CARD_LINE's and AI_RESULT_CHECKS's business); a number written in ctx.parsed.answer (1,000 read as 1000).
 x is the same as v when |x - v| <= 1 in 100 of v; or when x is v rounded up, down or to the nearest at x's own decimals, that is |x - v| < 10 to the power of minus (the decimals of x written to 12 significant digits), so 8 and 7 for 7.5 and 1.1 for 1.046; or when x is within 1 in 100 of v in another unit: for kind 'trip' v*60, v/60, v*3600, v/3600; 'days' v*24, v*1440, v/7; 'cost' v*100, v/100. For a number in the ANSWER only the first rule counts, and the second where the number is written with a decimal point.

Not wanted: a change to any reply, a NEED answered here (Lantern.aiNeedAnswer is left alone: older tests hold its words), any word list, anything in the prompt.

## Notes from the lead

Read in CLAUDE.md: 'Build and gates' (the classic script), 'How Lantern and the AI share the work' (rules 1 to 7, above all 2, 3, 6 and 7), 'Evidence', and 'The bench with the small models' (what the rows taught). Then agent/orders/2026-12-31-helps/RULING.md. Classic script: ES5 only (no arrow function, let, const, template literal or backtick); no quote character inside a regex literal (write \x27, \x22) and braces in one as \x7B, \x7D; non-ASCII only as \u escapes (\u2019): patch with a script that emits the backslash and count them after; every module under 10,000 characters; every hook and every other module feature-detected and called inside try, so that each module can be cut out. No bench question, id or answer in the module (rule 6). Work in a scratch copy, never in src/. Two cores, 7 GB: one node test at a time, never `npm test`; stop only processes you started, by pid. If a row of a test looks wrong, say so in your report: do not change it. ASSIST_CORE is long: read only A.solve, A.run and A.fmtResult. Your check: `node tests/card_back_1272.js <candidate inner source>` must end ALL CARD BACK CHECKS PASS. Then, each with the candidate as its argument: tests/card_line_1266.js, tests/review_card_line_1266.js, tests/review2_card_line_1266.js (the right line with a wrong number typed under it stays AI_CARD_LINE's). The probe key helps_1272 (its parts back and right) is yours. Report the module's size, the results, and any right reply you can think of that agrees would call wrong.
