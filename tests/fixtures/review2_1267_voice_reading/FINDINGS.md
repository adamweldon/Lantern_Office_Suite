# Review 2 of the voice's reading (1.24.67): RES_SIGNS, RES_NUMBERS, RES_UNREAD, RES_TEXT

1,020 inputs were written before the modules' code was read (one look at the first lines of the writer's test, some 15 of its rows, came first, by accident of opening the file). 820 more were made while trying to break it. After duplicates and near-duplicates 1734 rows are kept in `rows.json`; `tests/review2_voice_reading_1267.js` replays them.

Rows of the second kind that were read and found right hold, as `right`, what is said today. What each grade means: SAME, the same meaning; NEUTRAL, the sign is said; COUNTED, not said and `R.unread` counts it; POOR, clumsy; WRONG, another meaning; DROPPED, a sign with meaning neither said nor counted.

| grade | rows |
|---|---|
| SAME | 1337 |
| NEUTRAL | 122 |
| COUNTED | 8 |
| POOR | 112 |
| WRONG | 68 |
| DROPPED | 87 |

The rows of a finding are several of one kind on purpose, so the count of findings says more than the count of rows.

## 1. WRONG, SAFETY: a time of day is read as a ratio when a word like solution, mix, bleach, parts, gear or compression stands in its sentence

How sure: certain; new with the mends.

| input | said | right |
|---|---|---|
| `Give the ORS solution at 8:15, 12:15 and 18:15.` | give the o r s solution at eight colon fifteen twelve to fifteen and eighteen colon fifteen | give the o r s solution at eight fifteen twelve fifteen and eighteen fifteen |
| `ORS solution at 6:00, 10:15 and 14:30` | o r s solution at six colon zero zero ten to fifteen and fourteen colon thirty | o r s solution at six [o clock] ten fifteen and fourteen thirty |
| `Change the solution: 8:15, 12:15, 18:15.` | change the solution eight to fifteen twelve to fifteen eighteen colon fifteen | change the solution eight fifteen twelve fifteen eighteen fifteen |
| `The solution is ready 7:45 tomorrow.` | the solution is ready seven to forty five tomorrow | the solution is ready seven forty five tomorrow |
| `Chlorine solution made 9:20, use by 21:20` | chlorine solution made nine to twenty use by twenty one colon twenty | chlorine solution made nine twenty use by twenty one twenty |
| `Bleach is 1:10; class starts 8:30.` | bleach is one to ten class starts eight to thirty | bleach is one to ten class starts eight thirty |
| `Bleach the tank 8:30 and 20:30.` | bleach the tank eight to thirty and twenty colon thirty | bleach the tank eight thirty and twenty thirty |
| `Compressions started 2:15, stopped 2:32.` | compressions started two to fifteen stopped two to thirty two | compressions started two fifteen stopped two thirty two |
| `Compression stockings off 9:30, on 7:15` | compression stockings off nine to thirty on seven to fifteen | compression stockings off nine thirty on seven fifteen |
| `Compression dressing changed 10:45` | compression dressing changed ten to forty five | compression dressing changed ten forty five |
| `Mixing starts 6:30.` | mixing starts six to thirty | mixing starts six thirty |
| `Parts arrive 10:15.` | parts arrive ten to fifteen | parts arrive ten fifteen |
| `Parts shop open 8:30-12:15` | parts shop open eight to thirty dash twelve to fifteen | parts shop open eight thirty (to/dash) twelve fifteen |
| `Concrete mix arrives 7:45` | concrete mix arrives seven to forty five | concrete mix arrives seven forty five |
| `Gear check 9:30` | gear check nine to thirty | gear check nine thirty |
| `Gear oil changed 9:45` | gear oil changed nine to forty five | gear oil changed nine forty five |
| `Mixed ward visiting 6:30-7:30` | mixed ward visiting six to thirty dash seven to thirty | mixed ward visiting six thirty (to/dash) seven thirty |
| `Scale model club 6:30` | scale model club six to thirty | scale model club six thirty |

## 2. DROPPED, SAFETY: a minus typed as an en dash or em dash with a space after it is not said

How sure: certain for the en dash (typeset text writes minus so); the em dash is rare; "Weight change: - 5 kg" is new with the mends and rarer.

| input | said | right |
|---|---|---|
| `Store at – 20 °C.` | store at twenty degrees celsius | store at (minus/dash) twenty degrees celsius |
| `Store at — 20 °C.` | store at twenty degrees celsius | store at (minus/dash) twenty degrees celsius |
| `Freeze to – 18°C or colder.` | freeze to eighteen degrees celsius or colder | freeze to (minus/dash) eighteen degrees celsius or colder |
| `The night fell to – 5 °C.` | the night fell to five degrees celsius | the night fell to (minus/dash) five degrees celsius |
| `Below – 40 the fuel gels.` | below forty the fuel gels | below (minus/dash) forty the fuel gels |
| `Weight change: - 5 kg` | weight change five kilograms | weight change (minus/dash) five kilograms |
| `Temp – 5 °C` | temp five degrees celsius | temp (minus/dash) five degrees celsius |
| `—5 °C` | five degrees celsius | (minus/dash) five degrees celsius |

## 3. DROPPED, SAFETY: a minus after a letter or word, or before "ve", is not said (its plus is): blood groups, test results, ions

How sure: certain; "Test result: -" is new with the mends.

| input | said | right |
|---|---|---|
| `O- blood` | o blood | o (minus/dash/negative) blood |
| `Give O- blood only.` | give o blood only | give o (minus/dash/negative) blood only |
| `O- can give to anyone` | o can give to anyone | o (minus/dash/negative) can give to anyone |
| `O- or O+` | o or o plus | o (minus/dash/negative) or o plus |
| `A+, B-, O+` | a plus b o plus | a plus b (minus/dash/negative) o plus |
| `Blood type A-` | blood type a | blood type a (minus/dash/negative) |
| `Group B- blood` | group b blood | group b (minus/dash/negative) blood |
| `AB-` | a b | a b (minus/dash/negative) |
| `Rh- mother` | r h mother | r h (minus/dash/negative) mother |
| `Rh -ve mother` | r h ve mother | r h (minus/dash/negative) (ve/v e) mother |
| `Is he HIV+ or HIV-?` | is he h i v plus or h i v | is he h i v plus or h i v (minus/dash/negative) |
| `HIV -ve blood only` | h i v ve blood only | h i v (minus/dash/negative) (ve/v e) blood only |
| `+ve/-ve` | plus ve ve | plus (ve/v e) [slash] (minus/dash/negative) (ve/v e) |
| `Rh+/Rh-` | r h plus r h | r h plus [slash] r h (minus/dash/negative) |
| `Protein +, sugar -` | protein plus sugar | protein plus sugar (minus/dash/negative) |
| `Protein: -` | protein | protein (minus/dash/negative) |
| `Test result: - (no malaria)` | test result no malaria | test result (minus/dash/negative) no malaria |
| `Urine protein: --` | urine protein | urine protein (minus minus/dash dash) |
| `K+, Na+, Cl-` | k plus na plus c l | k plus (na/n a) plus c l (minus/dash/negative) |
| `OH-` | o h | o h (minus/dash/negative) |
| `In water, NO3- under 50 mg/L is safe for babies.` | in water no three under fifty milligrams per liter is safe for babies | in water n o three (minus/dash) under fifty milligrams per liter is safe for babies |
| `Charge: 2-` | charge two | charge two (minus/dash) |

## 4. DROPPED, SAFETY: the negative terminal or lead written as a bare hyphen is not said (the plus is)

How sure: certain.

| input | said | right |
|---|---|---|
| `Red to +, black to -.` | red to plus black to | red to plus black to (minus/dash) |
| `Red is +, black is -.` | red is plus black is | red is plus black is (minus/dash) |
| `Disconnect the - terminal first.` | disconnect the terminal first | disconnect the (minus/dash) terminal first |
| `Remove the - lead first, then the + lead.` | remove the lead first then the plus lead | remove the (minus/dash) lead first then the plus lead |
| `Connect the - lead last.` | connect the lead last | connect the (minus/dash) lead last |
| `Connect the black lead to -` | connect the black lead to | connect the black lead to (minus/dash) |
| `Pin + goes to -` | pin plus goes to | pin plus goes to (minus/dash) |
| `"-" terminal` | terminal | (minus/dash) terminal |
| `5 V -` | five volts | five volts (minus/dash) |
| `-ve lead` | ve lead | (minus/dash/negative) (ve/v e) lead |

## 5. DROPPED, SAFETY: the dash of a half-open range before < is not said: "ten less than fifteen"

How sure: certain; the form is on WHO child-health charts.

| input | said | right |
|---|---|---|
| `10-<15 kg` | ten less than fifteen kilograms | ten (to/dash) less than fifteen kilograms |
| `Child 4-<6 kg: 1 tablet` | child four less than six kilograms one tablet | child four (to/dash) less than six kilograms one tablet |
| `Child 2-<5 years: 1 tablet` | child two less than five years one tablet | child two (to/dash) less than five years one tablet |
| `Children 10-<20 kg: 250 mg` | children ten less than twenty kilograms two hundred fifty milligrams | children ten (to/dash) less than twenty kilograms two hundred fifty milligrams |
| `Weight 10–<14 kg` | weight ten less than fourteen kilograms | weight ten (to/dash) less than fourteen kilograms |
| `2-<12 months` | two less than twelve months | two (to/dash) less than twelve months |
| `Age 2-<5 y` | age two less than five y | age two (to/dash) less than five y |
| `3-<6 kg` | three less than six kilograms | three (to/dash) less than six kilograms |
| `20-≤50` | twenty at most fifty | twenty (to/dash) (at most/less than or equal to) fifty |

## 6. WRONG, SAFETY: thousands set with a thin, narrow or no-break space fall into two numbers; with 000 they are read figure by figure (POOR)

How sure: certain for the thin and narrow spaces; the no-break space can also part a count from a strength.

| input | said | right |
|---|---|---|
| `Give 1 500 mL over 8 h.` | give one five hundred milliliters over eight hours | give one (thousand five hundred/space five hundred) milliliters over eight hours |
| `Give 1 500 mg.` | give one five hundred milligrams | give one thousand five hundred milligrams |
| `Give 1 500 mg.` | give one five hundred milligrams | give one thousand five hundred milligrams |
| `12 500 units` | twelve five hundred units | twelve thousand five hundred units |

## 7. DROPPED, SAFETY: what stands between two amounts is not said when it is a spaced em dash, an ellipsis or a double hyphen

How sure: certain that nothing is said (there is a short rest between the figures).

| input | said | right |
|---|---|---|
| `Take 1 — 2 tablets.` | take one two tablets | take one (to/dash) two tablets |
| `every 4 — 6 hours` | every four six hours | every four (to/dash) six hours |
| `Take 5 — 10 mg` | take five ten milligrams | take five (to/dash) ten milligrams |
| `Give 10…20 mg` | give ten twenty milligrams | give ten (to/dash/dot dot dot) twenty milligrams |
| `Give 10 ... 20 mg` | give ten twenty milligrams | give ten (to/dash/dot dot dot) twenty milligrams |
| `10...20 mg` | ten twenty milligrams | ten (to/dash/dot dot dot) twenty milligrams |
| `0.5…1` | zero point five one | zero point five (to/dash/dot dot dot) one |
| `4 -- 6` | four six | four (to/dash/dash dash) six |

## 8. WRONG, SAFETY: C after an amount is always degrees Celsius: cups in a recipe, coulombs

How sure: certain.

| input | said | right |
|---|---|---|
| `2 C flour` | two degrees celsius flour | two (cups/c) flour |
| `1 C sugar and 2 C water` | one degree celsius sugar and two degrees celsius water | one (cup/c) sugar and two (cups/c) water |
| `Add 2 C warm water.` | add two degrees celsius warm water | add two (cups/c) warm water |
| `Add 1 C of rice and 3 C of broth.` | add one degree celsius of rice and three degrees celsius of broth | add one (cup/c) of rice and three (cups/c) of broth |
| `1 C. flour` | one degree celsius flour | one (cup/c) flour |
| `10 C of charge` | ten degrees celsius of charge | ten (coulombs/c) of charge |
| `1.6 x 10^-19 C` | one point six times ten to the power minus nineteen degrees celsius | one point six times ten to the power minus nineteen (coulombs/c) |

## 9. WRONG, SAFETY: small t after an amount is always tonnes: teaspoons in a recipe

How sure: certain; the tonne is right for "5 t of gravel".

| input | said | right |
|---|---|---|
| `1 T sugar, 1 t salt` | one t sugar one tonne salt | one (tablespoon/t) sugar one (teaspoon/t) salt |
| `2 t salt` | two tonnes salt | two (teaspoons/t) salt |
| `1 t baking soda` | one tonne baking soda | one (teaspoon/t) baking soda |
| `1 t of iodine` | one tonne of iodine | one (teaspoon/t) of iodine |

## 10. WRONG, SAFETY: a ratio after at, by or from is read as a time where none of the listed words stands by, whatever else the sentence says

How sure: certain for the first three; "Soak at 1:10 for 10 min" and "Run the chainsaw at 1:50" can be argued, and there the neutral "colon" is the ruling.

| input | said | right |
|---|---|---|
| `Use Dettol at 1:20 with water.` | use dettol at one twenty with water | use dettol at one (to/colon) twenty with water |
| `Fuel to oil at 1:40.` | fuel to oil at one forty | fuel to oil at one (to/colon) forty |
| `Premix at 1:25 for the saw.` | premix at one twenty five for the saw | premix at one (to/colon) twenty five for the saw |
| `Run the chainsaw at 1:50.` | run the chainsaw at one fifty | run the chainsaw at one (to/colon) fifty |
| `Two-stroke oil from 1:25 to 1:50` | two stroke oil from one twenty five to one fifty | two stroke oil from one (to/colon) twenty five to one (to/colon) fifty |
| `Apply neem oil at 1:20 with water.` | apply neem oil at one twenty with water | apply neem oil at one (to/colon) twenty with water |
| `Sterilise with chlorine at 1:10.` | sterilise with chlorine at one ten | sterilise with chlorine at one (to/colon) ten |
| `Spray the disinfectant at 1:30.` | spray the disinfectant at one thirty | spray the disinfectant at one (to/colon) thirty |
| `Soak at 1:10 for 10 min.` | soak at one ten for ten minutes | soak at one (to/colon) ten for ten minutes |

## 11. DROPPED: a minus beside a letter in a formula is not said

How sure: certain.

| input | said | right |
|---|---|---|
| `x-3` | x three | x (minus/dash) three |
| `(x-3)` | x three | x (minus/dash) three |
| `5-x` | five x | five (minus/dash) x |
| `n-1` | n one | n (minus/dash) one |
| `a - b` | a b | a (minus/dash) b |
| `a-b` | a b | a (minus/dash) b |
| `x = -y` | x equals y | x equals (minus/dash) y |
| `a = -b + 5` | a equals b plus five | a equals (minus/dash) b plus five |
| `F = -kx` | f equals k x | f equals (minus/dash) k x |
| `x = 5-y` | x equals five y | x equals five (minus/dash) y |
| `-x` | x | (minus/dash) x |

## 12. DROPPED, SAFETY: a slash between letters is not said: a division reads as a product, and mg/kg without a figure has no per

How sure: certain; the letters are said, the sign is not.

| input | said | right |
|---|---|---|
| `I = V/R` | i equals v r | i equals v (over/slash/divided by/per) r |
| `R = V/I` | r equals v i | r equals v (over/slash/divided by/per) i |
| `I = P/V` | i equals p v | i equals p (over/slash/divided by/per) v |
| `t = d/v` | t equals d v | t equals d (over/slash/divided by/per) v |
| `a/b` | a b | a (over/slash/divided by/per) b |
| `Dose in mg/kg` | dose in m g k g | dose in (milligrams/m g) (per/slash) (kilogram/k g) |
| `The dose is in mg/kg/day.` | the dose is in m g k g day | the dose is in (milligrams/m g) (per/slash) (kilogram/k g) (per/slash) day |
| `Give the dose in mcg/kg/min.` | give the dose in m c g k g min | give the dose in (micrograms/m c g) (per/slash) (kilogram/k g) (per/slash) (minute/min) |
| `Set the pump in mL/hr not mg/hr.` | set the pump in m l h r not m g h r | set the pump in (milliliters/m l) (per/slash) (hour/h r) not (milligrams/m g) (per/slash) (hour/h r) |
| `km/h` | k m h | (kilometers/k m) (per/slash) (hour/h) |
| `m/s²` | m s squared | (meters/m) (per/slash) (second/s) squared |

## 13. WRONG: decades and plurals of a figure are read as seconds

How sure: certain.

| input | said | right |
|---|---|---|
| `in his 40s` | in his forty seconds | in his (forties/forty s) |
| `She is in her 30s.` | she is in her thirty seconds | she is in her (thirties/thirty s) |
| `Patients in their 60s and 70s` | patients in their sixty seconds and seventy seconds | patients in their (sixties/sixty s) and (seventies/seventy s) |
| `Heart rate in the 50s` | heart rate in the fifty seconds | heart rate in the (fifties/fifty s) |
| `Sats in the 80s need oxygen.` | sats in the eighty seconds need oxygen | sats in the (eighties/eighty s) need oxygen |
| `temperatures in the 80s` | temperatures in the eighty seconds | temperatures in the (eighties/eighty s) |
| `the 1960s and '70s` | the nineteen sixties and seventy seconds | the nineteen sixties and (seventies/seventy s) |
| `the ’90s` | the ninety seconds | the (nineties/ninety s) |
| `Mind your 2s and 3s.` | mind your two seconds and three seconds | mind your (twos/two s) and (threes/three s) |
| `Cut into 1/4s` | cut into one quarter second | cut into (quarters/one quarters/one quarter s) |

## 14. WRONG: F, N, W and the seconds mark are read as another unit: farads as Fahrenheit, north and west as newtons and watts, seconds of arc as inches

How sure: certain.

| input | said | right |
|---|---|---|
| `1 F capacitor` | one degree fahrenheit capacitor | one (farad/f) capacitor |
| `1000 F supercap` | one thousand degrees fahrenheit supercap | one thousand (farads/f) supercap |
| `1.5e-6 F` | one point five e minus six degrees fahrenheit | one point five e minus six (farads/f) |
| `40 N, 73 W` | forty newtons seventy three watts | forty (north/n) seventy three (west/w) |
| `40.7 N 74.0 W` | forty point seven newtons seventy four point zero watts | forty point seven (north/n) seventy four point zero (west/w) |
| `45° 30' 15" W` | forty five degrees thirty minutes fifteen inches w | forty five degrees thirty minutes fifteen seconds w |

## 15. WRONG: NO3 and NO2 are read as the word no

How sure: certain; "no" is said as the word.

| input | said | right |
|---|---|---|
| `Test for NO3 in water.` | test for no three in water | test for n o three in water |
| `Keep NO2 below 3 mg/L.` | keep no two below three milligrams per liter | keep n o two below three milligrams per liter |
| `Nitrate (NO3) 50 mg/L` | nitrate no three fifty milligrams per liter | nitrate n o three fifty milligrams per liter |

## 16. WRONG: m for months in an age is read as meters

How sure: fair: m is also the meter, so "m" said as a letter would be the neutral reading.

| input | said | right |
|---|---|---|
| `6-59 m` | six to fifty nine meters | six to fifty nine (months/m) |
| `0-2 m: 1 mL` | zero to two meters one milliliter | zero to two (months/m) one milliliter |
| `2 m - 5 y: 5 mL` | two meters dash five y five milliliters | two (months/m) dash five (years/y) five milliliters |
| `6 m old` | six meters old | six (months/m) old |

## 17. DROPPED, SAFETY: a minus beside a slash is not said

How sure: certain.

| input | said | right |
|---|---|---|
| `+12V/-12V` | plus twelve volts twelve volts | plus twelve volts (slash/or) minus twelve volts |
| `-/+ 5` | plus five | (minus/dash) [slash/or] plus five |

## 18. POOR: an ohm sign after a no-break or narrow space is read as the letter omega (was right before)

How sure: certain; new with the mends.

| input | said | right |
|---|---|---|
| `10 Ω` | ten omega | ten ohms |
| `10 Ω resistor` | ten omega resistor | ten ohms resistor |

## 19. POOR, SAFETY: 0,125 mg is read as if the comma parted thousands: a listener can catch only the last part

How sure: fair: the comma is said, the danger is what a listener catches.

| input | said | right |
|---|---|---|
| `Give 0,125 mg digoxin` | give zero comma one hundred twenty five milligrams digoxin | give zero (comma/point) one two five milligrams digoxin |
| `0,25 mg` | zero comma twenty five milligrams | zero (comma/point) two five milligrams |

## 20. DROPPED: a decimal comma after a point as thousands is not said

How sure: certain.

| input | said | right |
|---|---|---|
| `1.000,50` | one point zero zero zero fifty | (one thousand point five zero/one point zero zero zero comma (fifty/five zero)) |
| `€1.250,50` | one point two five zero euros fifty | (one thousand two hundred fifty euros and fifty cents/one point two five zero comma (fifty/five zero) euros) |

## 21. WRONG: an apostrophe as thousands is read as feet

How sure: certain, rare.

| input | said | right |
|---|---|---|
| `1'000'000 units` | one foot zero zero zero feet zero zero zero units | one million units |

## 22. DROPPED: star, dagger-like and hash marks after a word are not said nor counted

How sure: certain, minor.

| input | said | right |
|---|---|---|
| `5 mg*` | five milligrams | five milligrams (star/asterisk) |
| `C#` | c | c (sharp/hash/number) |
| `#hashtag` | hashtag | (hash/number) hashtag |
| `=[Qty]*[Price]` | equals qty price | equals qty (times/star) price |

## 23. POOR: a round figure after of, to or by is read as a year

How sure: certain, clumsy.

| input | said | right |
|---|---|---|
| `a dose of 1250` | a dose of twelve fifty | a dose of one thousand two hundred fifty |
| `Increase to 1250.` | increase to twelve fifty | increase to one thousand two hundred fifty |
| `a total of 1850` | a total of eighteen fifty | a total of one thousand eight hundred fifty |

## 24. WRONG: a hyphen after a.m. is read as minus

How sure: certain.

| input | said | right |
|---|---|---|
| `9 a.m.-5 p.m.` | nine a m minus five p m | nine a m (to/dash) five p m |
| `8 a.m.-8 p.m.` | eight a m minus eight p m | eight a m (to/dash) eight p m |

## 25. POOR, SAFETY: capital warnings spelled letter by letter (the dictionary's doing, not these four modules')

How sure: certain, but from the dictionary (RES_SPELL), as before the mends.

| input | said | right |
|---|---|---|
| `WARNING: DANGER OF DEATH` | warning danger of d e a t h | warning danger of death |
| `TOXIC` | t o x i c | toxic |

## 26. POOR: no milligrams below nought: a hyphen glued to an amount after a word

How sure: fair.

| input | said | right |
|---|---|---|
| `Paracetamol -500 mg` | paracetamol minus five hundred milligrams | paracetamol [dash] five hundred milligrams |
| `Boil -1 minute` | boil minus one minute | boil [dash] one minute |

## 27. Poor only, nobody misled

- `Give 5. mg now.`: give five m g now
- `BP 120/80 mmHg`: b p one hundred twenty over eighty m m h g
- `Adrenaline 1:1,000, 0.5 mL IM`: adrenaline one colon one thousand zero point five milliliters im
- `Epinephrine 0.3 mg IM`: epinephrine zero point three milligrams im
- `1 000 mg`: one zero zero zero milligrams
- `10 000 units`: ten zero zero zero units
- `2 mg IV or IM`: two milligrams i v or im
- `100 nF`: one hundred n f
- `22 pF`: twenty two p f
- `1.5 mm2 cable`: one point five m m two cable
- `3.3V-5V logic`: three point three volts to five v logic
- `A0-A5`: a zero a five
- `1013 hPa`: one thousand thirteen hpa
- `Tighten to 25 N·m.`: tighten to twenty five newtons m
- `Tighten to 25 Nm.`: tighten to twenty five n m
- `Torque 18 ft-lb`: torque eighteen feet l b
- `Torque 18 ft·lb`: torque eighteen feet l b
- `80 ft lb`: eighty feet l b
- `Fall of 1/4 in per ft`: fall of one quarter in per f t
- `C:N ratio of 25:1 to 30:1`: c n ratio of twenty five to one to thirty to one
- `6 ft 2 in`: six feet two in
- `1 cu ft`: one cu f t
- `200 sq ft`: two hundred s q f t
- `1 acre = 43,560 sq ft`: one acre equals forty three thousand five hundred sixty s q f t
- `1 qt`: one q t
- `3 pt`: three p t
- `8 fl oz`: eight f l oz
- `100 kcal`: one hundred kcal
- `85 dB`: eighty five d b
- `500 nm`: five hundred n m
- `Hold for 10 secs.`: hold for ten secs
- `5 yrs`: five yrs
- `2 wks`: two w k s
- `50 cl`: fifty c l
- `$-20`: dollars minus twenty
- `US$40`: us forty dollars
- `3/16 in`: three over sixteen in
- `1 000 000`: one zero zero zero zero zero zero
- `iv) Rest`: iv rest
- `12 St. John St.`: twelve saint john s t
- `Mr. Adams lives at 221B Baker St.`: mister adams lives at two hundred twenty one b baker s t
- `Call 555-0123.`: call five hundred fifty five dash zero one two three
- `Call 555-123-4567 now.`: call five hundred fifty five dash one hundred twenty three dash four thousand five hundred sixty seven now
- `Call (555) 123-4567.`: call five hundred fifty five one hundred twenty three to four thousand five hundred sixty seven
- `Tel. +44 20 7946 0958`: tel plus forty four twenty seven thousand nine hundred forty six zero nine five eight
- `Poison line: 1-800-222-1222`: poison line one dash eight hundred dash two hundred twenty two dash one thousand two hundred twenty two
- `ISBN 978-0-306-40615-7`: i s b n nine hundred seventy eight dash zero dash three hundred six dash forty thousand six hundred fifteen dash seven
- `report_final.docx`: report final docx
- `C:\Users\Bob`: c users bob
- `Go to example.org.`: go to example org
- `Write to help@example.org`: write to help at example org
- `bob.smith@example.co.uk`: bob smith at example co uk
- `=SUM(A1:A5)`: equals sum a one a five
- `/etc/hosts`: et cetera hosts
- `CO2`: co two
- `CO₂ kills.`: co two kills
- `CO is not CO₂.`: co is not co two
- `NaCl`: nacl
- `NaHCO3`: nahco three
- `SO4²⁻`: so four two minus
- `COVID-19`: c o v i d nineteen
- `Ø 10 mm`: o ten millimeters
- `Ø10 hole`: o ten hole
- `w/o salt`: w o salt
- `c/o Mary`: c o mary
- `Save as "plan.txt".`: save as plan t x t
- `I weigh 5 st 6 lb.`: i weigh five s t six pounds
- `1 000 mL`: one zero zero zero milliliters
- `15–20 min per lb`: fifteen to twenty minutes per l b
- `10 -mg dose`: ten m g dose
- `<b>bold</b>`: less than b more than bold less than b more than
- `SODIS: 6 h sun`: s o d i s six hours sun
- `5 ng/mL`: five n g per milliliter
- `MUAC <11.5 cm`: m u a c less than eleven point five centimeters
- `5-gal. pail`: five gal pail
- `100-W bulb`: one hundred w bulb
- `12-V system`: twelve v system
- `10 in by 12 in`: ten in by twelve in
- `1 000 mL`: one zero zero zero milliliters
- `1 000 mL`: one zero zero zero milliliters
- `1 000 mL`: one zero zero zero milliliters
- `10⁻³ mol/L`: ten to the power minus three mol per liter
- `1 500 mL`: one five hundred milliliters
- `2 500 mg`: two five hundred milligrams
- `12 500 IU`: twelve five hundred i u
- `5 000 IU`: five zero zero zero i u
- `10 000`: ten zero zero zero
- `100 000 units`: one hundred zero zero zero units
- `1 234 567`: one two hundred thirty four five hundred sixty seven
- `25 000 IU/mL`: twenty five zero zero zero i u per milliliter
- `2"x4"`: two inches x four inches
- `5 ' 10 "`: five ten
- `24 in x 36 in`: twenty four in x thirty six in
- `1 1 / 2 cups`: one one over two cups
- `5 000 kr`: five zero zero zero k r
- `Boil 2 000 mL.`: boil two zero zero zero milliliters
- `2 in. x 4 in.`: two in x four in
- `3 qt. water`: three q t water
- `2 pt. milk`: two p t milk
- `1 pt. blood`: one p t blood
- `2-A fuse`: two a fuse

## 28. Cutting a module out: nothing stops, but the words can turn dangerous

- RES_NUMBERS cut: a true minus is lost (`Freeze at −18 °C.` is "freeze at one eight c") and micro is lost (`5 µg` is "five g"), neither counted. SAFETY if it is ever cut.
- RES_UNREAD cut: `5–10 mL` is "five ten milliliters"; every time and ratio is said with "colon"; nothing is counted.
- RES_SIGNS cut: signs are dropped but `R.unread` counts them.
- RES_TEXT cut: no readText at all.

## Against the page before the mends (commit e6ce1be)

- Lesson and guide strings of the source: 7,576 sentences, 2,614 with a figure or a sign; the words changed in 266, of which 83 used to stop with an error (words in square brackets). The words that changed were read in every one of the 183 others. None is worse in meaning.
- The project's own documents (.md, .txt): 30,487 sentences, 2,695 changed. These were read by kind of change (262 kinds, one to three examples each), not one by one. No new wrong meaning seen.
- The rows here: 19 right readings are now worse. 15 are WRONG (finding 1), 2 DROPPED (`Weight change: - 5 kg`, `Test result: - (no malaria)`), 2 POOR (finding 18).
- Also, some 30 rows with a plain time of day that used to be read as a time now say "colon" (`The bus leaves 6:30.`, `Sunrise 5:48`, `2:30 in the morning`, `Mix the batch at 6:30 pm.`). That is the ruling's neutral word, but in the last two the text does settle it.

## Made-up strings

19,000 strings in three runs: none stops the reading. 69,789 single figures were changed one at a time: what is said changed each time, or the count did. Two strings took 541 and 465 ms once, on a busy machine, and 1 to 46 ms when run again: not a finding. Some 40 repeated patterns of 200 and 3,000 characters: none over 60 ms and 1,000 ms.

## The rules of a module, and the split

All four are ASCII, ES5 and hold no quote character in a regex literal. Marker to marker: RES_SIGNS 9,954, RES_NUMBERS 9,930, RES_UNREAD 9,829, RES_TEXT 9,514 (9,981 / 9,959 / 9,857 / 9,540 with the END line).

The split was tried on a scratch page: RES_FIGURES (from `ONES` to the end of `R.figures` in RES_TEXT; 3,179 characters) and RES_BETWEEN (from `var YEAR` to the end of `R.between` in RES_UNREAD, with `R.isUnit`; 7,295). Both lift out with no variable shared; RES_TEXT keeps ten words of its own for the fallback. The words said are the same on 2,000 of 2,000 texts. RES_UNREAD falls to 2,722 and RES_TEXT to 6,602. Two things to know: it gives no room to RES_SIGNS or RES_NUMBERS, where most of the mends above belong (the table of units would be the cut there, say RES_UNITS); and with RES_FIGURES alone cut, `R.numbers` hands the figures back untouched and RES_TEXT drops them ("give m g at"), uncounted: the fallback in RES_TEXT must ask for `R.figures` too.
