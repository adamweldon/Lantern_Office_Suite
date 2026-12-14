# s2: the library's requests -- fewer and side by side (sub-lead findings, 2026-12-13)

Planning only. No module, test or tool was changed. Scratch scripts (not in the repo):
`/tmp/claude-0/-home-claude/391d6dbc-e7e0-5495-b6dd-2ac05025342e/scratchpad/s2/` -- `trace.js` (jsdom + stand-in Kiwix,
logs every request with start/end), `sim.py` / `sim2.py` (schedules), `trace.json` (today's request sequence AND
today's passages for 40 bench questions: a ready seed for the kept record), `qs.json` (the 40 questions with the
LOOKUP words the 9B actually wrote on 2026-12-10 / 12-11).

## 0. The headline, honestly

* The library's cost is **almost all disk, and only on a cold library.** Kiwix answers a repeat of a request
  in a few ms. Same set, same day, a few hours apart (`train/runs`, fact rows, totals over 20 questions):

  | run | set | model | fact s | model s | lookup s (share) | suggest ms each | search ms each | page ms each |
  |---|---|---|---|---|---|---|---|---|
  | 12-10 13:26 | A | 9B | 189 | 150 | 39.2 (21%) | 129 | 157 | 2.3 |
  | 12-11 13:07 | A | 9B | 198 | 149 | 49.3 (25%) | 166 | 194 | 2.1 |
  | 12-11 14:52 | B | 9B | 157 | 140 | 17.2 (11%) | 34 | 130 | 1.9 |
  | 12-12 16:42 | A | 35B | 141 | 104 | 37.4 (27%) | 107 | 138 | 1.8 |
  | 12-12 17:23 | B | 35B | 135 | 119 | 15.4 (11%) | 25 | 104 | 3.7 |
  | 12-12 18:46 | A | 9B | 185 | 181 | 3.8 (2%) | 4 | 29 | 2.6 |
  | 12-12 19:28 | B | 9B | 200 | 196 | 4.3 (2%) | 5 | 31 | 2.6 |
  | 12-12 20:04 | A | 4B | 104 | 101 | 2.7 (3%) | 6 | 9 | 1.7 |
  | 12-12 21:21 | B | 4B | 108 | 106 | 1.9 (2%) | 2 | 10 | 1.7 |

  (`summary.libraryTime` medians of the 12-10 run: ms 8282, model 5018, lookupMs 1606 = suggest 1041 + search 616 +
  page 23 + parse 12 + cut 3. Means of the same run: 9.5 s a question, 7.5 model, 1.96 lookup.)
* So: a question nobody has asked since the computer started spends **about 1.9-2.5 s of 8-10 s (21-27%) in the
  library**, ~2/3 of it in title suggestions and ~1/3 in full-text searches; fetching + parsing + cutting the
  articles is ~0.04 s. A warm library spends 0.1-0.2 s (2-3%). For a person asking new things the cold figure is the
  one that matters; for a repeated bench run the warm one is what the bench will show (compare cold to cold).
* Whether requests side by side are faster on the stick **cannot be known from here**: it depends on whether
  Adam's USB stick and kiwix-serve overlap random reads (USB 3 with UAS usually does; a USB 2 / BOT stick serialises).
  Best case (reads overlap fully, 4 at once): the cold lookup goes from ~1.8 s to ~0.5-0.65 s, **saving ~1.2-1.4 s
  of a ~8-9 s cold library question (~13-17%)**. Worst case (stick serialises): ~0, and if extra speculative requests
  are sent, *worse* (+25%, see 3). The model's two waits (5.0 s median) are untouched by any of this.

## 1. The exact sequence today (LIBRARY_ENGINE, `src/lantern.inner.html` L30994-31811)

Once at page open, not per question: `LIB.detect()` (L31112) -> `GET catalog/v2/entries?count=200` (5 s timeout).
LIBRARY_STARTER may call it again every 5 s while the library is not ready. Nothing else probes per question.

A question: Chat/Assist -> `Lantern.assistLookup(question, words, {detail})` (or `chatReadFirst`) -> `LIB.lookup`
(the clock wrapper, L31785) -> `LIBRARY_ENGINE_lookup` (L31689). Everything below is **strictly one request at a
time** (`await` in a loop; measured max in flight = 1):

1. `await LIB.search(q, 10, detail, about)` (L31258). q = the model's LOOKUP words, else the question.
   For each book, `LIB.order(about).slice(0,3)` then `bookFor` (mini for facts, nopic for detail):
   a. phrases = every 3-word then 2-word window of `keywords(q)` (<=6 words), then each word of 3+ letters not in
      GENERIC and not digits, and its singular if it ends in -s. **Serially** `titleMatch(book, phrase)` (L31225)
      -> `GET suggest?content=<book>&term=<phrase>&count=5` (6 s timeout), **until 3 exact-title hits** have been
      added. Only entries with `kind=path` and value equal to the phrase (case-folded) are kept.
   b. sets = [all words] + up to 4 "all words minus one". **Serially** `fullText(book, set, 8)` (L31220) ->
      `GET search?books.name=<book>&pattern=<words>&format=xml&pageLength=8` (10 s), **while out.length < n+8**.
   c. only if nothing at all: one word at a time, longest first, pageLength n+2, until something.
   Results go through `add()` (dedupe by book/path, first one wins, skips "(disambiguation)", `pos` = order added).
2. If q !== question: `await LIB.search(question, 4, ...)` -- the whole of step 1 again for the question's own
   words; its hits are appended (if unseen, while cands < 14, `pos` = cands.length, `fromQuestion`).
   25 of the 40 bench questions take this second search (the model wrote other LOOKUP words).
3. **Serially** `await LIB.read(cands[i])` (L31355) -> `GET raw/<book>/content/<path>` (10 s), then
   `LIBRARY_ENGINE_parse` and `LIB.passage`, until 10 have text; a read with no text, a redirect already read
   (`had[title|first para]`) or a failed request is skipped and the next candidate is read.
4. Ranking (no requests): relevance*10 + exact-title bonus + title words*4 - pos*0.3; stable sort; top 3 =
   `sources`, up to 2 more = `more` (only for a question that names something).

Which results are used: a suggest is used only if it brings an exact title (it then also gets the +15/+6 bonus); a
search's hits are all candidates; every article read is used **to rank** (so none can be skipped), but only 3-5
reach the model.

### Counts, measured (stand-in Kiwix, 60 ms a request, the 40 set A + set B questions with the LOOKUP words the 9B wrote)

The stand-in answers from a fixed table built from the 163 titles the real runs returned (any single word of 3+
letters is a title, as on Wikipedia; a search returns 8 hits). Its counts track the real ones:
**stand-in 393 suggests / 134 searches / 400 pages; the real cold runs 379 / 164 / 423** over the same 40.

| | per question (mean) | range | total (40) |
|---|---|---|---|
| suggests | 9.8 | 3-18 | 393 |
| full-text searches | 3.4 | 2-4 | 134 |
| article fetches | 10 | 10 | 400 |
| all requests | 23.2 | 16-32 | 927 |
| exact repeat of a URL earlier in the same question | 1.4 | 0-4 | 56 (6%) |
| exact repeat of a URL from an earlier question | 1.4 | 0-6 | 54 (6%) |
| suggests that brought no exact title (answer unused) | 5.3 | 1-12 | 213 (54% of suggests) |
| articles read only to rank (not in sources/more) | 6.6 | 5-7 | 265 |
| wall time of the lookup at 60 ms a request | 1447 ms | 999-1982 | 57.9 s |

With a medicine shelf attached (2 books), a medicine-ish question doubles its suggests (14-24 a question).
The per-question table is `table.md` in the scratch folder (also below, section 7).
"Search that brought no new candidate" is 0 on the stand-in (its hits are all distinct): not measurable here.

## 2. Measured seconds (see the table in 0)

Cold (first run of a set that day): lookup 1.87-2.47 s a question (mean), of which suggests 1.2-1.6 s,
searches 0.6-0.8 s, pages+parse+cut ~0.04 s; model 5.0-7.5 s. Warm: lookup 0.09-0.22 s.
The 12-11 14:52 set B "cold" run was half-warm (set A an hour earlier shares words and index pages).

## 3. What can be saved with no change to what is found

All three below are in LIBRARY_ENGINE (59,285 characters now). **Its size allowance in `tests/library_timing.js`
(part Z) is 57,571 + 2,500 = 60,071: 786 characters left.** So the work belongs in a new small module, reached
from one hook line in the engine's `get()`.

(a) Independent requests sent together. Inside one lookup, *every* suggest and full-text URL of both searches can
be predicted from `LIB.keywords`, `LIB.order`, `LIB.families` (public) and the phrase/set rules above; none
depends on another's answer. Only *whether it is asked* depends on earlier answers (exact >= 3; out.length < n+8;
the fallback; reads until 10). The 10 article URLs are known once both searches are done.
Schedule estimates (search phase together, then reads; equal outcome because the engine still processes in its
own order -- see the design in 5):

| | flat 60 ms (stand-in) | per-kind cold delays (suggest 130, search 160, page 2 ms) |
|---|---|---|
| today, serial | 1447 ms/q (measured) | 1833 ms/q |
| dedupe only, serial | 1363 | 1651 |
| 4 at once, only what today asks | 436 | 480 |
| 4 at once, every predictable URL | 502 | 638 |
| 6 at once, only what today asks | 317 | 342 |
| 6 at once, every predictable URL | 365 | 452 |
| 1 at once (serialising stick), every predictable URL | -- | **2291 (worse than today)** |

"Every predictable URL" is 636 search-phase requests against 471 needed (+35%). So: **speculate in a window**
(at most K ahead of the engine's current position in each list), never "fire all".

(b) Repeats remembered. Within one lookup: 56 of 927 (6%), mostly the second search asking the same suggest
(e.g. "malaria") and, when the model's words equal the question's words, the *whole* first search again (the
`library_timing` fixture shows 6 of its 15 requests are such repeats). Across questions: another 6% (common words:
capital, cause, vitamin). On the real server a repeat is already warm (2-5 ms), so the saving is ~0.0-0.1 s a
question, not 6%. Key = the whole URL (it holds the endpoint and the dated book id), so another server or another
book is another key; still clear the memo on `LIB.onChange` (detect) and keep it per lookup (or a small LRU of
suggest/search only). Never remember a failure.

(c) Answers that cannot change the outcome: none can be dropped without changing it. Every read ranks; every
suggest before the exact>=3 stop can add a candidate; a repeated request's answer still feeds the second search's
own `out.length` stop and `pos`. The only "free" saving is (b): serve the repeat from memory.

## 4. Risks

* **The clock.** `tick/tock` time each engine call from its start to its settle. With a memo/prefetch *under*
  `get()`, the engine still awaits serially, so `suggestMs+searchMs+pageMs+parseMs+cutMs <= lookupMs` stays true and
  `summary.libraryTime` keeps meaning "time the lookup waited on each kind" (it falls, which is the point).
  `suggests/searches/pages` then count engine calls, not network requests. A version that rewrote the loops with
  Promise.all and kept per-request tock would sum overlapping intervals (suggestMs could exceed lookupMs) and break
  `library_timing.js` "not counted twice". `rest = ms - model - lookupMs` uses lookupMs (wall), unaffected.
* **Tests that will fail by design** (the lead must rewrite them, not the worker): `tests/library_timing.js` part S
  "what the library was asked is what 1.24.51 asked it, in the same order (15 requests)" and part L "suggests went up
  by the number of suggest requests made" (the stand-in log counts network requests). Replace with: the engine's
  asked URLs in order are unchanged (log them at the hook), the network's are a de-duplicated superset within the
  window rule, and the rows/messages identical (that part stays).
* **How many at once.** kiwix-serve is started with no `--threads` (kit/start-lantern.bat L220/L322, .sh L150/300),
  so it runs its default worker count (kiwix-tools documents 4; not checked here). Chrome allows 6 connections to
  one host over HTTP/1.1 and queues the rest **after** `get()` has started its AbortController timer, so a 7th
  request could time out while still queued in the browser: a timed-out suggest returns [] and **changes the
  answer**. So the cap lives in Lantern, **4**, and each request's timeout starts when it is actually sent.
  On a serialising stick 4 cold suggests at once may each take up to ~4x longer (the slowest measured question,
  brazil-language on 12-10, averaged ~0.6 s a suggest, so ~2.4 s): still under the 6 s suggest timeout, but keep
  the timeout as it is, counted from send.
* **Order decides the outcome** in: titleMatch's exact>=3 stop and the hits it adds; `add()` first-wins (an exact
  title hit keeps `exact` over the same article from a search) and `pos` (rank -0.3/pos); the full-text stop
  `out.length < n+8` between sets; the fallback (first word that finds anything); book order across shelves;
  the second search appended after the first, unseen only, while < 14; reads until 10 with skips, `had[]`
  first-wins and the *stable* sort. A version that processed answers as they arrive would change all of these.
  The safe design below never changes the engine's processing order at all.
* Speculative requests that fail must be caught (the tests count unhandled rejections) and a failure must reach
  the engine exactly as it would have (same URL fails -> same skip).
* LIBRARY_ENGINE already uses `async/await` (L31258, L31689, L31785): do not add more; the new module is ES5 +
  Promises.
* The bench's benefit will be invisible on a warm library. Compare a cold run of the new version with a cold run of
  the old (first run of a set after a restart of the computer, or two sets nobody ran that day), same model.

## 5. Orders

### Order L1 -- "the library asks ahead" (recommended; one worker)

Goal: for every lookup, the passages, `more`, `prompt`, `morePrompt`, `query`, `book` and `detail` are byte-identical
to today's; no URL is sent twice within one lookup; at most 4 library requests are in flight; on a stand-in that
answers every request 60 ms late from a fixed table, the 40 questions take <= 45% of today's time.

Owns: a **new module LIBRARY_PREFETCH** (ES5, after LIBRARY_ENGINE, droppable; target <= 4,500 characters /
<2,500 tokens) and **one hook in LIBRARY_ENGINE's `get()`** (<= 300 characters, inside the 786 left):
`get(url, ms)` asks `L.libraryFetch(url, ms, raw)` when it is a function (raw = today's get), else as today.

LIBRARY_PREFETCH:
* wraps `LIB.lookup` (feature-detected): at the start it predicts, from (question, query, opts) with the public
  `LIB.keywords`, `LIB.order(about).slice(0,3)`, `LIB.families` and a copy of the phrase/set rules and GENERIC
  list, the ordered URL lists the two searches may ask (suggest list and full-text list per book);
* wraps `LIB.search` to learn its result and then predicts the article URLs in the engine's order
  (`raw/<book>/content/<path>` for cands[0..]);
* `L.libraryFetch(url, ms, raw)`: a per-lookup memo of promises by URL (a repeat gets the same promise; a failure
  is not kept beyond the lookup); a pool of 4; a window: when the engine asks the URL at position p of a list,
  the module may have started p+1..p+3 of that list (and of the lists not yet reached), never more; each
  request's timeout starts when it is sent; every speculative promise has a catch.
* What stays identical: the engine's code paths, the order it asks and processes, its timeouts' meaning, the clock
  keys, everything the model is sent. Dropping the module gives exactly today's behaviour.
* A wrong prediction (the copied rules drift from the engine's) only wastes a request; it can never change a
  result (the engine asks its own URL, the memo misses, it is fetched).

Acceptance check (lead writes it before the worker starts; fails on today's page on the in-flight, repeat and time
lines, passes on the identity lines):

```js
// install: the boot() of tests/library_timing.js, with the stand-in Kiwix of scratch s2/trace.js (catalog of
// wikipedia_en_all_mini_2026-09 + _nopic_2026-06; suggest -> exact title for any known title or any single word of
// 3+ letters, plus a "(disambiguation)" entry and a kind:"pattern" entry; search -> known titles holding every word
// (5-letter stems), padded to pageLength with "<Words> (topic k)"; raw -> a two-paragraph article of its title).
// every answer: setTimeout(DELAY=60); log {url, start, end}; track inflight / maxInFlight.
// a failure table: every URL whose djb2 hash % 11 === 0 answers 500 (same for both trees).
var LIB = w.Lantern.library;
await until(function () { return LIB.ready(); });
var res = await LIB.lookup(Q.q, Q.query || Q.q, {});            // the bench's call (Assist passes the LOOKUP words)
var rec = { query: res.query, book: res.book, detail: res.detail,
  sources: res.sources.map(function (s) { return [s.n, s.title, s.book, s.path, s.text]; }),
  more: res.more.map(function (s) { return [s.n, s.title, s.path, s.text]; }), prompt: res.prompt, morePrompt: res.morePrompt };
```

Checks over the 40 questions of `qs.json` (+ 5 of them with `{detail:true}` and 5 with a mdwiki book in the catalog):
1. `J(rec)` equal to the kept record from today's tree, for every question, with and without the failure table;
2. no URL logged twice within one lookup (today: 56 repeats in 40);
3. maxInFlight <= 4 (today 1) and >= 2 for at least 30 of the 40 (it really overlaps);
4. network requests <= today's count over the 40 (927; 1.10x allowed if the window speculation needs it: 1,020);
5. the 40 lookups at 60 ms take < 26,000 ms (today 57,874 ms measured; schedule estimate 17-20 s) and, with
   per-kind delays suggest 130 / search 160 / page 2 ms, < 900 ms a question (today ~1,833);
6. `clock()`: suggestMs+searchMs+pageMs+parseMs+cutMs <= lookupMs + 5 per lookup; lookups +1 per lookup;
7. the URLs the *engine* asks (logged in the hook, in order) are today's sequence exactly;
8. no unhandled rejection; module dropped (markers removed) -> checks 1 and 7 still pass and 2-5 are as today;
9. LIBRARY_ENGINE grows by <= 300 characters; LIBRARY_PREFETCH <= 4,500 characters, ES5 (no `=>`, let/const,
   template literals, async/await).
Rewrite `tests/library_timing.js` S "same order" and L "suggests = requests made" as in 4.

Then on the stick: a cold run of set A with and without the module (or alternating questions), same model, read
`summary.libraryTime.lookupMs`. If the cold lookup does not fall by at least 30%, the stick serialises: keep the
dedupe, set the pool to 1-2, and say so.

### Order L2 (optional, small, only if L1 is not taken) -- "ask once"

Only the per-lookup memo of L1 (no prediction, no pool): the same hook, a module of ~1,200 characters. Saves the 6%
repeats (56 of 927 requests); on the real server ~0-0.1 s a question because repeats are already warm. Identity
checks 1, 6, 7, 8 and "no URL twice"; no time target. Not worth a version on its own.

**Do not:** rewrite LIB.search/LIB.lookup with Promise.all inside LIBRARY_ENGINE (no room: 786 characters; and every
order-sensitive rule in 4 would have to be rebuilt by hand); fire every predictable URL at once (+35% requests,
worse on a serialising stick); send more than 6 at once from the page (browser queue eats the timeout); cache across
questions without keying on the full URL; read a warm bench run's library time as this order's effect.

## 6. What a built-in ZIM reader would still add

It would not make the stick faster: the cold cost is the ZIM's index and clusters being read from the USB stick,
which any reader must read too (a reader could keep the title index in memory once read, which is about what the
warm server already gives). What it would add is the library working where the page cannot reach port 8081 (the
desktop app's browser pane, found 2026-11-05) and with no kiwix-serve to start (LIBRARY_STARTER), at the price of a
ZIM parser plus zstd/xz decompression in the page and, for full-text search, libzim's Xapian index compiled to
WebAssembly (as Kiwix JS does) -- a large new piece for little speed.

## 7. Per-question counts (stand-in at 60 ms; real = the cold runs 12-10 13:26 set A, 12-11 14:52 set B)

| question | 2nd search | stand-in sug/sea/pg | real sug/sea/pg (cold run) | repeat in q | repeat from earlier q | suggest w/o exact title | pages not in sources/more | wall @60 ms |
|---|---|---|---|---|---|---|---|---|
| kenya-capital | no | 3/3/10 | 3/2/10 | 0 | 0 | 1 | 6 | 1037 |
| malaria-cause | yes | 7/4/10 | 7/5/10 | 1 | 0 | 4 | 7 | 1319 |
| everest-height | no | 5/2/10 | 5/2/10 | 0 | 0 | 2 | 7 | 1068 |
| polio-vaccine | no | 9/2/10 | 9/4/12 | 0 | 0 | 6 | 7 | 1314 |
| chernobyl-year | no | 7/2/10 | 7/3/10 | 0 | 0 | 4 | 5 | 1193 |
| tb-cause | yes | 9/4/10 | 9/5/10 | 2 | 0 | 4 | 7 | 1436 |
| things-fall-apart | yes | 14/4/10 | 14/6/10 | 3 | 0 | 8 | 7 | 1733 |
| ohm-name | yes | 15/4/10 | 15/6/12 | 1 | 0 | 10 | 7 | 1792 |
| natural-gas | yes | 14/4/10 | 14/4/10 | 4 | 0 | 8 | 7 | 1737 |
| nigeria-currency | no | 3/3/10 | 3/3/10 | 0 | 0 | 1 | 6 | 999 |
| mandela-president | no | 11/2/10 | 11/5/12 | 0 | 0 | 8 | 7 | 1431 |
| brazil-language | yes | 10/4/10 | 9/4/10 | 3 | 0 | 4 | 6 | 1490 |
| insulin-organ | yes | 12/4/10 | 13/4/11 | 1 | 0 | 6 | 7 | 1615 |
| silver-conductor | yes | 14/4/10 | 13/5/10 | 3 | 0 | 8 | 7 | 1741 |
| gold-symbol | no | 5/2/10 | 5/2/10 | 0 | 0 | 2 | 7 | 1079 |
| moon-landing | yes | 16/4/10 | 15/4/10 | 1 | 0 | 11 | 6 | 1863 |
| scurvy-vitamin | yes | 13/4/10 | 13/6/10 | 2 | 0 | 7 | 7 | 1676 |
| sahara-continent | yes | 12/4/10 | 10/5/11 | 4 | 0 | 6 | 7 | 1611 |
| seasons-cause | yes | 12/4/10 | 12/4/11 | 3 | 0 | 6 | 6 | 1617 |
| cholera-spread | yes | 9/4/10 | 8/5/11 | 1 | 0 | 4 | 7 | 1439 |
| ghana-capital-b | no | 3/3/10 | 3/2/10 | 0 | 3 | 1 | 6 | 1007 |
| measles-cause-b | yes | 9/4/10 | 9/4/11 | 2 | 0 | 4 | 7 | 1439 |
| kilimanjaro-height-b | yes | 12/4/10 | 12/5/11 | 2 | 4 | 6 | 6 | 1614 |
| smallpox-vaccine-b | no | 7/2/10 | 7/4/11 | 0 | 3 | 4 | 7 | 1184 |
| titanic-year-b | no | 5/2/10 | 5/3/10 | 0 | 0 | 3 | 6 | 1067 |
| typhoid-cause-b | yes | 12/4/10 | 12/6/12 | 3 | 1 | 6 | 7 | 1621 |
| pride-prejudice-b | no | 8/2/10 | 8/2/10 | 0 | 2 | 5 | 7 | 1248 |
| volt-name-b | yes | 14/4/10 | 14/7/11 | 0 | 0 | 9 | 7 | 1742 |
| air-nitrogen-b | yes | 18/4/10 | 14/6/12 | 4 | 3 | 12 | 6 | 1982 |
| ghana-currency-b | no | 3/3/10 | 3/2/10 | 0 | 6 | 1 | 6 | 1011 |
| india-independence-b | no | 8/2/10 | 7/3/10 | 0 | 0 | 5 | 6 | 1258 |
| angola-language-b | yes | 10/4/10 | 9/4/10 | 3 | 5 | 4 | 6 | 1512 |
| bile-organ-b | yes | 12/4/10 | 12/3/10 | 1 | 5 | 6 | 7 | 1623 |
| liquid-metal-b | yes | 15/4/10 | 13/4/10 | 3 | 1 | 9 | 7 | 1806 |
| iron-symbol-b | no | 5/2/10 | 5/3/10 | 0 | 6 | 2 | 7 | 1081 |
| berlin-wall-b | no | 7/2/10 | 6/3/11 | 0 | 0 | 4 | 6 | 1194 |
| rickets-vitamin-b | yes | 14/4/10 | 15/5/10 | 2 | 6 | 8 | 7 | 1740 |
| atacama-continent-b | yes | 10/4/10 | 10/4/12 | 2 | 5 | 4 | 7 | 1501 |
| tides-cause-b | yes | 9/4/10 | 8/5/11 | 2 | 2 | 4 | 7 | 1429 |
| dengue-spread-b | yes | 12/4/10 | 12/5/11 | 3 | 2 | 6 | 7 | 1625 |
