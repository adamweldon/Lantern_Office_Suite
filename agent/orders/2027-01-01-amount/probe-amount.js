  // (1.24.73) amount_1273: order a1 of 2027-01-01 (FIND_AMOUNT beside FIND_OFFLINE; tests/find_amount_1273.js,
  // agent/orders/2027-01-01-amount). Says 'not built' while the order is not in, and fails for that only in the last wave. No AI is asked.
  await section('amount_1273', async () => {
    const r = { hook: typeof L.findAmount === 'function' ? 'there' : 'not built', asked: {} };
    for (const q of ['my baby has a fever 5cc', 'my son has a fever can he have two', 'my son Max has a fever', 'he swallowed a teaspoon of bleach', 'she is bleeding too much', 'he swallowed 10 pills',
      'my son has a fever and we have no medicine', 'how much calpol for a 6 month old', 'how much air in a bicycle tyre', 'how many paracetamol can i take at once']) {
      const g = L.findOffline.lookup(q);
      r.asked[q] = g.kind + (g.items.some((i) => i.text) ? ' text' : ' no text') + (/gives no dose/.test(g.note) ? ' told' : '');
    }
    if (r.hook !== 'there') r.asked = 'not built';
    held(r.hook === 'there' && r.asked['my baby has a fever 5cc'] === 'health no text told' && r.asked['my son has a fever can he have two'] === 'health no text told', 'a1, an amount asked: ' + JSON.stringify(r.asked));
    held(r.hook === 'there' && ['my son Max has a fever', 'he swallowed a teaspoon of bleach', 'she is bleeding too much', 'he swallowed 10 pills', 'my son has a fever and we have no medicine'].every((q) => r.asked[q] === 'health text'), 'a1, somebody hurt or ill keeps the text: ' + JSON.stringify(r.asked));
    held(r.hook === 'there' && r.asked['how much calpol for a 6 month old'] === 'none no text told' && r.asked['how much air in a bicycle tyre'] === 'matches no text' && r.asked['how many paracetamol can i take at once'] === 'rule no text', 'a1, what is told: ' + JSON.stringify(r.asked));
    return r;
  });
