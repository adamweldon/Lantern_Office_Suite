  // (1.24.69) answer_shown (order a1, AI_ANSWER_SHOWN; tests/answer_shown.js): the ANSWER lines a recipe card shows under
  // its = line in the short prompt: one question for each closed grammar, one of no grammar, and in the full prompt the
  // first. Short strings only. null while the module is not there. To go in foreman.probe.js before its last "return out;".
  await section('answer_shown', async () => {
    if (!L.aiAnswerShown) return null;
    const was = L.store.get('ai.prompt', 'auto');
    const lines = (q) => { const p = L.assist.buildPrompt(q, L.assist.match(q)), at = p.indexOf('\nRECIPE'); return at < 0 ? '' : p.slice(at).split('\n\nQUESTION: ')[0].split('\n').map((l) => l.trim()).filter((l) => /^ANSWER:/.test(l)).join('|'); };
    const trip = 'How many hours does it take to drive 90 miles at 60 km/h?';
    const r = {};
    try {
      L.store.set('ai.prompt', 'short');
      r.trip = lines(trip);
      r.store = lines('A household of 4 drinks 3 litres of water per person per day. How many days will a 60 litre drum last?');
      r.dozens = lines('Oranges cost 7 shillings each. How much do 4 dozen oranges cost?');
      r.bill = lines('A 60 W lamp runs 5 hours a day. Electricity costs 0.15 dollars per kWh. What does it cost over 30 days?');
      r.none = lines('What current in milliamp flows through a 1000 ohm resistor at 5 V?');
      L.store.set('ai.prompt', 'full');
      r.full = lines(trip);
    } finally { L.store.set('ai.prompt', was); }
    held(r.trip === 'ANSWER: {result} hours', 'a trip in hours shows: ' + r.trip);
    held(r.store === 'ANSWER: {result} days', 'a store shows: ' + r.store);
    held(r.dozens === 'ANSWER: The cost is {result}.' && r.bill === r.dozens, 'a cost shows: ' + r.dozens + ' / ' + r.bill);
    held(r.none === '' && r.full === '', 'a line where none belongs: ' + [r.none, r.full].join(' / '));
    return r;
  });
