  // (1.24.72) discovery_1272: orders d1 to d4 of 2026-12-31 (tests/search_list_1272.js, search_find_1272.js, dialog_keys_1272.js,
  // learn_about_1272.js; agent/orders/2026-12-31-discovery). The Search tile, a lesson by the keyboard, Learn Math, About.
  // Each part says 'not built' while its order is not in, and fails for that only in an integration run's last wave. No AI is asked.
  await section('discovery_1272', async () => {
    const was = location.hash, level = localStorage.getItem('lantern.mathlevel'), done = localStorage.getItem('lantern.mathdone');
    const r = { list: 'not built', asked: 'not built', dialog: 'not built', math: 'not built', about: 'not built' };
    const type = (n, v) => { n.value = v; n.dispatchEvent(new Event('input', { bubbles: true })); };
    const key = (n, k) => n.dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true }));
    const shut = () => document.querySelectorAll('.guide-overlay').forEach((o) => { const b = Array.from(o.querySelectorAll('.guide-head button')).find((x) => x.textContent === 'Close'); if (b) b.click(); else o.remove(); });
    try {
      location.hash = 'search'; await sleep(200);
      const box = document.querySelector("input[aria-label='Search']"), list = document.getElementById('se-list');
      if (list) {
        r.list = {};
        ['tyre flat', 'sumif', 'zxqv blorf'].forEach((q) => { type(box, q); const b = list.querySelector('button.item .t'); r.list[q] = b ? b.textContent : document.getElementById('se-count').textContent; });
      }
      if (list && (L.searchFinds || []).some((h) => h.id === 'offline')) {
        r.asked = {};
        for (const q of ['my son is choking', 'How many paracetamol tablets can I give my 2 year old?', 'how many ml of calpol for a baby', 'perimeter']) {
          type(box, q); key(box, 'Enter'); await sleep(20);
          const a = document.getElementById('se-above'), b = document.getElementById('se-below'), n = (x) => x.querySelectorAll('button.sf-open').length;
          r.asked[q] = (a.textContent ? 'above ' + n(a) : '') + (b.textContent ? 'below ' + (n(b) ? 'some' : 0) : '') + ' text ' + document.querySelectorAll('main .sf-text').length;
        }
        type(box, '');
      }
      location.hash = 'health'; await sleep(200);
      L.mathLessons.open('geo_perim'); await sleep(50);
      const o = document.querySelector('.lesson-overlay');
      if (o && o.getAttribute('aria-modal') === 'true') {
        r.dialog = { inside: o.contains(document.activeElement) };
        L.mathLessons.open('health_cpr'); await sleep(50); r.dialog.two = document.querySelectorAll('.lesson-overlay').length;
        key(document.activeElement, 'Escape'); await sleep(50); r.dialog.afterEsc = document.querySelectorAll('.lesson-overlay').length;
      }
      shut(); await sleep(50);
      localStorage.removeItem('lantern.mathlevel'); localStorage.removeItem('lantern.mathdone');
      location.hash = 'mathlearn'; await sleep(200);
      const rows = document.querySelectorAll('main .list .item button.ml-open'), tick = document.querySelector('main .list .item input[type=checkbox]');
      if (rows.length && tick) { tick.focus(); tick.click(); r.math = { rows: rows.length, kept: document.activeElement === tick, said: document.getElementById('ml-count').textContent }; }
      location.hash = 'help'; await sleep(200);
      const t = document.querySelector('main').textContent;
      if (t.indexOf('nothing is sent anywhere') < 0) r.about = t.indexOf('This is Lantern ' + L.version + '.') >= 0 && !!document.querySelector("main a[href='#backup']");
    } finally {
      shut();
      [['mathlevel', level], ['mathdone', done]].forEach((x) => { if (x[1] === null) localStorage.removeItem('lantern.' + x[0]); else localStorage.setItem('lantern.' + x[0], x[1]); });
      location.hash = was; await sleep(150);
    }
    held(r.list !== 'not built' && r.list['tyre flat'] === 'Fixing a flat tyre' && /^SUMIF\(/.test(r.list.sumif) && r.list['zxqv blorf'] === 'No title has these words.', 'd1, the Search list: ' + JSON.stringify(r.list));
    held(r.asked !== 'not built' && r.asked['my son is choking'] === 'above 1 text 1' && r.asked['How many paracetamol tablets can I give my 2 year old?'] === 'above 0 text 0' && / text 0$/.test(r.asked['how many ml of calpol for a baby']), 'd2, a question in Search: ' + JSON.stringify(r.asked));
    held(r.dialog !== 'not built' && r.dialog.inside && r.dialog.two === 2 && r.dialog.afterEsc === 1, 'd3, a lesson by the keyboard: ' + JSON.stringify(r.dialog));
    held(r.math !== 'not built' && r.math.kept && / done in this level$/.test(r.math.said), 'd4, Learn Math: ' + JSON.stringify(r.math));
    held(r.about === true, 'd4, About: ' + r.about);
    return r;
  });
