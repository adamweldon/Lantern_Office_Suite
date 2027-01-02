  // (1.24.73) photo_1273: orders p1 and p2 of 2027-01-01 (tests/browser/photo_project_1273.py, photo_kept_1273.py;
  // agent/orders/2027-01-01-photo). A picture kept as a project and opened again; a picture with changes kept when another is opened.
  // Each part says 'not built' while its order is not in, and fails for that only in an integration run's last wave. No AI is asked.
  await section('photo_1273', async () => {
    const P = L.photo, was = location.hash, r = { project: 'not built', refused: 'not built', kept: 'not built', saved: 'not built' };
    const pic = (name, rgb) => { const d = P.doc.create(40, 30, { name: name, fill: rgb }); return d; };
    const sum = (d) => { const a = P.compose.all(d).getContext('2d').getImageData(0, 0, d.w, d.h).data; let x = 0; for (let i = 0; i < a.length; i++) x = (x * 31 + a[i]) >>> 0; return x; };
    const edit = (d) => P.doc.run(d, 'probe', () => { const g = P.doc.touch(d, d.layers[0]).getContext('2d'); g.fillStyle = '#00ff00'; g.fillRect(0, 0, 9, 9); });
    try {
      if ((P.fileKinds || []).some((k) => k.id === 'lphoto')) {
        const d = pic('probe', [200, 10, 10]), g = P.doc.layer({ name: 'G', kind: 'group' }), s = P.doc.layer({ name: 'S', kind: 'shape', opacity: 0.5 }), a = P.doc.layer({ name: 'A', kind: 'adjust' });
        g.gid = null; s.gid = g.id; a.gid = null; s.shape = { type: P.shapes.TYPES[0], x: 5, y: 5, w: 20, h: 12, fill: [0, 0, 200] }; a.adj = { type: 'invert', p: {} };
        d.layers.push(s, g, a); d.guides = [{ v: 7 }];
        const o = await P.files.save(d, 'lphoto', {}), b = new Uint8Array(await o.blob.arrayBuffer()), q = await P.files.open({ bytes: b, name: o.name });
        r.project = { name: o.name, parts: L.zip.read(b).names, kinds: q.layers.map((l) => l.kind).join(), group: q.layers[1].gid === q.layers[2].id, same: sum(q) === sum(d), guides: JSON.stringify(q.guides), saved: q.saved };
        r.refused = await P.files.open({ bytes: b.subarray(0, b.length - 200), name: o.name }).then(() => 'opened', (e) => e.message);
      }
      location.hash = 'photo'; await sleep(300);
      if (P.api.d) P.api.d.saved = true;
      if (P.doc.markSaved) { const d = pic('steps', [1, 1, 1]); edit(d); const x = d.saved; P.doc.undo(d); r.saved = [x, d.saved]; }
      const one = pic('probe one', [9, 9, 9]), two = pic('probe two', [5, 5, 5]);
      P.api.openDoc(one); edit(one); P.api.openDoc(two);
      if (P.kept && P.kept.list().length) {
        const k = P.kept.list(); r.kept = { names: k.map((x) => x.name), menu: P.menus(P.api)[0][1].filter((i) => /^Back to /.test(i.label || '')).map((i) => i.label) };
        P.kept.back(k[0].id); r.kept.back = P.api.d.name; r.kept.after = P.kept.list().length; r.kept.pixel = Array.from(P.compose.all(P.api.d).getContext('2d').getImageData(0, 0, 1, 1).data).join();
      }
    } finally {
      if (P.kept) P.kept.list().slice().forEach((k) => P.kept.drop(k.id));
      if (P.api && P.api.d) { if (P.doc.markSaved) P.doc.markSaved(P.api.d); else P.api.d.saved = true; }
      location.hash = was; await sleep(150);
    }
    held(r.project !== 'not built' && r.project.same && r.project.group && r.project.kinds === 'pixel,shape,group,adjust' && r.project.parts.indexOf('picture.png') >= 0, 'p1, a picture saved as a project and opened again: ' + JSON.stringify(r.project));
    held(/damaged/.test(r.refused), 'p1, a project cut short: ' + r.refused);
    held(r.saved !== 'not built' && r.saved.join() === 'false,true', 'p2, saved by the step: ' + JSON.stringify(r.saved));
    held(r.kept !== 'not built' && r.kept.back === 'probe one' && r.kept.after === 0 && r.kept.pixel === '0,255,0,255' && r.kept.menu.length === 1, 'p2, a changed picture kept: ' + JSON.stringify(r.kept));
    return r;
  });
