# Review of AI_DOZENS (order h1, 2026-12-19)

Reviewer: an agent that did not write the module and was not shown its author's reasoning.
Candidate: the scratch page h1.inner.html (AI_DOZENS between its markers, 97 lines).
Replay: `node tests/review_dozens_1263.js` (loads src/lantern.inner.html, or LANTERN_SRC).

## Inputs

580 in `cases.json`: 436 written before the module was read (`"before": true`), 144 after, aimed at its grammar.
Kinds: fair 283, either 15 (a card allowed only with the reviewer's value), look-alike 241, unrelated 41.

## Results on the candidate

- Fair given the card, with the reviewer's value and the module's `expected`: 88. Safe misses: 195.
  Of the 189 fair inputs written before reading, only 6 got the card: the grammar is two sentences exactly,
  31 plural items, 26 currency words, no symbols ($, EUR sign, Ksh, Rs), no "a dozen", "half a dozen", numbers in words,
  "1,000", "are/is", "for N dozen" without "how much". Safe, but narrow.
- Either-kind with a card: 1, right ("Eggs cost 2 dollars each. How much for 3 dozen.").
- WRONG lines: 4, one family. The price is of a bare bottle and the question asks bottles OF something:
  - "Bottles cost 5 shillings each. How much do 2 dozen bottles of milk cost?" -> =5*2*12 (120)
  - "A bottle costs 5 shillings. How much do 2 dozen bottles of water cost?" -> =5*2*12 (120)
  - "Bottles cost 3 cedis each. What would 4 dozen bottles of oil cost?" -> =3*4*12 (144)
  - "Each bottle costs 2 rand. What is the price of 3 dozen bottles of juice?" -> =2*3*12 (72)
  An empty bottle's price is not a bottle of milk's (rule 7: it can be something else). Cause: in parse,
  `if (a[3])` checks only that the ask's "of" is allowed for the item and, when the price has one, that they agree;
  it lets the ask add an "of" the price did not have.
- Look-alikes and unrelated: none read but the four above. Per dozen, half dozen, baker's dozen, gross, discount, tax,
  change, how many dozens, two things, two prices, other coin asked (", in cents" from dollars), 1.200 / 1.600 / 0,25 /
  012 forms, zero, negative, 16-digit, 10001 dozen, one dozen, three sentences, other languages: all null.
- Prototype words (constructor, __proto__, toString, hasOwnProperty as item, currency, "of", or ", in"): all null, no throw.
- Slow: none. Slowest parse 1 ms; slowest assist.match 32 ms (inputs of 6,000 to 20,000 characters included).
- total-cost: never removed from a question the module does not then answer with dozen-cost. For every question not
  read, the cards (ids and lines) and catalog.route are the same as with AI_DOZENS cut out.

## Mend (tried on a copy; the replay then passes)

In parse, after `if (pof && pof !== a[3]) return null;` add:

    if (!pof && one !== "loaf") return null;

(an ask's "of" stands only where the price said the same "of", or for a loaf, which is bread). With it all 580 pass;
the fair count stays 88.
