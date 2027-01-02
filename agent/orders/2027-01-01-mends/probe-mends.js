  // (1.24.73) mends_1273: orders m1 and m2 of 2027-01-01 (tests/dialog_keys2_1273.js, answer_figures_1273.js;
  // agent/orders/2027-01-01-mends). A key pressed in a help page is not the tile's behind; an answer keeps its whole figures.
  // Each part says 'not built' while its order is not in, and fails for that only in an integration run's last wave. No AI is asked.
  await section('mends_1273', async () => {
    const was = location.hash, r = { keys: 'not built', figures: 'not built' }, heard = [];
    const hear = (e) => heard.push(e.key);
    const key = (n, k, o) => { const e = new KeyboardEvent('keydown', Object.assign({ key: k, bubbles: true, cancelable: true }, o || {})); n.dispatchEvent(e); n.dispatchEvent(new KeyboardEvent('keyup', { key: k, bubbles: true, cancelable: true })); return e; };
    const shut = () => document.querySelectorAll('.guide-overlay').forEach((o) => { const b = Array.from(o.querySelectorAll('.guide-head button')).find((x) => x.textContent === 'Close'); if (b) b.click(); else o.remove(); });
    document.addEventListener('keydown', hear);
    try {
      location.hash = 'calc'; await sleep(200);
      L.guide.open('calc'); await sleep(50);
      const o = document.querySelector('.guide-overlay'), close = Array.from(o.querySelectorAll('.guide-head button')).find((x) => x.textContent === 'Close');
      close.focus(); key(close, ' '); key(close, 'b');
      const behind = heard.join('');
      if (!behind) {
        r.keys = { behind: behind };
        key(close, 'Escape', { isComposing: true }); await sleep(50); r.keys.composing = document.querySelectorAll('.guide-overlay').length;
        shut(); await sleep(50);
        const q = document.querySelector('.helpbtn'); key(document.body, 'Tab'); q.focus(); r.keys.ask = !key(q, 'Enter').defaultPrevented;
      }
      const A = L.assist;
      if (A.fmtResult(103656) === '103656') r.figures = [103656, 13657.8, 1e6 / 7, 1 / 3, 11186.0437].map((v) => A.fmtResult(v));
    } finally {
      document.removeEventListener('keydown', hear); shut(); location.hash = was; await sleep(150);
    }
    held(r.keys !== 'not built' && r.keys.composing === 1 && r.keys.ask, 'm1, keys in a help page: ' + JSON.stringify(r.keys));
    held(r.figures !== 'not built' && r.figures.join() === '103656,13657.8,142857,0.33333,11186', 'm2, the figures of an answer: ' + JSON.stringify(r.figures));
    return r;
  });
