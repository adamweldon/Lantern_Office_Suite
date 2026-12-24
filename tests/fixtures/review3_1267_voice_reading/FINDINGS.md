# Review 3 of the voice's reading (1.24.67)

Reviewer: an agent that did not write the rule. The first set of 978 inputs was written before any module code, earlier review or test was opened. A second set of 411 was written after reading the code, aimed at its seams, so **its share of wrong rows is not a rate**. Compared with commit e6ce1be ("before").

## Counts by grade

- First set (978): SAME 800, NEUTRAL 140, POOR 31, WRONG 3, DROPPED 4
  - ordinary prose, no figure (365): SAME 361, NEUTRAL 2, POOR 2, WRONG 0, DROPPED 0
- Second set (411): SAME 105, NEUTRAL 79, POOR 53, WRONG 148, DROPPED 26
- All (1389): SAME 905, NEUTRAL 219, POOR 84, WRONG 151, DROPPED 30
- Of the 181 wrong or dropped: SAFETY 105, NEW-GUESS (Lantern supplied the meaning) 151, **right before the mends and wrong now 34** (marked WORSE).

SAME was given by the machine where the words matched what I had written down; every other row was read. Where I had allowed 'to' or 'dash', the row was read too.

## Wrong and dropped, worst first

### 1. WRONG SAFETY NEW-GUESS: dots before a figure at the start read as a decimal point: a tenth, or a thousandth, of the dose

How sure: certain. 0 of 3 were right before.

| written | said | right | |
|---|---|---|---|
| `...5 mg` | zero point five milligrams | [dots] five milligrams | SAFETY |
| `...5 V` | zero point five volts | [dots] five volts | SAFETY |
| `...500 mg` | zero point five zero zero milligrams | [dots] five hundred milligrams | SAFETY |

### 2. WRONG SAFETY NEW-GUESS: a number and the size of each (2 of 500 mg) read as a range

How sure: certain. 0 of 15 were right before.

| written | said | right | |
|---|---|---|---|
| `Take 1 – 500 mg tablet` | take one to five hundred milligrams tablet | take one dash five hundred milligrams tablet | SAFETY |
| `Take 2 – 500 mg tablets` | take two to five hundred milligrams tablets | take two dash five hundred milligrams tablets | SAFETY |
| `Take 1-500 mg tablet` | take one to five hundred milligrams tablet | take one dash five hundred milligrams tablet | SAFETY |
| `Paracetamol 2 – 500 mg tablets` | paracetamol two to five hundred milligrams tablets | paracetamol two dash five hundred milligrams tablets | SAFETY |
| `Give 1 – 10 mL vial` | give one to ten milliliters vial | give one dash ten milliliters vial | SAFETY |
| `2 – 5 mL spoons` | two to five milliliters spoons | two dash five milliliters spoons | SAFETY |
| `1 – 5 mL spoonful` | one to five milliliters spoonful | one dash five milliliters spoonful | SAFETY |
| `Aspirin 1 – 300 mg` | aspirin one to three hundred milligrams | aspirin one dash three hundred milligrams | SAFETY |
| `Aspirin × 1 – 300 mg` | aspirin times one to three hundred milligrams | aspirin times one dash three hundred milligrams | SAFETY |
| `Amoxicillin 2 – 250 mg capsules` | amoxicillin two to two hundred fifty milligrams capsules | amoxicillin two dash two hundred and fifty milligrams capsules | SAFETY |
| `2 – 60 W bulbs` | two to sixty watts bulbs | two dash sixty watts bulbs |  |
| `2-60 W bulbs` | two to sixty watts bulbs | two dash sixty watts bulbs |  |
| `4 – 12 V batteries` | four to twelve volts batteries | four dash twelve volts batteries | SAFETY |
| `4-12 V batteries` | four to twelve volts batteries | four dash twelve volts batteries | SAFETY |
| `3-13 A plugs` | three to thirteen amps plugs | three dash thirteen amps plugs |  |

### 3. WRONG SAFETY NEW-GUESS: a name and its number, a spaced dash, then the amount, read as a range (only day, step, week ... are guarded)

How sure: certain. 0 of 25 were right before.

| written | said | right | |
|---|---|---|---|
| `Dose 1 – 5 mg, Dose 2 – 10 mg` | dose one to five milligrams dose two to ten milligrams | dose one dash five milligrams dose two dash ten milligrams | SAFETY |
| `Dose 1 – 5 mg` | dose one to five milligrams | dose one dash five milligrams | SAFETY |
| `Bottle 2 – 10 mg` | bottle two to ten milligrams | bottle two dash ten milligrams | SAFETY |
| `Patient 3 – 5 mL` | patient three to five milliliters | patient three dash five milliliters | SAFETY |
| `Child 2 – 250 mg` | child two to two hundred fifty milligrams | child two dash two hundred and fifty milligrams | SAFETY |
| `Option 1 – 5 mg` | option one to five milligrams | option one dash five milligrams | SAFETY |
| `Fuse 3 – 5 A` | fuse three to five amps | fuse three dash five amps | SAFETY |
| `Circuit 2 – 16 A` | circuit two to sixteen amps | circuit two dash sixteen amps | SAFETY |
| `Pin 3 – 5 V` | pin three to five volts | pin three dash five volts | SAFETY |
| `Wire 1 – 12 V` | wire one to twelve volts | wire one dash twelve volts | SAFETY |
| `Tank 2 – 10 L` | tank two to ten liters | tank two dash ten liters |  |
| `Zone 1 – 10 min` | zone one to ten minutes | zone one dash ten minutes |  |
| `Bed 3 – 5 mg morphine` | bed three to five milligrams morphine | bed three dash five milligrams morphine | SAFETY |
| `Ward 2 – 10 mL` | ward two to ten milliliters | ward two dash ten milliliters | SAFETY |
| `Line 2 – 5 mL` | line two to five milliliters | line two dash five milliliters | SAFETY |
| `Breaker 1 – 20 A` | breaker one to twenty amps | breaker one dash twenty amps | SAFETY |
| `Breaker 4-16 A` | breaker four to sixteen amps | breaker four dash sixteen amps | SAFETY |
| `Rail 3 – 5 V` | rail three to five volts | rail three dash five volts | SAFETY |
| `Input 1 – 24 V` | input one to twenty four volts | input one dash twenty four volts | SAFETY |
| `Tap 1 – 5 L` | tap one to five liters | tap one dash five liters |  |
| `Jar 2 – 5 g` | jar two to five grams | jar two dash five grams |  |
| `Tablet 1 – 5 mg` | tablet one to five milligrams | tablet one dash five milligrams | SAFETY |
| `Night 2 – 10 mg` | night two to ten milligrams | night two dash ten milligrams | SAFETY |
| `Dose 2 – 10 mg` | dose two to ten milligrams | dose two dash ten milligrams | SAFETY |
| `Vial 1 – 10 mL` | vial one to ten milliliters | vial one dash ten milliliters | SAFETY |

### 4. DROPPED SAFETY: a minus and a fixed space, a thin space or a tab at the start of a line taken for a list mark: below freezing read as above

How sure: certain. 0 of 5 were right before.

| written | said | right | |
|---|---|---|---|
| `-(nbsp)5 °C` | five degrees celsius | (minus\|dash) five degrees celsius | SAFETY |
| `-(thin space)5 °C` | five degrees celsius | (minus\|dash) five degrees celsius | SAFETY |
| `-(nbsp)5 V` | five volts | (minus\|dash) five volts | SAFETY |
| `-(thin space)18 °C` | eighteen degrees celsius | (minus\|dash) eighteen degrees celsius | SAFETY |
| `-(tab)5 °C` | five degrees celsius | (minus\|dash) five degrees celsius | SAFETY |

### 5. WRONG SAFETY NEW-GUESS: "=>" (at least) read as "to"

How sure: high: => is typed for at least; as an arrow it would be to. 8 of 8 were right before.

| written | said | right | |
|---|---|---|---|
| `If temp => 38 °C call for help` | if temp to thirty eight degrees celsius call for help | if temp (equals more than\|at least\|more than or equal to) thirty eight degrees celsius call for help | SAFETY WORSE |
| `Weight => 5 kg` | weight to five kilograms | weight (equals more than\|at least\|more than or equal to) five kilograms | SAFETY WORSE |
| `Weight =>5 kg` | weight to five kilograms | weight (equals more than\|at least\|more than or equal to) five kilograms | SAFETY WORSE |
| `if x => 5` | if x to five | if x (equals more than\|at least\|more than or equal to) five | WORSE |
| `A => 5 V` | a to five volts | a (equals more than\|at least\|more than or equal to) five volts | SAFETY WORSE |
| `SpO2 => 94%` | spo two to ninety four percent | spo two (equals more than\|at least\|more than or equal to) ninety four percent | SAFETY WORSE |
| `BP => 140` | b-p to one hundred forty | b p (equals more than\|at least\|more than or equal to) one hundred and forty | SAFETY WORSE |
| `Temp =>38` | temp to thirty eight | temp (equals more than\|at least\|more than or equal to) thirty eight | SAFETY WORSE |

### 6. WRONG SAFETY NEW-GUESS: a name and its number, then a fraction, run together as a mixed number

How sure: high for Day 1 1/2 tablet, medium for a bare 'Weight 10 1/2'. 8 of 13 were right before.

| written | said | right | |
|---|---|---|---|
| `Day 1 1/2 tablet, Day 2 1 tablet` | day one and a half tablet day two one tablet | day one (\|space\|dash) one half tablet day two (\|space) one tablet | SAFETY WORSE |
| `Day 1 ½ tablet` | day one and a half tablet | day one (\|space\|dash) one half tablet | SAFETY |
| `Under 5 1/2 tablet` | under five and a half tablet | under five (\|space\|dash) one half tablet | SAFETY WORSE |
| `Age 6 1/2 tsp` | age six and a half teaspoons | age six (\|space\|dash) one half teaspoon | SAFETY |
| `Step 2 1/2 cup sugar` | step two and a half cup sugar | step two (\|space\|dash) one half cup sugar | WORSE |
| `Serves 4 1/2 cup oil` | serves four and a half cup oil | serves four (\|space\|dash) one half cup oil | WORSE |
| `Week 2 1/2 tablet` | week two and a half tablet | week two (\|space\|dash) one half tablet | SAFETY WORSE |
| `Week 1 ½ tablet daily` | week one and a half tablet daily | week one (\|space\|dash) one half tablet daily | SAFETY |
| `Child 3 1/2 tablet` | child three and a half tablet | child three (\|space\|dash) one half tablet | SAFETY WORSE |
| `Age 2 ¼ tablet` | age two and a quarter tablet | age two (\|space\|dash) one quarter tablet | SAFETY |
| `Age 5 ½ tsp` | age five and a half teaspoons | age five (\|space\|dash) one half teaspoon | SAFETY |
| `Weight 10 1/2 tablet` | weight ten and a half tablet | weight ten (\|space\|dash) one half tablet | SAFETY WORSE |
| `Over 6 1/2 tablet` | over six and a half tablet | over six (\|space\|dash) one half tablet | SAFETY WORSE |

### 7. WRONG SAFETY NEW-GUESS: two figures written with a slash (3 or 4, a date, a page) read as a fraction

How sure: certain for drops, days, times and dates; 'Class 3/4' medium. 13 of 23 were right before.

| written | said | right | |
|---|---|---|---|
| `Page 1/2` | page one half | page one (slash\|over) two |  |
| `Step 1/3` | step one third | step one (slash\|over) three | WORSE |
| `Sheet 2/5` | sheet two fifths | sheet two (slash\|over) five | WORSE |
| `Expires 3/8` | expires three eighths | expires three (slash\|over) eight | SAFETY WORSE |
| `Tuesday 3/4` | tuesday three quarters | tuesday three (slash\|over) four |  |
| `On 7/8 he came home.` | on seven eighths he came home | on seven (slash\|over) eight he came home | WORSE |
| `Class 3/4` | class three quarters | class three (slash\|over) four |  |
| `On 1/2 give 2 doses` | on one half give two doses | on one (slash\|over) two give two doses | SAFETY |
| `Exp. 3/4` | exp three quarters | exp three (slash\|over) four | SAFETY |
| `Exp 5/6` | exp five sixths | exp five (slash\|over) six | SAFETY WORSE |
| `Batch 3/5` | batch three fifths | batch three (slash\|over) five | WORSE |
| `Lot 1/8` | lot one eighth | lot one (slash\|over) eight | WORSE |
| `Seen on 1/3 and 2/3` | seen on one third and two thirds | seen on one (slash\|over) three and two (slash\|over) three | WORSE |
| `2/3 tablets daily` | two thirds tablets daily | two (slash\|over) three tablets daily | SAFETY WORSE |
| `2/3 times a day` | two thirds times a day | two (slash\|over) three times a day | SAFETY WORSE |
| `4/5 drops` | four fifths drops | four (slash\|over) five drops | SAFETY WORSE |
| `3/4 drops in each ear` | three quarters drops in each ear | three (slash\|over) four drops in each ear | SAFETY |
| `Give 3/4 drops` | give three quarters drops | give three (slash\|over) four drops | SAFETY |
| `3/4 days` | three quarters days | three (slash\|over) four days | SAFETY |
| `2/3 days` | two thirds days | two (slash\|over) three days | SAFETY WORSE |
| `3/4 times` | three quarters times | three (slash\|over) four times | SAFETY |
| `Gas mark 3/4` | gas mark three quarters | gas mark three (slash\|over) four |  |
| `=ROUND(B2/3,2)` | equals round b two thirds two | equals round b two (slash\|over) three [comma] two | WORSE |

### 8. WRONG SAFETY NEW-GUESS: "no." at the end of a sentence read as "number"

How sure: certain. 4 of 4 were right before.

| written | said | right | |
|---|---|---|---|
| `The answer is no. 5 mg is too much.` | the answer is number five milligrams is too much | the answer is no five milligrams is too much | SAFETY WORSE |
| `Say no. 10 drops is too many.` | say number ten drops is too many | say no ten drops is too many | SAFETY WORSE |
| `Do I need more? The answer is no. 10 mg is plenty.` | do i need more the answer is number ten milligrams is plenty | do i need more the answer is no ten milligrams is plenty | SAFETY WORSE |
| `He said no. 3 people left.` | he said number three people left | he said no three people left | WORSE |

### 9. WRONG SAFETY NEW-GUESS: HR (heart rate), MIN, MI after a figure read as hours, minutes, miles

How sure: certain. 0 of 9 were right before.

| written | said | right | |
|---|---|---|---|
| `BP 120/80 HR 72` | b-p one hundred twenty over eighty hours seventy two | b p one hundred and twenty (over\|slash) eighty h r seventy two | SAFETY |
| `BP 120/80 HR 72 RR 18` | b-p one hundred twenty over eighty hours seventy two r-r eighteen | b p one hundred and twenty (over\|slash) eighty h r seventy two r r eighteen | SAFETY |
| `T 37.5 HR 110 BP 90/60` | t thirty seven point five hours one hundred ten b-p ninety over sixty | t thirty seven point five h r one hundred and ten b p ninety (over\|slash) sixty | SAFETY |
| `SpO2 98 HR 80` | spo two ninety eight hours eighty | spo two ninety eight h r eighty | SAFETY |
| `Of 200 MI patients` | of two hundred miles patients | of two hundred m i patients | SAFETY |
| `RR 18 HR 80` | r-r eighteen hours eighty | r r eighteen h r eighty | SAFETY |
| `Temp 38 HR 120` | temp thirty eight hours one hundred twenty | temp thirty eight h r one hundred and twenty | SAFETY |
| `Pulse 90 MIN 60` | pulse ninety minutes sixty | pulse ninety (min\|m i n) sixty | SAFETY |
| `BP 90 MI 2019` | b-p ninety miles two thousand nineteen | b p ninety m i two thousand nineteen | SAFETY |

### 10. WRONG SAFETY NEW-GUESS: h then m read as hours then meters; m alone as meters where it is minutes or months

How sure: certain after h or before s; medium for a lone m. 0 of 11 were right before.

| written | said | right | |
|---|---|---|---|
| `Aged 6 m: 2.5 mL` | aged six meters two point five milliliters | aged six (m\|months) two point five milliliters | SAFETY |
| `6 m and over: 5 mL` | six meters and over five milliliters | six (m\|months) and over five milliliters | SAFETY |
| `1 h 5 m` | one hour five meters | one hour five (m\|minutes) | SAFETY |
| `2 h 30 m` | two hours thirty meters | two hours thirty (m\|minutes) | SAFETY |
| `1 h 30 m` | one hour thirty meters | one hour thirty (m\|minutes) | SAFETY |
| `5 m 20 s` | five meters twenty seconds | five (m\|minutes) twenty (s\|seconds) |  |
| `8 m 3 s` | eight meters three seconds | eight (m\|minutes) three (s\|seconds) |  |
| `Boil 4 m 30 s` | boil four meters thirty seconds | boil four (m\|minutes) thirty (s\|seconds) | SAFETY |
| `Rest 10 m, then turn` | rest ten meters then turn | rest ten (m\|minutes) then turn | SAFETY |
| `baby (3 m)` | baby three meters | baby three (m\|months) | SAFETY |
| `18 m child` | eighteen meters child | eighteen (m\|months) child | SAFETY |

### 11. DROPPED SAFETY: one pole said, the other silent, in one sentence

How sure: certain, but it is the accepted 'the - terminal' rest, listed because the + beside it is now said. 0 of 6 were right before.

| written | said | right | |
|---|---|---|---|
| `Connect + to + and - to -.` | connect plus to plus and to dash | connect plus to plus and (dash\|minus) to (dash\|minus) | SAFETY |
| `Connect + to + and - to -` | connect plus to plus and to dash | connect plus to plus and (dash\|minus) to (dash\|minus) | SAFETY |
| `Join the + and the - leads` | join the plus and the leads | join the plus and the (dash\|minus) leads | SAFETY |
| `The + lead is red, the - lead is black.` | the plus lead is red the lead is black | the plus lead is red the (dash\|minus) lead is black | SAFETY |
| `+ to +, - to -` | plus to plus to dash | plus to plus (dash\|minus) to (dash\|minus) | SAFETY |
| `+ is red - is black` | plus is red is black | plus is red (dash\|minus) is black | SAFETY |

### 12. DROPPED SAFETY: a decimal point with a space on one side, or a word hard against it, is a rest

How sure: high. 1 of 4 were right before.

| written | said | right | |
|---|---|---|---|
| `Give.5 mg` | give five milligrams | give [zero] point five milligrams | SAFETY WORSE |
| `Give . 5 mg` | give five milligrams | give (point\|dot) five milligrams | SAFETY |
| `0. 5 mg` | zero five milligrams | zero (point\|dot) five milligrams | SAFETY |
| `0 . 5 mg` | zero five milligrams | zero (point\|dot) five milligrams | SAFETY |

### 13. WRONG SAFETY NEW-GUESS: two or three figures in a list with no space read as one number

How sure: medium: 100,200 is also a way to write one number. 0 of 5 were right before.

| written | said | right | |
|---|---|---|---|
| `FV(4%/12,120,-100)` | f-v four percent slash twelve thousand one hundred twenty minus one hundred | f v four percent slash twelve [comma] one hundred and twenty [comma] minus one hundred |  |
| `Give 100,200 or 300 mg` | give one hundred thousand two hundred or three hundred milligrams | give one hundred comma two hundred or three hundred milligrams | SAFETY |
| `100,200,300` | one hundred million two hundred thousand three hundred | one hundred two hundred three hundred |  |
| `Pins 5,100` | pins five thousand one hundred | pins five comma one hundred |  |
| `f(10,100)` | f ten thousand one hundred | f ten comma one hundred |  |

### 14. WRONG SAFETY NEW-GUESS: one amount said two ways (1 tablet/500 mg, 1 cup/250 g) read as "per"

How sure: certain. 0 of 4 were right before.

| written | said | right | |
|---|---|---|---|
| `2 tbsp/30 g butter` | two tablespoons per thirty grams butter | two tablespoons slash thirty grams butter |  |
| `1 cup/250 g flour` | one cup per two hundred fifty grams flour | one cup slash two hundred and fifty grams flour |  |
| `1 tsp/5 g salt` | one teaspoon per five grams salt | one teaspoon slash five grams salt |  |
| `1 tablet/500 mg` | one tablet per five hundred milligrams | one tablet slash five hundred milligrams | SAFETY |

### 15. DROPPED SAFETY: > before a number in words at the start of a line taken for a quotation mark

How sure: medium. 0 of 1 were right before.

| written | said | right | |
|---|---|---|---|
| `> five kg: give two` | five k-g give two | more than five kg give two | SAFETY |

### 16. WRONG NEW-GUESS: ML (megaliters of a reservoir) read as milliliters

How sure: high for a dam. 0 of 3 were right before.

| written | said | right | |
|---|---|---|---|
| `The dam holds 500 ML.` | the dam holds five hundred milliliters | the dam holds five hundred (m l\|megaliters) |  |
| `Rainfall 500 ML` | rainfall five hundred milliliters | rainfall five hundred (m l\|megaliters) |  |
| `Reservoir 1200 ML` | reservoir one thousand two hundred milliliters | reservoir one thousand two hundred (m l\|megaliters) |  |

### 17. WRONG NEW-GUESS: a lone letter after a figure read as a unit where it is a letter, normal strength or gravity

How sure: certain. 0 of 10 were right before.

| written | said | right | |
|---|---|---|---|
| `0.1 N HCl` | zero point one newtons h-c-l | zero point one n h c l |  |
| `2 N NaOH` | two newtons naoh | two n naoh |  |
| `necessary: 1 c, 2 s` | necessary one c two seconds | necessary one c two s |  |
| `Spell it with 2 s and 1 l.` | spell it with two seconds and one liter | spell it with two s and one l |  |
| `Write 3 m and 2 h.` | write three meters and two hours | write three m and two h |  |
| `There are 2 g in egg.` | there are two grams in egg | there are two g in egg |  |
| `1 g = 9.8 m/s²` | one gram equals nine point eight meters per second squared | one g equals nine point eight meters per second squared |  |
| `a force of 3 g` | a force of three grams | a force of three g |  |
| `0.1 N NaOH` | zero point one newtons naoh | zero point one n naoh |  |
| `1 N sulphuric acid` | one newton sulphuric acid | one n sulphuric acid |  |

### 18. WRONG NEW-GUESS: a two-part number, a score or a date read as a range

How sure: high. 0 of 14 were right before.

| written | said | right | |
|---|---|---|---|
| `Table 2-5 shows the doses.` | table two to five shows the doses | table two dash five shows the doses |  |
| `Figure 3-4` | figure three to four | figure three dash four |  |
| `See Section 3-5.` | see section three to five | see section three dash five |  |
| `Room 2-14` | room two to fourteen | room two dash fourteen |  |
| `The team lost 2-3.` | the team lost two to three | the team lost two dash three |  |
| `Scotland 1-2 Wales` | scotland one to two wales | scotland one dash two wales |  |
| `Part no. 10-200` | part number ten to two hundred | part number ten dash two hundred |  |
| `Order 12-3456` | order twelve to three thousand four hundred fifty six | order twelve dash three thousand four hundred and fifty six |  |
| `Expires 6-27` | expires six to twenty seven | expires six dash twenty seven |  |
| `Best before 5-27` | best before five to twenty seven | best before five dash twenty seven |  |
| `Due 12-24` | due twelve to twenty four | due twelve dash twenty four |  |
| `Tel. 20-7946` | tel twenty to seven thousand nine hundred forty six | tel twenty dash seven thousand nine hundred and forty six |  |
| `2-4 D` | two to four d | two dash four d |  |
| `FM 4-25.11` | f-m four to twenty five point one one | f m four dash twenty five point one one |  |

### 19. WRONG NEW-GUESS: a prime after a figure read as feet where it is minutes

How sure: high. 0 of 2 were right before.

| written | said | right | |
|---|---|---|---|
| `Boil for 10'` | boil for ten feet | boil for ten (prime\|quote\|minutes) |  |
| `Cook 5' then rest 2'` | cook five feet then rest two feet | cook five (prime\|quote\|minutes) then rest two (prime\|quote\|minutes) |  |

### 20. DROPPED: feet and inch marks after a space unsaid and uncounted

How sure: certain. 0 of 9 were right before.

| written | said | right | |
|---|---|---|---|
| `5 "` | five | five (inches\|quote) |  |
| `5 " pipe` | five pipe | five (inches\|quote) pipe |  |
| `A 2 " pipe` | a two pipe | a two (inches\|quote) pipe |  |
| `5 ' long` | five long | five (feet\|quote) long |  |
| `5 ' 6 "` | five six | five (feet\|quote) six (inches\|quote) |  |
| `2 " x 4 "` | two x four | two (inches\|quote) (x\|by) four (inches\|quote) |  |
| `3/4 " pipe` | three quarters pipe | three quarters (inch\|quote) pipe |  |
| `12 "` | twelve | twelve (inches\|quote) |  |
| `Drill a 5 " hole` | drill a five hole | drill a five (inches\|quote) hole |  |

### 21. DROPPED: the ! of a factorial: "five equals one hundred twenty"

How sure: certain. 0 of 2 were right before.

| written | said | right | |
|---|---|---|---|
| `written 5!` | written five | written five factorial |  |
| `5! = 120` | five equals one hundred twenty | five factorial equals one hundred and twenty |  |

### 22. DROPPED: a blank to be filled in (____ mg) unsaid and uncounted

How sure: high. 0 of 2 were right before.

| written | said | right | |
|---|---|---|---|
| `Give ___ mg` | give m-g | give (blank\|underscore\|underscore underscore underscore) m g |  |
| `Dose: ____ mg` | dose m-g | dose (blank\|underscore\|underscore underscore underscore underscore) m g |  |

### 23. DROPPED: figures inside a code fence unsaid and uncounted (by design)

How sure: by design, but nothing tells the listener. 0 of 1 were right before.

| written | said | right | |
|---|---|---|---|
| `''' (new line) 5 mg (new line) '''` | (nothing) | five milligrams |  |

### 24. WRONG NEW-GUESS: a minus inside a bracket after a figure read as "to"

How sure: medium. 0 of 1 were right before.

| written | said | right | |
|---|---|---|---|
| `2(3-5)` | two three to five | two [times] three (minus\|dash) five |  |

### 25. WRONG NEW-GUESS: the word "am" after a ratio read as a.m.

How sure: certain, but rare. 0 of 1 were right before.

| written | said | right | |
|---|---|---|---|
| `Ratio 1:30 am I right?` | ratio one thirty a-m i right | ratio one colon thirty am i right |  |

## Clumsy (POOR), nobody misled

Dots after a word are a rest, not said (`Give...5 mg`); an ordinary space inside a number is not said (`1 500 mg`: one five hundred milligrams); a bar between figures is a pause; `Dilute 1: 10` loses its colon to a rest; `1st/2nd` and `24/7` say over; `- £5.00` at the start of a line is a list mark; `Pin 3-5 V`, `Bed 4-10 mg` (hyphen, no spaces) say to, which they may mean; `Nuts -5` says minus, as the rule allows. All are in rows.json.

## C. Ordinary writing, before and now

16,920 texts: 11,539 blocks of prose from the strings of the source (the voice's own modules left out), each also cut into sentences, and my 365.

- **No figure, no sign but ordinary punctuation, hyphens and dashes: 12,857. The words differ in 7.** None is a plain sentence made worse:
  1. GUIDE_MATH: `M- subtracts it from memory` was: m subtracts it from memory / now: m dash subtracts it from memory -- better
  2. SHEET_CSV: `rows and columns A-` was: rows and columns a / now: rows and columns a dash -- better
  3. COMPOSE_TEXT: `etc inc ltd co jr sr a.m p.m jan feb mar apr jun jul aug sep sept oct nov dec` was: et cetera inc l-t-d co j-r s-r a m p m jan feb mar apr jun jul aug sep sept oct nov dec / now: et cetera inc l-t-d co j-r s-r a-m p-m jan feb mar apr jun jul aug sep sept oct nov dec -- better
  4. STARTER_TEXT: `call :listening && goto open` was: call listening and and goto open / now: call listening and goto open -- better (the double and is gone)
  5. TEXT_READER_READ: `). With each question Lantern sends the passages that share most words with it. To read another part, reply only READ: page , READ: pages -, READ: section  or READ: .` was: with each question lantern sends the passages that share most words with it to read another part reply only re / now: with each question lantern sends the passages that share most words with it to read another part reply only re -- same (a template with its numbers taken out)
  6. TEXT_READER_READ: `To read another part, reply only READ: page , READ: pages -, READ: section  or READ: .` was: to read another part reply only read page read pages read section or read / now: to read another part reply only read page read pages dash read section or read -- same (the same line, cut)
  7. AI_MUSIC: `is finer shares: C - - D E - F - is a dotted quarter, an eighth and two quarters` was: is finer shares c d e f is a dotted quarter an eighth and two quarters / now: is finer shares c dash d e f is a dotted quarter an eighth and two quarters -- worse: of three lone dashes one is said, two are not
- The rests differ in 495 more, the words being the same: in 441 a rest is marked with a comma instead of a dash and sounds the same (RES_MELODY treats every PAUSE alike); in 54 a double hyphen now makes a rest it did not make before (better).
- With a sign and no figure: 1,266, words differ in 481. A sample of 54 was read: better in nearly all ([date] no longer stops the reading, Greek letters, minus, the warning sign). Worse: `use == to compare` says equals, and `First ^ (powers)` says to the power powers.
- With a figure: 2,797, words differ in 627. 578 of them are under 330 characters; I read the first 458 of those (sentences and the blocks that hold them, long ones cut off on my screen). 4 wrong, 1 dropped, about 45 clumsy (nearly all formulas and code), the rest right or neutral. Every sentence of the health, water, food and farming lessons among them was right or neutral.

Wrong in Lantern's own pages:

1. COMPOSE (spelling): `necessary: one collar, two sleeves (1 c, 2 s)`: one c, **two seconds**.
2. ENGINEERING: `=RPARALLEL(100,220)`: **one hundred thousand two hundred twenty**.
3. SHEET_FN_HELP: `FV(4%/12,120,-100)`: twelve **thousand one hundred twenty**.
4. A spreadsheet guide: `=ROUND(B2/3,2)`: b **two thirds** two. (`B10/4` says over.)
5. MATH: `A factorial - written 5! -`: the ! is not said.
6. In sentences the mends did not change: `1 g = 9.80665 m/s²` (one **gram** equals), `FM 4-25.11` (four **to** twenty five).
7. MUSIC time signatures: 3/4 is three quarters and 6/8 six eighths while 4/4 is four over four (clumsy).

## D. Fuzz

20,000 random strings: none stopped the reading; none had a figure unsaid and uncounted (tested two ways: some number word is said, and changing one digit changes what is said); none slower than 200 ms per 200 characters. Strings of one repeated piece, 200 and 2,000 characters: the slowest took under 1 ms per 200.

## E. Each module cut out

All load. What goes silent and uncounted (1,230 texts each):

- **RES_NUMBERS or RES_FIGURES** (the same result): `Give .5 mg` says **five**; `10 µg` says **one zero g**; `1:10` says one one zero; money signs and the degree sign are silent. SAFETY.
- **RES_SIGNS**: `<5 kg` and `>5 kg` both say five kilograms; feet and inches are silent. SAFETY.
- **RES_BETWEEN**: the slash of `250 mg/5 mL` and `500 mg/65 mg` is silent.
- **RES_UNITS**: the slash of `100 units/mL` and `10 breaths/min` is silent; units are spelled.
- **RES_MARKS**: 5' and 5" and dots between figures are silent; a dash between words loses its rest.
- **RES_UNREAD**: the words are the same, but there is no count: `5 мг` says five and nothing tells the listener.
- **RES_TEXT**: there is no readText or sentences.
- **RES_SPELL**: `readText` **throws** (R.pronounce is not a function) on any word. It is in RES_TEXT's Depends line.

## Not done

No sound was listened to: words and rests only. The last 120 or so changed sentences with figures, and the 49 longer than 330 characters, were not read. Lantern's text was taken from the strings of the source, not from the drawn page, so words put together as the page runs were not seen. The earlier reviews were not opened at all, so some rows here may be in them.
