  // (made tiles) orders t1 to t5 of 2026-12-27 (tests/made_tile_*.js; agent/orders/2026-12-27-sandbox). Goes before
  // "return out;" in foreman.probe.js, after its held(). Storage and the hash are borrowed and put back. No model is
  // called; names, counts and booleans only. A module that is absent or a stub records 'not built'.
  const MADE_GOOD = '<p id="o">ready</p>\n<script>\nwindow.tileTest = function () { return [["sum", 1 + 1 === 2]]; };\n<\/script>';
  const MADE_BAD = '<p>x</p>\n<script>\nvar a = 1;\nvar b = 2;\n// line 5\n// line 6\nnothingHere();\n<\/script>';
  const borrowed = async (keys, fn) => {
    const keep = keys.map((k) => [k, localStorage.getItem('lantern.' + k)]), was = location.hash;
    try { return await fn(); }
    finally {
      keep.forEach(([k, v]) => { if (v === null) localStorage.removeItem('lantern.' + k); else localStorage.setItem('lantern.' + k, v); });
      if (location.hash !== was) { location.hash = was; await sleep(150); }
    }
  };
  await section('made_read', async () => {
    const M = L.madeTile;
    if (!M || typeof M.read !== 'function' || typeof M.check !== 'function') return notBuilt('made_read');
    const t = M.read('Here.\nMAKE TILE: Probe\n<p>a</p>\n<script>\nwhile (true) { }\n<\/script>\nEND\nBye.');
    if (!t) return notBuilt('made_read');
    const r = { title: t.title, lines: t.html.split('\n').length, closed: !!t.closed, kinds: M.check(t.html, { closed: t.closed }).map((x) => x.kind + ':' + x.line).join() };
    held(r.title === 'Probe' && r.lines === 4 && r.closed && r.kinds === 'loop:3', 'a made tile read and checked: ' + JSON.stringify(r));
    return r;
  });
  await section('made_frame', async () => {
    const M = L.madeTile;
    if (!M || typeof M.trial !== 'function' || typeof M.page !== 'function') return notBuilt('made_frame');
    return borrowed(['madetiles.trying'], async () => {
      const before = document.querySelectorAll('iframe').length;
      const a = await M.trial(MADE_GOOD, { title: 'probe good' });
      const b = await M.trial(MADE_BAD, { title: 'probe bad' });
      const r = { ran: a.state + ' ' + b.state, ok: a.ok + ' ' + b.ok, line: (b.problems[0] || {}).line || null,
        tests: a.tests.map((x) => x.name + '=' + x.ok).join(), frames: document.querySelectorAll('iframe').length - before };
      held(r.ran === 'ran failed' && r.ok === 'true false' && r.line === 7 && r.tests === 'sum=true' && r.frames === 0, 'a good and a wrong tile in the closed frame: ' + JSON.stringify(r));
      return r;
    });
  });
  await section('made_keep', async () => {
    const K = L.madeTile && L.madeTile.keep;
    if (!K || typeof K.put !== 'function' || typeof K.file !== 'function') return notBuilt('made_keep');
    return borrowed(['madetiles.docs'], async () => {
      localStorage.removeItem('lantern.madetiles.docs');
      const a = K.put({ title: 'Probe & keep', html: '<p>one</p>', from: 'hand' }).rec;
      K.put({ id: a.id, html: '<p>two</p>' }); K.back(a.id);
      const f = K.file(a.id), lines = f.text.split('\n');
      const r = { listed: K.list().length, html: K.get(a.id).html, name: f.name, third: lines[2], named: /\bAdam\b|Weldon/i.test(f.text),
        group: L.backupGroups ? L.backupGroups.label('madetiles.docs') : null };
      K.remove(a.id); r.left = K.list().length;
      held(r.listed === 1 && r.html === '<p>one</p>' && r.name === 'probe-keep.made-tile.txt' && !r.named && r.group === 'Made tiles' && r.left === 0, 'a made tile kept and saved: ' + JSON.stringify(r));
      held(r.third === 'A made tile is not part of Lantern. Only the people who publish Lantern can put a tile into it; save it as a file to send to them.', 'the file\u2019s third line: ' + r.third);
      return r;
    });
  });
  await section('made_ai', async () => {
    const M = L.madeTile;
    if (!M || typeof M.asks !== 'function' || !M.PROMPT) return notBuilt('made_ai');
    const prompt = [].concat(M.PROMPT).join('\n'), acts = L.aiActions || [], cmd = (L.chatCommands || []).filter((c) => c.id === 'maketile')[0];
    const rd = (L.aiReplyReaders || [])[0], reply = 'MAKE TILE: Probe\n<p>a</p>\nEND';
    const got = rd ? rd(reply, [{ role: 'system', content: prompt }, { role: 'user', content: 'Make me a tile that counts' }]) : null;
    const r = { asks: ['Make me a tile that converts miles to km', 'how do I lay floor tiles?', 'make an Android app'].map((q) => (M.asks(q) ? 1 : 0)).join(''),
      action: (acts[acts.length - 1] || {}).id || null, command: cmd ? cmd.verb : null,
      aside: got && got.text ? got.text.replace(/#\d+/, '#n') : null, ask: typeof M.ask === 'function' };
    held(r.asks === '100' && r.action === 'tile' && r.command === 'MAKE TILE' && r.aside === 'MAKE TILE #n -- Probe' && r.ask, 'the AI\u2019s way to a made tile: ' + JSON.stringify(r));
    return r;
  });
  await section('made_app', async () => {
    const M = L.madeTile;
    if (!L.apps.madetiles || !M || typeof M.open !== 'function') return notBuilt('made_app');
    return borrowed(['madetiles.trying'], async () => {
      const frames = document.querySelectorAll('iframe').length;
      M.open({ title: 'Probe', html: '<p>a</p>' }); await sleep(250);
      const src = document.getElementById('mt-src'), words = document.querySelector('main').textContent;
      const ids = 'words make title src try stop frame out keep change back list file left'.split(' ').filter((i) => document.getElementById('mt-' + i)).length;
      const r = { last: L.order[L.order.length - 1], name: L.apps.madetiles.name, ids: ids, boxed: !!src && src.value === '<p>a</p>',
        ran: document.querySelectorAll('iframe').length - frames, named: /\bAdam\b|Weldon/i.test(words), guide: !!(L.guide && L.guide.has('madetiles')),
        search: L.suite && L.suite.search ? L.suite.search('make a tile').some((x) => x.e.id === 'madetiles') : null };
      held(r.last === 'madetiles' && r.name === 'Tile Maker' && r.ids === 14 && r.boxed && r.ran === 0 && !r.named && r.guide && r.search !== false, 'the Tile Maker: ' + JSON.stringify(r));
      return r;
    });
  });
