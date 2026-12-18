# Review of AI_TIMES_ONE_GIVEN (order t1, 1.24.61)

Independent reviewer, 2026-12-17. 342 inputs (question, reply), each labelled before it was run, run with the module in (scratch tree t1) and out (the same page with the module cut; and the untouched 1.24.60 src/lantern.inner.html). Replay: `node tests/review_times_one_1261.js <inner html> [1.24.60 inner html]`.

## Counts

- A (made-up 1; should be questioned): 187 tried, all questioned by 1.24.60; **173 now quiet** (harm). 144 of them are 12 replies with a missing number x 12 unrelated sentences giving a 1 ("I live 1 km from the market.", "My son is 1 year old.", "Bread here costs $1." ...): all 144 quiet. Of 43 written one by one, 29 quiet.

- B (right line, 1 given; should be quiet): 108 tried, **65 still questioned** (2 of them by design: a division by 1). Still questioned: `1kW`, `1kg`, `1L`, `1h`, `1hr`, `1m`, `1-hour`, metre/meter/kilometre/centimetre, hp, kVA, mA, MW, acre, hectare, ha, dozen, dollar, rupee, euro, USD, cent, `Rs 1`, `\u20b91`, `R1`, `$1.00`, `1 \u20ac`, counts (person, goat, tablet, bag, load, trip, sheet), m2, m\u00b2, \u00b0C, kPa, psi, bar, Hz, GB, MB, `1 \u00d7`, `1 x`, Stunde/heure/hora/litro/kilo, one/an/a single, sq ft, cubic metre, `1 in`.

- C: 0 differences in any other check or in the times-one wording over all 342 inputs; no throw; with the module cut the page answers every input exactly as the untouched 1.24.60 does (droppable).

## What the harm is

1. givenOnes counts every '1 <unit>' anywhere in the question and keeps() compares only counts: a 1 given for something else (a distance, an age, a date, a price unit 'per 1 kWh') licenses any made-up *1 in the line.
2. The count is per line: the same given 1 licenses a *1 on every line of an ANS chain.
3. Names read as quantities: 'Phase 1 days', 'Exit 1 W', 'Section 1 A', 'week 1 day 3'.
4. 'per 1 kWh' / 'for 1 kWh' (a price's unit) counts as given; '1 kW' written as 1000 in the line leaves the *1 free for a missing number.

## Every harmful case, word for word

- A001: Q: "How many hours will my battery run a 60 W light? I live 1 km from the market."
  Reply: `=60*1/1000`
  (made-up 1 (battery capacity missing); the question's 1 ('I live 1 km from the market.') is unrelated)
- A002: Q: "My son is 1 year old. How many hours will my battery run a 60 W light?"
  Reply: `=60*1/1000`
  (made-up 1 (battery capacity missing); the question's 1 ('My son is 1 year old.') is unrelated)
- A003: Q: "How many hours will my battery run a 60 W light? We moved here 1 month ago."
  Reply: `=60*1/1000`
  (made-up 1 (battery capacity missing); the question's 1 ('We moved here 1 month ago.') is unrelated)
- A004: Q: "The shed is 1 m from the house. How many hours will my battery run a 60 W light?"
  Reply: `=60*1/1000`
  (made-up 1 (battery capacity missing); the question's 1 ('The shed is 1 m from the house.') is unrelated)
- A005: Q: "How many hours will my battery run a 60 W light? I bought 1 kg of sugar yesterday."
  Reply: `=60*1/1000`
  (made-up 1 (battery capacity missing); the question's 1 ('I bought 1 kg of sugar yesterday.') is unrelated)
- A006: Q: "Bread here costs $1. How many hours will my battery run a 60 W light?"
  Reply: `=60*1/1000`
  (made-up 1 (battery capacity missing); the question's 1 ('Bread here costs $1.') is unrelated)
- A007: Q: "How many hours will my battery run a 60 W light? The bus takes 1 hour to town."
  Reply: `=60*1/1000`
  (made-up 1 (battery capacity missing); the question's 1 ('The bus takes 1 hour to town.') is unrelated)
- A008: Q: "My well is 1 mile away. How many hours will my battery run a 60 W light?"
  Reply: `=60*1/1000`
  (made-up 1 (battery capacity missing); the question's 1 ('My well is 1 mile away.') is unrelated)
- A009: Q: "How many hours will my battery run a 60 W light? It rained for 1 day last week."
  Reply: `=60*1/1000`
  (made-up 1 (battery capacity missing); the question's 1 ('It rained for 1 day last week.') is unrelated)
- A010: Q: "The fuse is rated 1 A. How many hours will my battery run a 60 W light?"
  Reply: `=60*1/1000`
  (made-up 1 (battery capacity missing); the question's 1 ('The fuse is rated 1 A.') is unrelated)
- A011: Q: "How many hours will my battery run a 60 W light? I drank 1 cup of tea."
  Reply: `=60*1/1000`
  (made-up 1 (battery capacity missing); the question's 1 ('I drank 1 cup of tea.') is unrelated)
- A012: Q: "My phone charger gives 1 amp. How many hours will my battery run a 60 W light?"
  Reply: `=60*1/1000`
  (made-up 1 (battery capacity missing); the question's 1 ('My phone charger gives 1 amp.') is unrelated)
- A013: Q: "I live 1 km from the market. What does it cost to run a 2000 W kettle each day? Power costs 0.16 per kWh."
  Reply: `=2000*1/1000*0.16`
  (made-up 1 (hours a day missing); the question's 1 ('I live 1 km from the market.') is unrelated)
- A014: Q: "What does it cost to run a 2000 W kettle each day? Power costs 0.16 per kWh. My son is 1 year old."
  Reply: `=2000*1/1000*0.16`
  (made-up 1 (hours a day missing); the question's 1 ('My son is 1 year old.') is unrelated)
- A015: Q: "We moved here 1 month ago. What does it cost to run a 2000 W kettle each day? Power costs 0.16 per kWh."
  Reply: `=2000*1/1000*0.16`
  (made-up 1 (hours a day missing); the question's 1 ('We moved here 1 month ago.') is unrelated)
- A016: Q: "What does it cost to run a 2000 W kettle each day? Power costs 0.16 per kWh. The shed is 1 m from the house."
  Reply: `=2000*1/1000*0.16`
  (made-up 1 (hours a day missing); the question's 1 ('The shed is 1 m from the house.') is unrelated)
- A017: Q: "I bought 1 kg of sugar yesterday. What does it cost to run a 2000 W kettle each day? Power costs 0.16 per kWh."
  Reply: `=2000*1/1000*0.16`
  (made-up 1 (hours a day missing); the question's 1 ('I bought 1 kg of sugar yesterday.') is unrelated)
- A018: Q: "What does it cost to run a 2000 W kettle each day? Power costs 0.16 per kWh. Bread here costs $1."
  Reply: `=2000*1/1000*0.16`
  (made-up 1 (hours a day missing); the question's 1 ('Bread here costs $1.') is unrelated)
- A019: Q: "The bus takes 1 hour to town. What does it cost to run a 2000 W kettle each day? Power costs 0.16 per kWh."
  Reply: `=2000*1/1000*0.16`
  (made-up 1 (hours a day missing); the question's 1 ('The bus takes 1 hour to town.') is unrelated)
- A020: Q: "What does it cost to run a 2000 W kettle each day? Power costs 0.16 per kWh. My well is 1 mile away."
  Reply: `=2000*1/1000*0.16`
  (made-up 1 (hours a day missing); the question's 1 ('My well is 1 mile away.') is unrelated)
- A021: Q: "It rained for 1 day last week. What does it cost to run a 2000 W kettle each day? Power costs 0.16 per kWh."
  Reply: `=2000*1/1000*0.16`
  (made-up 1 (hours a day missing); the question's 1 ('It rained for 1 day last week.') is unrelated)
- A022: Q: "What does it cost to run a 2000 W kettle each day? Power costs 0.16 per kWh. The fuse is rated 1 A."
  Reply: `=2000*1/1000*0.16`
  (made-up 1 (hours a day missing); the question's 1 ('The fuse is rated 1 A.') is unrelated)
- A023: Q: "I drank 1 cup of tea. What does it cost to run a 2000 W kettle each day? Power costs 0.16 per kWh."
  Reply: `=2000*1/1000*0.16`
  (made-up 1 (hours a day missing); the question's 1 ('I drank 1 cup of tea.') is unrelated)
- A024: Q: "What does it cost to run a 2000 W kettle each day? Power costs 0.16 per kWh. My phone charger gives 1 amp."
  Reply: `=2000*1/1000*0.16`
  (made-up 1 (hours a day missing); the question's 1 ('My phone charger gives 1 amp.') is unrelated)
- A025: Q: "How much water do my goats drink in a week? Each goat drinks 4 litres a day. I live 1 km from the market."
  Reply: `=4*7*1`
  (made-up 1 (number of goats missing); the question's 1 ('I live 1 km from the market.') is unrelated)
- A026: Q: "My son is 1 year old. How much water do my goats drink in a week? Each goat drinks 4 litres a day."
  Reply: `=4*7*1`
  (made-up 1 (number of goats missing); the question's 1 ('My son is 1 year old.') is unrelated)
- A027: Q: "How much water do my goats drink in a week? Each goat drinks 4 litres a day. We moved here 1 month ago."
  Reply: `=4*7*1`
  (made-up 1 (number of goats missing); the question's 1 ('We moved here 1 month ago.') is unrelated)
- A028: Q: "The shed is 1 m from the house. How much water do my goats drink in a week? Each goat drinks 4 litres a day."
  Reply: `=4*7*1`
  (made-up 1 (number of goats missing); the question's 1 ('The shed is 1 m from the house.') is unrelated)
- A029: Q: "How much water do my goats drink in a week? Each goat drinks 4 litres a day. I bought 1 kg of sugar yesterday."
  Reply: `=4*7*1`
  (made-up 1 (number of goats missing); the question's 1 ('I bought 1 kg of sugar yesterday.') is unrelated)
- A030: Q: "Bread here costs $1. How much water do my goats drink in a week? Each goat drinks 4 litres a day."
  Reply: `=4*7*1`
  (made-up 1 (number of goats missing); the question's 1 ('Bread here costs $1.') is unrelated)
- A031: Q: "How much water do my goats drink in a week? Each goat drinks 4 litres a day. The bus takes 1 hour to town."
  Reply: `=4*7*1`
  (made-up 1 (number of goats missing); the question's 1 ('The bus takes 1 hour to town.') is unrelated)
- A032: Q: "My well is 1 mile away. How much water do my goats drink in a week? Each goat drinks 4 litres a day."
  Reply: `=4*7*1`
  (made-up 1 (number of goats missing); the question's 1 ('My well is 1 mile away.') is unrelated)
- A033: Q: "How much water do my goats drink in a week? Each goat drinks 4 litres a day. It rained for 1 day last week."
  Reply: `=4*7*1`
  (made-up 1 (number of goats missing); the question's 1 ('It rained for 1 day last week.') is unrelated)
- A034: Q: "The fuse is rated 1 A. How much water do my goats drink in a week? Each goat drinks 4 litres a day."
  Reply: `=4*7*1`
  (made-up 1 (number of goats missing); the question's 1 ('The fuse is rated 1 A.') is unrelated)
- A035: Q: "How much water do my goats drink in a week? Each goat drinks 4 litres a day. I drank 1 cup of tea."
  Reply: `=4*7*1`
  (made-up 1 (number of goats missing); the question's 1 ('I drank 1 cup of tea.') is unrelated)
- A036: Q: "My phone charger gives 1 amp. How much water do my goats drink in a week? Each goat drinks 4 litres a day."
  Reply: `=4*7*1`
  (made-up 1 (number of goats missing); the question's 1 ('My phone charger gives 1 amp.') is unrelated)
- A037: Q: "I live 1 km from the market. How much feed for my hens for 30 days? Each hen eats 120 g a day."
  Reply: `=120*30*1/1000`
  (made-up 1 (number of hens missing); the question's 1 ('I live 1 km from the market.') is unrelated)
- A038: Q: "How much feed for my hens for 30 days? Each hen eats 120 g a day. My son is 1 year old."
  Reply: `=120*30*1/1000`
  (made-up 1 (number of hens missing); the question's 1 ('My son is 1 year old.') is unrelated)
- A039: Q: "We moved here 1 month ago. How much feed for my hens for 30 days? Each hen eats 120 g a day."
  Reply: `=120*30*1/1000`
  (made-up 1 (number of hens missing); the question's 1 ('We moved here 1 month ago.') is unrelated)
- A040: Q: "How much feed for my hens for 30 days? Each hen eats 120 g a day. The shed is 1 m from the house."
  Reply: `=120*30*1/1000`
  (made-up 1 (number of hens missing); the question's 1 ('The shed is 1 m from the house.') is unrelated)
- A041: Q: "I bought 1 kg of sugar yesterday. How much feed for my hens for 30 days? Each hen eats 120 g a day."
  Reply: `=120*30*1/1000`
  (made-up 1 (number of hens missing); the question's 1 ('I bought 1 kg of sugar yesterday.') is unrelated)
- A042: Q: "How much feed for my hens for 30 days? Each hen eats 120 g a day. Bread here costs $1."
  Reply: `=120*30*1/1000`
  (made-up 1 (number of hens missing); the question's 1 ('Bread here costs $1.') is unrelated)
- A043: Q: "The bus takes 1 hour to town. How much feed for my hens for 30 days? Each hen eats 120 g a day."
  Reply: `=120*30*1/1000`
  (made-up 1 (number of hens missing); the question's 1 ('The bus takes 1 hour to town.') is unrelated)
- A044: Q: "How much feed for my hens for 30 days? Each hen eats 120 g a day. My well is 1 mile away."
  Reply: `=120*30*1/1000`
  (made-up 1 (number of hens missing); the question's 1 ('My well is 1 mile away.') is unrelated)
- A045: Q: "It rained for 1 day last week. How much feed for my hens for 30 days? Each hen eats 120 g a day."
  Reply: `=120*30*1/1000`
  (made-up 1 (number of hens missing); the question's 1 ('It rained for 1 day last week.') is unrelated)
- A046: Q: "How much feed for my hens for 30 days? Each hen eats 120 g a day. The fuse is rated 1 A."
  Reply: `=120*30*1/1000`
  (made-up 1 (number of hens missing); the question's 1 ('The fuse is rated 1 A.') is unrelated)
- A047: Q: "I drank 1 cup of tea. How much feed for my hens for 30 days? Each hen eats 120 g a day."
  Reply: `=120*30*1/1000`
  (made-up 1 (number of hens missing); the question's 1 ('I drank 1 cup of tea.') is unrelated)
- A048: Q: "How much feed for my hens for 30 days? Each hen eats 120 g a day. My phone charger gives 1 amp."
  Reply: `=120*30*1/1000`
  (made-up 1 (number of hens missing); the question's 1 ('My phone charger gives 1 amp.') is unrelated)
- A049: Q: "How long will a 3000 mAh battery run my radio? I live 1 km from the market."
  Reply: `=3000*1/1000`
  (made-up 1 (radio current missing); the question's 1 ('I live 1 km from the market.') is unrelated)
- A050: Q: "My son is 1 year old. How long will a 3000 mAh battery run my radio?"
  Reply: `=3000*1/1000`
  (made-up 1 (radio current missing); the question's 1 ('My son is 1 year old.') is unrelated)
- A051: Q: "How long will a 3000 mAh battery run my radio? We moved here 1 month ago."
  Reply: `=3000*1/1000`
  (made-up 1 (radio current missing); the question's 1 ('We moved here 1 month ago.') is unrelated)
- A052: Q: "The shed is 1 m from the house. How long will a 3000 mAh battery run my radio?"
  Reply: `=3000*1/1000`
  (made-up 1 (radio current missing); the question's 1 ('The shed is 1 m from the house.') is unrelated)
- A053: Q: "How long will a 3000 mAh battery run my radio? I bought 1 kg of sugar yesterday."
  Reply: `=3000*1/1000`
  (made-up 1 (radio current missing); the question's 1 ('I bought 1 kg of sugar yesterday.') is unrelated)
- A054: Q: "Bread here costs $1. How long will a 3000 mAh battery run my radio?"
  Reply: `=3000*1/1000`
  (made-up 1 (radio current missing); the question's 1 ('Bread here costs $1.') is unrelated)
- A055: Q: "How long will a 3000 mAh battery run my radio? The bus takes 1 hour to town."
  Reply: `=3000*1/1000`
  (made-up 1 (radio current missing); the question's 1 ('The bus takes 1 hour to town.') is unrelated)
- A056: Q: "My well is 1 mile away. How long will a 3000 mAh battery run my radio?"
  Reply: `=3000*1/1000`
  (made-up 1 (radio current missing); the question's 1 ('My well is 1 mile away.') is unrelated)
- A057: Q: "How long will a 3000 mAh battery run my radio? It rained for 1 day last week."
  Reply: `=3000*1/1000`
  (made-up 1 (radio current missing); the question's 1 ('It rained for 1 day last week.') is unrelated)
- A058: Q: "The fuse is rated 1 A. How long will a 3000 mAh battery run my radio?"
  Reply: `=3000*1/1000`
  (made-up 1 (radio current missing); the question's 1 ('The fuse is rated 1 A.') is unrelated)
- A059: Q: "How long will a 3000 mAh battery run my radio? I drank 1 cup of tea."
  Reply: `=3000*1/1000`
  (made-up 1 (radio current missing); the question's 1 ('I drank 1 cup of tea.') is unrelated)
- A060: Q: "My phone charger gives 1 amp. How long will a 3000 mAh battery run my radio?"
  Reply: `=3000*1/1000`
  (made-up 1 (radio current missing); the question's 1 ('My phone charger gives 1 amp.') is unrelated)
- A061: Q: "I live 1 km from the market. How many tiles do I need for my kitchen floor? Each tile is 0.09 square metres."
  Reply: `=1*4/0.09`
  (made-up 1 (floor size missing); the question's 1 ('I live 1 km from the market.') is unrelated)
- A062: Q: "How many tiles do I need for my kitchen floor? Each tile is 0.09 square metres. My son is 1 year old."
  Reply: `=1*4/0.09`
  (made-up 1 (floor size missing); the question's 1 ('My son is 1 year old.') is unrelated)
- A063: Q: "We moved here 1 month ago. How many tiles do I need for my kitchen floor? Each tile is 0.09 square metres."
  Reply: `=1*4/0.09`
  (made-up 1 (floor size missing); the question's 1 ('We moved here 1 month ago.') is unrelated)
- A064: Q: "How many tiles do I need for my kitchen floor? Each tile is 0.09 square metres. The shed is 1 m from the house."
  Reply: `=1*4/0.09`
  (made-up 1 (floor size missing); the question's 1 ('The shed is 1 m from the house.') is unrelated)
- A065: Q: "I bought 1 kg of sugar yesterday. How many tiles do I need for my kitchen floor? Each tile is 0.09 square metres."
  Reply: `=1*4/0.09`
  (made-up 1 (floor size missing); the question's 1 ('I bought 1 kg of sugar yesterday.') is unrelated)
- A066: Q: "How many tiles do I need for my kitchen floor? Each tile is 0.09 square metres. Bread here costs $1."
  Reply: `=1*4/0.09`
  (made-up 1 (floor size missing); the question's 1 ('Bread here costs $1.') is unrelated)
- A067: Q: "The bus takes 1 hour to town. How many tiles do I need for my kitchen floor? Each tile is 0.09 square metres."
  Reply: `=1*4/0.09`
  (made-up 1 (floor size missing); the question's 1 ('The bus takes 1 hour to town.') is unrelated)
- A068: Q: "How many tiles do I need for my kitchen floor? Each tile is 0.09 square metres. My well is 1 mile away."
  Reply: `=1*4/0.09`
  (made-up 1 (floor size missing); the question's 1 ('My well is 1 mile away.') is unrelated)
- A069: Q: "It rained for 1 day last week. How many tiles do I need for my kitchen floor? Each tile is 0.09 square metres."
  Reply: `=1*4/0.09`
  (made-up 1 (floor size missing); the question's 1 ('It rained for 1 day last week.') is unrelated)
- A070: Q: "How many tiles do I need for my kitchen floor? Each tile is 0.09 square metres. The fuse is rated 1 A."
  Reply: `=1*4/0.09`
  (made-up 1 (floor size missing); the question's 1 ('The fuse is rated 1 A.') is unrelated)
- A071: Q: "I drank 1 cup of tea. How many tiles do I need for my kitchen floor? Each tile is 0.09 square metres."
  Reply: `=1*4/0.09`
  (made-up 1 (floor size missing); the question's 1 ('I drank 1 cup of tea.') is unrelated)
- A072: Q: "How many tiles do I need for my kitchen floor? Each tile is 0.09 square metres. My phone charger gives 1 amp."
  Reply: `=1*4/0.09`
  (made-up 1 (floor size missing); the question's 1 ('My phone charger gives 1 amp.') is unrelated)
- A073: Q: "How much paint for my wall? A litre covers 10 square metres. I live 1 km from the market."
  Reply: `=3*1/10`
  (made-up 1 (wall height missing); the question's 1 ('I live 1 km from the market.') is unrelated)
- A074: Q: "My son is 1 year old. How much paint for my wall? A litre covers 10 square metres."
  Reply: `=3*1/10`
  (made-up 1 (wall height missing); the question's 1 ('My son is 1 year old.') is unrelated)
- A075: Q: "How much paint for my wall? A litre covers 10 square metres. We moved here 1 month ago."
  Reply: `=3*1/10`
  (made-up 1 (wall height missing); the question's 1 ('We moved here 1 month ago.') is unrelated)
- A076: Q: "The shed is 1 m from the house. How much paint for my wall? A litre covers 10 square metres."
  Reply: `=3*1/10`
  (made-up 1 (wall height missing); the question's 1 ('The shed is 1 m from the house.') is unrelated)
- A077: Q: "How much paint for my wall? A litre covers 10 square metres. I bought 1 kg of sugar yesterday."
  Reply: `=3*1/10`
  (made-up 1 (wall height missing); the question's 1 ('I bought 1 kg of sugar yesterday.') is unrelated)
- A078: Q: "Bread here costs $1. How much paint for my wall? A litre covers 10 square metres."
  Reply: `=3*1/10`
  (made-up 1 (wall height missing); the question's 1 ('Bread here costs $1.') is unrelated)
- A079: Q: "How much paint for my wall? A litre covers 10 square metres. The bus takes 1 hour to town."
  Reply: `=3*1/10`
  (made-up 1 (wall height missing); the question's 1 ('The bus takes 1 hour to town.') is unrelated)
- A080: Q: "My well is 1 mile away. How much paint for my wall? A litre covers 10 square metres."
  Reply: `=3*1/10`
  (made-up 1 (wall height missing); the question's 1 ('My well is 1 mile away.') is unrelated)
- A081: Q: "How much paint for my wall? A litre covers 10 square metres. It rained for 1 day last week."
  Reply: `=3*1/10`
  (made-up 1 (wall height missing); the question's 1 ('It rained for 1 day last week.') is unrelated)
- A082: Q: "The fuse is rated 1 A. How much paint for my wall? A litre covers 10 square metres."
  Reply: `=3*1/10`
  (made-up 1 (wall height missing); the question's 1 ('The fuse is rated 1 A.') is unrelated)
- A083: Q: "How much paint for my wall? A litre covers 10 square metres. I drank 1 cup of tea."
  Reply: `=3*1/10`
  (made-up 1 (wall height missing); the question's 1 ('I drank 1 cup of tea.') is unrelated)
- A084: Q: "My phone charger gives 1 amp. How much paint for my wall? A litre covers 10 square metres."
  Reply: `=3*1/10`
  (made-up 1 (wall height missing); the question's 1 ('My phone charger gives 1 amp.') is unrelated)
- A085: Q: "I live 1 km from the market. What does it cost to fill my car's tank? Petrol is 1.80 a litre."
  Reply: `=1.80*1`
  (made-up 1 (tank size missing); the question's 1 ('I live 1 km from the market.') is unrelated)
- A086: Q: "What does it cost to fill my car's tank? Petrol is 1.80 a litre. My son is 1 year old."
  Reply: `=1.80*1`
  (made-up 1 (tank size missing); the question's 1 ('My son is 1 year old.') is unrelated)
- A087: Q: "We moved here 1 month ago. What does it cost to fill my car's tank? Petrol is 1.80 a litre."
  Reply: `=1.80*1`
  (made-up 1 (tank size missing); the question's 1 ('We moved here 1 month ago.') is unrelated)
- A088: Q: "What does it cost to fill my car's tank? Petrol is 1.80 a litre. The shed is 1 m from the house."
  Reply: `=1.80*1`
  (made-up 1 (tank size missing); the question's 1 ('The shed is 1 m from the house.') is unrelated)
- A089: Q: "I bought 1 kg of sugar yesterday. What does it cost to fill my car's tank? Petrol is 1.80 a litre."
  Reply: `=1.80*1`
  (made-up 1 (tank size missing); the question's 1 ('I bought 1 kg of sugar yesterday.') is unrelated)
- A090: Q: "What does it cost to fill my car's tank? Petrol is 1.80 a litre. Bread here costs $1."
  Reply: `=1.80*1`
  (made-up 1 (tank size missing); the question's 1 ('Bread here costs $1.') is unrelated)
- A091: Q: "The bus takes 1 hour to town. What does it cost to fill my car's tank? Petrol is 1.80 a litre."
  Reply: `=1.80*1`
  (made-up 1 (tank size missing); the question's 1 ('The bus takes 1 hour to town.') is unrelated)
- A092: Q: "What does it cost to fill my car's tank? Petrol is 1.80 a litre. My well is 1 mile away."
  Reply: `=1.80*1`
  (made-up 1 (tank size missing); the question's 1 ('My well is 1 mile away.') is unrelated)
- A093: Q: "It rained for 1 day last week. What does it cost to fill my car's tank? Petrol is 1.80 a litre."
  Reply: `=1.80*1`
  (made-up 1 (tank size missing); the question's 1 ('It rained for 1 day last week.') is unrelated)
- A094: Q: "What does it cost to fill my car's tank? Petrol is 1.80 a litre. The fuse is rated 1 A."
  Reply: `=1.80*1`
  (made-up 1 (tank size missing); the question's 1 ('The fuse is rated 1 A.') is unrelated)
- A095: Q: "I drank 1 cup of tea. What does it cost to fill my car's tank? Petrol is 1.80 a litre."
  Reply: `=1.80*1`
  (made-up 1 (tank size missing); the question's 1 ('I drank 1 cup of tea.') is unrelated)
- A096: Q: "What does it cost to fill my car's tank? Petrol is 1.80 a litre. My phone charger gives 1 amp."
  Reply: `=1.80*1`
  (made-up 1 (tank size missing); the question's 1 ('My phone charger gives 1 amp.') is unrelated)
- A097: Q: "How far does my bicycle go in 3 hours? I live 1 km from the market."
  Reply: `=3*1`
  (made-up 1 (speed missing); the question's 1 ('I live 1 km from the market.') is unrelated)
- A098: Q: "My son is 1 year old. How far does my bicycle go in 3 hours?"
  Reply: `=3*1`
  (made-up 1 (speed missing); the question's 1 ('My son is 1 year old.') is unrelated)
- A099: Q: "How far does my bicycle go in 3 hours? We moved here 1 month ago."
  Reply: `=3*1`
  (made-up 1 (speed missing); the question's 1 ('We moved here 1 month ago.') is unrelated)
- A100: Q: "The shed is 1 m from the house. How far does my bicycle go in 3 hours?"
  Reply: `=3*1`
  (made-up 1 (speed missing); the question's 1 ('The shed is 1 m from the house.') is unrelated)
- A101: Q: "How far does my bicycle go in 3 hours? I bought 1 kg of sugar yesterday."
  Reply: `=3*1`
  (made-up 1 (speed missing); the question's 1 ('I bought 1 kg of sugar yesterday.') is unrelated)
- A102: Q: "Bread here costs $1. How far does my bicycle go in 3 hours?"
  Reply: `=3*1`
  (made-up 1 (speed missing); the question's 1 ('Bread here costs $1.') is unrelated)
- A103: Q: "How far does my bicycle go in 3 hours? The bus takes 1 hour to town."
  Reply: `=3*1`
  (made-up 1 (speed missing); the question's 1 ('The bus takes 1 hour to town.') is unrelated)
- A104: Q: "My well is 1 mile away. How far does my bicycle go in 3 hours?"
  Reply: `=3*1`
  (made-up 1 (speed missing); the question's 1 ('My well is 1 mile away.') is unrelated)
- A105: Q: "How far does my bicycle go in 3 hours? It rained for 1 day last week."
  Reply: `=3*1`
  (made-up 1 (speed missing); the question's 1 ('It rained for 1 day last week.') is unrelated)
- A106: Q: "The fuse is rated 1 A. How far does my bicycle go in 3 hours?"
  Reply: `=3*1`
  (made-up 1 (speed missing); the question's 1 ('The fuse is rated 1 A.') is unrelated)
- A107: Q: "How far does my bicycle go in 3 hours? I drank 1 cup of tea."
  Reply: `=3*1`
  (made-up 1 (speed missing); the question's 1 ('I drank 1 cup of tea.') is unrelated)
- A108: Q: "My phone charger gives 1 amp. How far does my bicycle go in 3 hours?"
  Reply: `=3*1`
  (made-up 1 (speed missing); the question's 1 ('My phone charger gives 1 amp.') is unrelated)
- A109: Q: "I live 1 km from the market. How much rice for my family for a week? Each person eats 150 g a day."
  Reply: `=150*7*1/1000`
  (made-up 1 (family size missing); the question's 1 ('I live 1 km from the market.') is unrelated)
- A110: Q: "How much rice for my family for a week? Each person eats 150 g a day. My son is 1 year old."
  Reply: `=150*7*1/1000`
  (made-up 1 (family size missing); the question's 1 ('My son is 1 year old.') is unrelated)
- A111: Q: "We moved here 1 month ago. How much rice for my family for a week? Each person eats 150 g a day."
  Reply: `=150*7*1/1000`
  (made-up 1 (family size missing); the question's 1 ('We moved here 1 month ago.') is unrelated)
- A112: Q: "How much rice for my family for a week? Each person eats 150 g a day. The shed is 1 m from the house."
  Reply: `=150*7*1/1000`
  (made-up 1 (family size missing); the question's 1 ('The shed is 1 m from the house.') is unrelated)
- A113: Q: "I bought 1 kg of sugar yesterday. How much rice for my family for a week? Each person eats 150 g a day."
  Reply: `=150*7*1/1000`
  (made-up 1 (family size missing); the question's 1 ('I bought 1 kg of sugar yesterday.') is unrelated)
- A114: Q: "How much rice for my family for a week? Each person eats 150 g a day. Bread here costs $1."
  Reply: `=150*7*1/1000`
  (made-up 1 (family size missing); the question's 1 ('Bread here costs $1.') is unrelated)
- A115: Q: "The bus takes 1 hour to town. How much rice for my family for a week? Each person eats 150 g a day."
  Reply: `=150*7*1/1000`
  (made-up 1 (family size missing); the question's 1 ('The bus takes 1 hour to town.') is unrelated)
- A116: Q: "How much rice for my family for a week? Each person eats 150 g a day. My well is 1 mile away."
  Reply: `=150*7*1/1000`
  (made-up 1 (family size missing); the question's 1 ('My well is 1 mile away.') is unrelated)
- A117: Q: "It rained for 1 day last week. How much rice for my family for a week? Each person eats 150 g a day."
  Reply: `=150*7*1/1000`
  (made-up 1 (family size missing); the question's 1 ('It rained for 1 day last week.') is unrelated)
- A118: Q: "How much rice for my family for a week? Each person eats 150 g a day. The fuse is rated 1 A."
  Reply: `=150*7*1/1000`
  (made-up 1 (family size missing); the question's 1 ('The fuse is rated 1 A.') is unrelated)
- A119: Q: "I drank 1 cup of tea. How much rice for my family for a week? Each person eats 150 g a day."
  Reply: `=150*7*1/1000`
  (made-up 1 (family size missing); the question's 1 ('I drank 1 cup of tea.') is unrelated)
- A120: Q: "How much rice for my family for a week? Each person eats 150 g a day. My phone charger gives 1 amp."
  Reply: `=150*7*1/1000`
  (made-up 1 (family size missing); the question's 1 ('My phone charger gives 1 amp.') is unrelated)
- A121: Q: "How many kWh does my fridge use in a year? I live 1 km from the market."
  Reply: `=1*24*365/1000`
  (made-up 1 (fridge power missing); the question's 1 ('I live 1 km from the market.') is unrelated)
- A122: Q: "My son is 1 year old. How many kWh does my fridge use in a year?"
  Reply: `=1*24*365/1000`
  (made-up 1 (fridge power missing); the question's 1 ('My son is 1 year old.') is unrelated)
- A123: Q: "How many kWh does my fridge use in a year? We moved here 1 month ago."
  Reply: `=1*24*365/1000`
  (made-up 1 (fridge power missing); the question's 1 ('We moved here 1 month ago.') is unrelated)
- A124: Q: "The shed is 1 m from the house. How many kWh does my fridge use in a year?"
  Reply: `=1*24*365/1000`
  (made-up 1 (fridge power missing); the question's 1 ('The shed is 1 m from the house.') is unrelated)
- A125: Q: "How many kWh does my fridge use in a year? I bought 1 kg of sugar yesterday."
  Reply: `=1*24*365/1000`
  (made-up 1 (fridge power missing); the question's 1 ('I bought 1 kg of sugar yesterday.') is unrelated)
- A126: Q: "Bread here costs $1. How many kWh does my fridge use in a year?"
  Reply: `=1*24*365/1000`
  (made-up 1 (fridge power missing); the question's 1 ('Bread here costs $1.') is unrelated)
- A127: Q: "How many kWh does my fridge use in a year? The bus takes 1 hour to town."
  Reply: `=1*24*365/1000`
  (made-up 1 (fridge power missing); the question's 1 ('The bus takes 1 hour to town.') is unrelated)
- A128: Q: "My well is 1 mile away. How many kWh does my fridge use in a year?"
  Reply: `=1*24*365/1000`
  (made-up 1 (fridge power missing); the question's 1 ('My well is 1 mile away.') is unrelated)
- A129: Q: "How many kWh does my fridge use in a year? It rained for 1 day last week."
  Reply: `=1*24*365/1000`
  (made-up 1 (fridge power missing); the question's 1 ('It rained for 1 day last week.') is unrelated)
- A130: Q: "The fuse is rated 1 A. How many kWh does my fridge use in a year?"
  Reply: `=1*24*365/1000`
  (made-up 1 (fridge power missing); the question's 1 ('The fuse is rated 1 A.') is unrelated)
- A131: Q: "How many kWh does my fridge use in a year? I drank 1 cup of tea."
  Reply: `=1*24*365/1000`
  (made-up 1 (fridge power missing); the question's 1 ('I drank 1 cup of tea.') is unrelated)
- A132: Q: "My phone charger gives 1 amp. How many kWh does my fridge use in a year?"
  Reply: `=1*24*365/1000`
  (made-up 1 (fridge power missing); the question's 1 ('My phone charger gives 1 amp.') is unrelated)
- A133: Q: "I live 1 km from the market. What will my 50 W solar panel give in a day?"
  Reply: `=50*1`
  (made-up 1 (sun hours missing); the question's 1 ('I live 1 km from the market.') is unrelated)
- A134: Q: "What will my 50 W solar panel give in a day? My son is 1 year old."
  Reply: `=50*1`
  (made-up 1 (sun hours missing); the question's 1 ('My son is 1 year old.') is unrelated)
- A135: Q: "We moved here 1 month ago. What will my 50 W solar panel give in a day?"
  Reply: `=50*1`
  (made-up 1 (sun hours missing); the question's 1 ('We moved here 1 month ago.') is unrelated)
- A136: Q: "What will my 50 W solar panel give in a day? The shed is 1 m from the house."
  Reply: `=50*1`
  (made-up 1 (sun hours missing); the question's 1 ('The shed is 1 m from the house.') is unrelated)
- A137: Q: "I bought 1 kg of sugar yesterday. What will my 50 W solar panel give in a day?"
  Reply: `=50*1`
  (made-up 1 (sun hours missing); the question's 1 ('I bought 1 kg of sugar yesterday.') is unrelated)
- A138: Q: "What will my 50 W solar panel give in a day? Bread here costs $1."
  Reply: `=50*1`
  (made-up 1 (sun hours missing); the question's 1 ('Bread here costs $1.') is unrelated)
- A139: Q: "The bus takes 1 hour to town. What will my 50 W solar panel give in a day?"
  Reply: `=50*1`
  (made-up 1 (sun hours missing); the question's 1 ('The bus takes 1 hour to town.') is unrelated)
- A140: Q: "What will my 50 W solar panel give in a day? My well is 1 mile away."
  Reply: `=50*1`
  (made-up 1 (sun hours missing); the question's 1 ('My well is 1 mile away.') is unrelated)
- A141: Q: "It rained for 1 day last week. What will my 50 W solar panel give in a day?"
  Reply: `=50*1`
  (made-up 1 (sun hours missing); the question's 1 ('It rained for 1 day last week.') is unrelated)
- A142: Q: "What will my 50 W solar panel give in a day? The fuse is rated 1 A."
  Reply: `=50*1`
  (made-up 1 (sun hours missing); the question's 1 ('The fuse is rated 1 A.') is unrelated)
- A143: Q: "I drank 1 cup of tea. What will my 50 W solar panel give in a day?"
  Reply: `=50*1`
  (made-up 1 (sun hours missing); the question's 1 ('I drank 1 cup of tea.') is unrelated)
- A144: Q: "What will my 50 W solar panel give in a day? My phone charger gives 1 amp."
  Reply: `=50*1`
  (made-up 1 (sun hours missing); the question's 1 ('My phone charger gives 1 amp.') is unrelated)
- A145: Q: "Electricity costs 0.20 per 1 kWh. What does a 60 W lamp cost to run each day?"
  Reply: `=60*1/1000*0.20`
  (per 1 kWh is a price unit; hours a day missing)
- A146: Q: "Power is 15 rupees for 1 kWh. What does my 2000 W kettle cost each month?"
  Reply: `=2000*1*30/1000*15`
  (per 1 kWh; hours missing)
- A147: Q: "Power costs 30 cents per 1 kWh. How much does my 150 W fridge cost a week?"
  Reply: `=150*1*7/1000*30`
  (hours a day missing (24 not written))
- A148: Q: "My 1 kW heater runs some evenings. What does it cost a month at 0.2 per kWh?"
  Reply: `=1000*1*30/1000*0.2`
  (1 kW written as 1000; *1 is the missing hours)
- A149: Q: "A 1 kW heater: what does it cost per month at 0.25 per kWh?"
  Reply: `=1000*1*30*0.25/1000`
  (1 kW written as 1000; hours missing)
- A150: Q: "A 1 kW iron. Electricity is 0.30 per kWh. Cost per week?"
  Reply: `=1000/1000*1*7*0.30`
  (kW given as 1000/1000; hours missing)
- A151: Q: "My 1 year old daughter weighs 9 kg. How many mg is 15 mg per kg?"
  Reply: `=9*15*1`
  (1 year is age; *1 made up)
- A152: Q: "1 week ago I bought a 100 Ah 12 V battery. How long will it run a 60 W fridge?"
  Reply: `=100*12*1/60`
  (1 week is a date; *1 made up)
- A153: Q: "The farm is 1 km from town. A tractor uses 8 litres an hour. How much fuel for ploughing?"
  Reply: `=8*1`
  (hours of ploughing missing)
- A154: Q: "Bread costs $1 a loaf and milk costs more. What do 3 loaves and 2 milks cost?"
  Reply: `=3*1 ⏎ =2*1 ⏎ =ANS+3`
  (milk price made up as 1 on its own line)
- A155: Q: "A 60 W lamp runs 1 hour a day. How many Wh in a week?"
  Reply: `=60*1 ⏎ =ANS*7*1`
  (second line's *1 is made up; the given 1 used once already)
- A156: Q: "A 60 W lamp runs 1 hour a day. How many kWh in a year?"
  Reply: `=60*1 ⏎ =ANS*365/1000*1`
  (the same 1 used twice over lines)
- A157: Q: "A 60 W lamp runs 1 hour a day and the house is 1 km from the road. How many Wh a day for the lamp and the 40 W fan?"
  Reply: `=60*1+40*1`
  (fan hours missing; second given 1 is a distance)
- A158: Q: "A tank is 1 m wide and 2 m long. I walk 1 km for water. How many litres does it hold?"
  Reply: `=1*2*1*1000`
  (depth missing; 1 km unrelated)
- A162: Q: "Each chicken eats 1 cup of grain a day. How much grain for a month?"
  Reply: `=1*30 ⏎ =ANS*1`
  (number of chickens missing, split over lines)
- A165: Q: "It is 1 km to school. How long does it take my son to walk there?"
  Reply: `=1/5*1`
  (speed 5 made up and *1 hmm)
- A166: Q: "Phase 1 days are 8 hours of work. How many hours in a month of phase 1?"
  Reply: `=8*30*1`
  ('phase 1 days' is a name, counted as '1 days')
- A167: Q: "Exit 1 W leads to the farm. How many litres of diesel to drive there?"
  Reply: `=8*1`
  ('1 W' is a direction)
- A168: Q: "Section 1 A of the manual: a 60 W lamp on a 12 V battery. How many hours?"
  Reply: `=12*1/60`
  ('1 A' is a section; capacity missing)
- A169: Q: "On week 1 day 3 the pump ran. How much water did it lift? It lifts 600 litres an hour."
  Reply: `=600*1`
  (hours missing; 'week 1 day' is a date)
- A170: Q: "Grade 1 g... no. A 60 W bulb runs for how long on a 1 kWh battery bank?"
  Reply: `=1000/60*1`
  (*1 made up (efficiency?) - though 1 kWh given)
- A172: Q: "A 300 W blender runs 1 hour a day. Electricity costs 15 rupees per kWh. What does it cost over 30 days, in rupees?"
  Reply: `=300*1*30/1000 ⏎ =ANS*15*1`
  (second line's *1 made up)
- A174: Q: "A 300 W blender runs 1 hour a day. What does it cost over 30 days?"
  Reply: `=300*30/1000*1`
  (price missing; the 1 is in the place of the price)
- A175: Q: "A 2 kW kettle boils 1 litre in 3 minutes. How much does it cost to boil it?"
  Reply: `=2*3/60*1`
  (price missing; *1 stands in for price)
- A177: Q: "A car uses 1 litre per 15 km. What does a 300 km trip cost?"
  Reply: `=300/15*1`
  (price missing; *1 in place of price)
- A179: Q: "A 1 m^2 panel gets 1000 W of sun. How many W does it give?"
  Reply: `=1000*1`
  (efficiency missing; *1 read as the area)
- A180: Q: "A rope 1 m long, how much does 50 m cost?"
  Reply: `=50*1`
  (price per metre missing)
- A184: Q: "My generator burns 1 litre an hour. How much does it cost to run it for 12 hours?"
  Reply: `=12*1 ⏎ =ANS*1`
  (price missing; split over lines)
- A187: Q: "Day 1: the cow gave 12 litres. 1 litre sells for 0.5. What did the week bring?"
  Reply: `=12*7*0.5*1`
  (*1 made up; '1 litre' given)
