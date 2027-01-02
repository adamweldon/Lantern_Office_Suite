  // ---- 1. A NEW KEY: put this section before foreman.probe.js's last "return out;" ----
  // (1.24.73) helps_1273: order h1 of 2027-01-01 (AI_CARD_FILLED; tests/card_said_1273.js; agent/orders/2027-01-01-helps).
  // The ANSWER line a small model copies holds Lantern's own number. The model is a stand-in; no question is the bench's.
  await section('helps_1273', async () => {
    const qs = ['A household of 4 drinks 3 litres of water per person per day. How many days will a 90 litre drum last?',
      'How many minutes does it take to cycle 9 miles at 15 mph?', 'Oranges cost 7 shillings each. How much do 4 dozen oranges cost?',
      'A 45 W fan runs 6 hours a day. Electricity costs 0.35 dollars per kWh. What does it cost over 20 days?'];
    const was = L.store.get('ai.prompt', 'auto');
    const lastTwo = (t) => t.split('\n').slice(-2).join(' | ');
    const r = { short: [], library: '', tiny: '', copied: null };
    try {
      L.store.set('ai.prompt', 'short');
      const prompt = (q) => L.assist.buildPrompt(q, L.assist.match(q));
      if (!/\nANSWER: 7\.5 days$/.test(prompt(qs[0]))) return notBuilt('helps_1273');
      r.short = qs.map((q) => lastTwo(prompt(q)));
      r.tiny = lastTwo(prompt('How many hours does it take to fly 0.0001 km at 900 km/h?'));
      const o = await L.assist.solve(qs[0], { lookup: false, call: async (m) => lastTwo(String(m[0].content)).replace(' | ', '\n') });
      r.copied = { rounds: o.rounds, flags: (o.flags || []).length, value: o.run && o.run.value };
      L.store.set('ai.prompt', 'library');
      r.library = lastTwo(prompt(qs[0]));
    } finally { L.store.set('ai.prompt', was); }
    const want = ['=90/(4*3) | ANSWER: 7.5 days', '=9/15*60 | ANSWER: 36 minutes', '=7*4*12 | ANSWER: The cost is 336.', '=45*6*20/1000*0.35 | ANSWER: The cost is 1.89.'];
    check(JSON.stringify(r.short) === JSON.stringify(want), 'the short prompts end: ' + JSON.stringify(r.short));
    check(r.library === want[0], 'the library prompt ends: ' + r.library);
    check(/ANSWER: \{result\} hours$/.test(r.tiny), 'a number with an exponent: ' + r.tiny);
    check(r.copied.rounds === 1 && r.copied.flags === 0 && r.copied.value === 7.5, 'the lines copied: ' + JSON.stringify(r.copied));
    return r;
  });

  // ---- 2. AN OLD KEY MOVES, WHEN h1 LANDS: section 'helps_1272' ----
  // Its two prompt facts change from "ANSWER: {result} days" to "ANSWER: 7.5 days", and its check must follow. To hold
  // both before and after the order, put before `foreman start`:
  //   after:   const two = '=90/(4*3) | ANSWER: {result} days';
  //   add:     const said = '=90/(4*3) | ANSWER: 7.5 days', ends = (t) => t === two || t === said;
  //   and:     check(r.prompt.short === two && r.prompt.library === two && r.prompt.full !== two,
  //   becomes: check(ends(r.prompt.short) && ends(r.prompt.library) && !ends(r.prompt.full),

  // ---- 3. A line for the list of keys at the top ----
  // helps_1273 (1.24.73: the ANSWER line a small model is given to copy holds Lantern's own number).
