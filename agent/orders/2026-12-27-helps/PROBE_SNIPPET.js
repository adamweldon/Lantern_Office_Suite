  // (1.24.69) answer_shown (order a1, AI_ANSWER_SHOWN; tests/answer_shown.js): the ANSWER lines a recipe card shows under
  // its = line in the short prompt, for four fixed questions, and in the full prompt for the first. Short strings only.
  // null while the module is not there. To go in foreman.probe.js before its last "return out;".
  await section('answer_shown', async () => {
    if (!L.aiAnswerShown) return null;
    const was = L.store.get('ai.prompt', 'auto');
    const lines = (q) => { const p = L.assist.buildPrompt(q, L.assist.match(q)), at = p.indexOf('\nRECIPE'); return at < 0 ? '' : p.slice(at).split('\n\nQUESTION: ')[0].split('\n').map((l) => l.trim()).filter((l) => /^ANSWER:/.test(l)).join('|'); };
    const ohm = 'What voltage is across a 330 ohm resistor carrying 0.03 amps?';
    const r = {};
    try {
      L.store.set('ai.prompt', 'short');
      r.volts = lines(ohm);
      r.kmh = lines('How many hours does it take to drive 90 miles at 60 km/h?');
      r.asked_km_s = lines('What is the escape velocity from Mars, in km/s?');
      r.none = lines('A 12 V pump draws 6 A for 2 hours a day. How many amp-hours does it use in a week?');
      L.store.set('ai.prompt', 'full');
      r.full = lines(ohm);
    } finally { L.store.set('ai.prompt', was); }
    held(r.volts === 'ANSWER: {result} volts', "Ohm's law shows: " + r.volts);
    held(r.kmh === 'ANSWER: {result} hours|ANSWER: {result}', 'a trip in hours shows: ' + r.kmh);
    held(r.asked_km_s === '' && r.none === '' && r.full === '', 'a line where none belongs: ' + [r.asked_km_s, r.none, r.full].join(' / '));
    return r;
  });
