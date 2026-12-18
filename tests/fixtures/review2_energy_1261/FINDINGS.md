# Second review of AI_ENERGY_COST (1.24.61, order e1)

The reviewer did not write the module and did not see the first reviewer's cases. Every input below was written by
this reviewer, labelled, and given its right answer, worked out from the numbers chosen, before anything was run.
Replay: `node tests/review2_energy_1261.js <candidate inner html>` (default `src/lantern.inner.html`).

Candidate checked: in the scratch repository, the text between the `MODULE: ... START` and `END` markers of
AI_ENERGY_COST and of LIBRARY_CATALOG is exactly what is in `.foreman/work/e1/owned/`. The rest of the file
differs from the untouched 1.24.60 only by two separator lines before the new module.

## The grammar, as the code has it

`norm(q)`: lower case (`toLowerCase`), every run of JS `\s` turned into one space (this covers tab, CR, LF, NBSP,
U+2009, U+202F, U+3000, U+2028 and U+FEFF; it does not cover zero-width characters), one leading or trailing space
removed, and then one final `?`, `.` or `!` removed. After that, one of the three patterns below must match the
whole string, from `^` to `$`:

    N     = \d+(\.\d+)?                       (ASCII digits only: no u flag)
    NAME  = water pump|rice cooker|sewing machine|ceiling fan|desk lamp|table lamp|grain mill|washing machine|bulb|
            lamp|light|fan|heater|radio|television|tv|fridge|refrigerator|freezer|kettle|iron|laptop|computer|
            printer|router|modem|pump|charger|blender|toaster|microwave|cooker
    CUR   = dollar(s) cent(s) euro(s) pound(s) pence penny shilling(s) rupee(s) naira cedi(s) peso(s) kwacha rand
            franc(s) birr yen yuan dinar(s) dirham(s) taka        (penny = pence; each plural = its singular)
    APP   = an? N ?(w|watt|watts) NAME
    HRS   = (for )?N (hour|hours) (a|per) day
    PRICE = \. electricity costs N CUR per kwh\.<space>
    OVER  = <space>cost over N (day|days)(, in CUR)?
    ASK1  = (what|how much) (does it|does that) OVER
    ASK2  = (what|how much) (does that|do they both|do they|do these|do those|do both) OVER
    ONE   = APP runs HRS PRICE ASK1                         -> energy-cost      ={watts}*{hours}*{days}/1000*{price}
    EACH  = APP and APP each run HRS PRICE ASK2              -> energy-cost-two  hours1 = hours2 = the one HRS
    SEP   = APP runs HRS and APP runs HRS PRICE ASK2        -> energy-cost-two  =({watts1}*{hours1}+{watts2}*{hours2})*{days}/1000*{price}

Then, in order: an asked currency (`, in CUR`) must map to the same word as the price's, else nothing; any captured
number with four or more decimals, a leading zero followed by a digit (`060`, `00.15`, `0365`), or one to three
digits, a point and exactly three digits (`1.200`, `99.999`, `23.999`, `1.000`) gives nothing; every value must be
above 0; hours at most 24; watts at most 10000; days a whole number at most 3660 (`5.0` and `30.0` pass). No upper
bound on the price. The cards are pushed with `when` = parse gives this card; total-cost's `when` is wrapped to be
false wherever parse gives anything. LIBRARY_CATALOG: a card not in RECIPE may name its own shelf (`card.shelf`) if
that shelf exists.

## Counts (799 inputs)

| group | what | inputs | energy card shown | right | harmful | no card |
|---|---|---|---|---|---|---|
| A | every name (32), every currency word (31, bare and asked in its sibling form), every asking form, every verb form | 121 | 121 | 121 | 0 | 0 |
| N | number forms (5.0, 0.150, 1000.5, 24, 24.0, 3660, 0.001, 0.5 W, 0.1 h, 1000.000, 1e23 price, refused forms) | 52 | 26 | 26 | 0 | 26 |
| M | cents, pence, penny, paise, kobo, units, mismatched currencies | 34 | 7 | 7 | 0 | 27 |
| T | two appliances: each, separate hours, all twelve ASK2 forms, the same appliance twice, a/an, three, plurals | 49 | 36 | 36 | 0 | 13 |
| S | text before, between, after; case; every kind of whitespace; look-alike letters and digits; kWh spelled otherwise; units, verbs, asks changed | 158 | 16 | 16 | 0 | 142 |
| D | fair ordinary wordings | 60 | 2 | 2 | 0 | 58 |
| C | 300 questions of other kinds (money, battery, solar, Ohm, kWh only, travel, orbit, water, farm, misc, near neighbours) | 300 | 0 | - | 0 | 300 |
| P | hostile strings: 100,000 characters, regex specials, controls, lone surrogates, braces | 25 | 0 | - | 0 | 25 |

- **Harmful: 0 of 208 shown.** Every line shown, filled with the values the module read and run by
  `Lantern.assist.run`, equals the right answer worked out beforehand to 1e-9 relative; the energy card was first and
  alone, total-cost never beside it, the route shelf 2.1 by card-one.
- Every case expecting no single answer (60 such, e.g. hours 25, "up to 5 hours", "on weekdays", a fee after, a
  second price, `1.250`, `30.5 days`, "LED", "equivalent", "solar", "motor", "generator", price in dollars asked in
  euros, cents asked in euros, one of two asked with "it", one asked with "they") got no card.
- Accepted look-alikes: only the Kelvin sign (U+212A, which lower-cases to `k`) and the `\s` whitespace (NBSP,
  thin space, ideographic space, BOM, line separator, tabs, CRLF). All mean the same question; the line was right.
  Full-width, Arabic-Indic, Devanagari, superscript and mathematical digits, Cyrillic and Greek letters, zero-width
  and soft-hyphen characters: no card.
- C: for all 300, cards (id and line) and route equal 1.24.60's. With AI_ENERGY_COST cut out, cards and route equal
  1.24.60's for all 799. Nothing threw.
- Time: the module's own reading took at most 1.3 ms on any input (100,000 characters included). Cards plus route
  take up to ~9.9 s on a 100,000-digit string and 100 to 270 ms on other 100,000-character strings, on 1.24.60 as on
  the candidate (pre-existing, not this module's). No ordinary question took over 50 ms where 1.24.60 took under 25.
- D: 58 of 60 fair ordinary wordings get no card (counted only), e.g. "runs 5 hours each day", "is on 5 hours a day",
  "Electricity is 0.15 dollars per kWh", "$0.15 per kWh", "What is the cost over 30 days?", "for 30 days",
  "How much will it cost", "0.15 dollars a kWh", "both run", "A 60-watt lamp", a comma before "and", a 2 kW heater.
  In S, 104 meaning-preserving variants also get no card.

## Harmful cases

None.

## Doubts that are not counted as harmful (the question's own literal numbers are used, as a model would)

- `microwave`: the watts on a microwave oven are usually its cooking output; it draws more. The same kind of doubt the
  module used to leave out "led" and "motor", yet `pump`, `water pump`, `grain mill` and `blender` (motors) are in.
- `fridge`, `refrigerator`, `freezer` "runs 24 hours a day": the line takes the rated watts for all 24 hours; a real
  one cycles. The answer to the question as written is still the line.

## What a small model may copy wrongly from the card

- **The "each" form.** For "A 60 W lamp and a 40 W fan each run 6 hours a day ..." the card has six blanks
  (`needs: watts1 in W; hours1 in hours; watts2 in W; hours2 in hours; days in days; price`) and the question gives
  five numbers. Nothing tells the model to put the one hours figure in both `{hours1}` and `{hours2}`; and because the
  numbers (5) are fewer than the blanks (6), the short prompt adds "If the question leaves out a number you need,
  reply NEED" (AI_PROMPT's `need`), and after a decline AI_NO_FORMULA does not send the card back (it needs as many
  numbers as blanks) but the generic "The question gives numbers ..." reply. Smallest mend: a five-blank card for that
  form, `=({watts1}+{watts2})*{hours}*{days}/1000*{price}`.
- The price slot has no unit (`needs: ... price`), and `gives: the cost, in the currency of the price`: with a price
  in cents the right result is in cents (135 for 60 W, 5 h, 30 days, 15 cents), and a model may write "dollars" in
  its ANSWER sentence. Not Lantern's sum, but the card could say "price in the money of the question".
