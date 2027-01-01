  // ---- 1. A NEW KEY: put this section before foreman.probe.js's last "return out;" ----
  // (1.24.72) helps_1272: orders h1 (AI_CARD_READ, AI_CARD_FILLED) and h2 (AI_CARD_BACK) of 2026-12-31
  // (tests/card_filled_1272.js, card_back_1272.js; agent/orders/2026-12-31-helps). Short texts and counts only; the
  // model is a stand-in. None of the questions is the bench's.
  await section('helps_1272', async () => {
    const store = 'A household of 4 drinks 3 litres of water per person per day. How many days will a 90 litre drum last?';
    const R = L.aiCardRead, was = L.store.get('ai.prompt', 'auto');
    if (!R || !R.read(store)) return notBuilt('helps_1272');
    const ask = async (reply) => {
      const sent = [];
      const o = await L.assist.solve(store, { lookup: false, call: async (m) => { sent.push(String(m[m.length - 1].content)); return reply; } });
      return { rounds: o.rounds, back: sent[1] || '' };
    };
    const lastTwo = (t) => t.split('\n').slice(-2).join(' | ');
    const r = { read: {}, prompt: {}, back: null, right: null };
    [store, 'How many minutes does it take to cycle 9 miles at 15 mph?', 'Oranges cost 7 shillings each. How much do 4 dozen oranges cost?',
      'A 45 W fan runs 6 hours a day. Electricity costs 0.35 dollars per kWh. What does it cost over 20 days?', 'How many hours does it take to drive 90 miles at 60 km/h, both ways?'].forEach((q) => {
      const x = R.read(q); r.read[q.slice(0, 24)] = x ? x.line + ' | ' + x.say : null;
    });
    try {
      ['short', 'library', 'full'].forEach((m) => { L.store.set('ai.prompt', m); r.prompt[m] = lastTwo(L.assist.buildPrompt(store, L.assist.match(store))); });
      L.store.set('ai.prompt', 'short');
      const wrong = await ask('=90/4*3\nANSWER: {result} days'), cannot = await ask('= 30 days'), right = await ask('=4*3\n=90/ANS\nANSWER: {result} days');
      r.back = [lastTwo(wrong.back), lastTwo(cannot.back)]; r.right = right.rounds;
    } finally { L.store.set('ai.prompt', was); }
    const two = '=90/(4*3) | ANSWER: {result} days';
    check(r.read[store.slice(0, 24)] === '=90/(4*3) | {result} days' && r.read['How many hours does it t'] === null, 'questions read: ' + JSON.stringify(r.read));
    check(r.prompt.short === two && r.prompt.library === two && r.prompt.full !== two, 'the prompts end: ' + JSON.stringify(r.prompt));
    check(r.back[0] === two && r.back[1] === two, 'a wrong sum goes back with: ' + JSON.stringify(r.back));
    check(r.right === 1, 'a right sum in two steps took ' + r.right + ' rounds');
    return r;
  });

  // ---- 2. ONE LINE CHANGED IN AN OLD KEY, before `foreman start`: section 'answer_shown' ----
  // It reads the ANSWER line under a card in the short prompt; with h1 those four questions no longer show the card.
  // It goes on holding AI_ANSWER_SHOWN by the prompt without AI_CARD_FILLED. On today's page this changes nothing.
  //   after:   const was = L.store.get('ai.prompt', 'auto');
  //   add:     const assist = L.aiPrompt.assist; if (L.aiCardFilled) L.aiPrompt.assist = L.aiCardFilled.plain;
  //   and:     } finally { L.store.set('ai.prompt', was); }
  //   becomes: } finally { L.store.set('ai.prompt', was); L.aiPrompt.assist = assist; }

  // ---- 3. A line for the list of keys at the top ----
  // helps_1272 (1.24.72: a question a closed grammar reads whole: its sum written out in the short prompts, and sent back once when the reply's sum is another).
