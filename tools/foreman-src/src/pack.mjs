// One-file bundles. buildBundleHtml(meta, files) returns an HTML file that is three things at once:
//   a page   - open it in a browser: what is inside, download buttons, the playbook to read;
//   a script - `node <file>` unpacks everything next to you (and can carry a job in progress);
//   a note   - its first line tells an AI agent what it is and what to run, without reading the rest.
// The page script below (bundleMain) must stay self-contained: it is shipped as its own source text.
import zlib from 'node:zlib';

/* eslint-disable no-var */
function bundleMain(req) {
  var B = PCS_BUNDLE;   // eslint-disable-line no-undef
  if (typeof document === 'undefined') return nodeMain();
  return pageMain();

  // ------------------------------------------------------------------ node: unpack, then maybe run the foreman
  function nodeMain() {
    if (!req) { console.error('Run this file with Node 18 or newer:  node <this file>   (or:  node - < <this file>)'); return; }
    var fs = req('fs'), path = req('path'), zlib2 = req('zlib'), cp = req('child_process');
    var argv = process.argv.slice(2), to = process.cwd(), force = false, list = false, rest = [];
    if (argv[0] === '-') argv.shift();
    for (var i = 0; i < argv.length; i++) {
      if (argv[i] === '--to') to = path.resolve(argv[++i] || '.');
      else if (argv[i] === '--force-unpack') force = true;
      else if (argv[i] === '--list') list = true;
      else { rest = argv.slice(i); break; }
    }
    var say = function (s) { process.stdout.write(s + '\n'); };
    say(B.title + ' ' + B.version + (B.job ? (B.job.done ? ' — with a project (its last job is finished)' : ' — with a job in progress') : '') + ' (packed ' + B.built + ')');
    if (list) { B.files.forEach(function (f) { say('  ' + String(f.bytes).padStart(8) + '  ' + f.path); }); return; }
    var wrote = 0, same = 0, kept = [];
    B.files.forEach(function (f) {
      var dest = path.join(to, f.path), data = zlib2.gunzipSync(Buffer.from(f.gz, 'base64'));
      if (fs.existsSync(dest)) {
        if (fs.readFileSync(dest).equals(data)) { same++; return; }
        if (f.group === 'job' && !force) { kept.push(f.path); return; }
      }
      fs.mkdirSync(path.dirname(dest), { recursive: true }); fs.writeFileSync(dest, data); wrote++;
    });
    say('Unpacked into ' + to + ': ' + wrote + ' written, ' + same + ' already there' + (kept.length ? ', ' + kept.length + ' kept as they are' : '') + '.');
    if (kept.length) say('  Kept (your copy differs; --force-unpack overwrites): ' + kept.slice(0, 8).join(', ') + (kept.length > 8 ? ' …' : ''));
    var foreman = path.join(to, 'tools', 'foreman.mjs');
    var run = function (args) { return cp.spawnSync(process.execPath, [foreman].concat(args), { cwd: to, stdio: 'inherit' }).status; };
    if (B.job) { say(''); run(['relocate']); }
    if (rest.length) { process.exitCode = run(rest) || 0; return; }
    say('');
    say('NEXT, for an AI agent taking this on:');
    say('  1. Read tools/PLAYBOOK.md (the lead\'s manual). tools/README.txt lists the commands.');
    if (B.job) say(B.job.done ? '  2. The last job here is finished: ' + B.job.output + ' is the current file. A new request is a new job on it (the line above has the command).' : '  2. This is a job in progress. The lines above say where it stands; carry on from there.');
    else { say('  2. Put the monolith in this folder and run:  node tools/foreman.mjs init <monolith>'); say('     No monolith yet, only a request? See "A new monolith from nothing" in the playbook; tools/examples/new-project/ is a worked case.'); }
    say('  3. No tool for starting sub-agents? See "Working alone" in the playbook: same orders, same checks, one at a time.');
    say('  The browser run needs Playwright with Chromium; without it the static checks still run and the report says so.');
  }

  // ------------------------------------------------------------------ browser: a page a person can use
  function pageMain() {
    var CSS = 'html{color-scheme:dark}body{margin:0;background:#0f1317;color:#e9e4d8;font:16px/1.55 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}' +
      'main{max-width:880px;margin:0 auto;padding:28px 18px 80px}h1{font-size:34px;line-height:1.05;margin:0 0 6px;letter-spacing:.01em}h1 span{color:#ffb347}' +
      'h2{font-size:13px;letter-spacing:.18em;text-transform:uppercase;color:#ffb347;margin:34px 0 10px;font-weight:700}h3{font-size:18px;margin:22px 0 6px}h4{font-size:15px;margin:18px 0 4px}' +
      'p{margin:8px 0}.sub{color:#a9a498;margin:0 0 4px}.card{background:#161b21;border:1px solid #2a323b;border-radius:10px;padding:16px 18px;margin:12px 0}' +
      'button{font:inherit;font-weight:700;letter-spacing:.06em;text-transform:uppercase;font-size:13px;border-radius:6px;border:1px solid #3a444f;background:transparent;color:#e9e4d8;padding:9px 14px;cursor:pointer}' +
      'button:hover{border-color:#ffb347}button:focus-visible,summary:focus-visible,textarea:focus-visible{outline:2px solid #ffb347;outline-offset:2px}button.go{background:#ffb347;color:#1b1407;border-color:#ffb347}' +
      'button.sm{padding:5px 10px;font-size:12px}.row{display:flex;flex-wrap:wrap;gap:10px;align-items:center}' +
      'table{border-collapse:collapse;width:100%;font-size:14px}th{text-align:left;padding:6px 8px 6px 0;color:#a9a498;font-weight:600;font-size:13px}td{padding:6px 8px 6px 0;border-top:1px solid #232a32;vertical-align:middle}td.n{color:#a9a498;text-align:right;white-space:nowrap;font-variant-numeric:tabular-nums}td.p{word-break:break-all;font-family:ui-monospace,Menlo,Consolas,monospace;font-size:13px}' +
      'textarea{width:100%;box-sizing:border-box;min-height:132px;background:#0b0e11;color:#e9e4d8;border:1px solid #2a323b;border-radius:8px;padding:10px 12px;font:13px/1.5 ui-monospace,Menlo,Consolas,monospace;resize:vertical}' +
      'code{font-family:ui-monospace,Menlo,Consolas,monospace;font-size:.9em;background:#0b0e11;border:1px solid #232a32;border-radius:4px;padding:1px 5px}pre{background:#0b0e11;border:1px solid #232a32;border-radius:8px;padding:12px 14px;overflow:auto;font:13px/1.5 ui-monospace,Menlo,Consolas,monospace}pre code{border:0;padding:0;background:none}' +
      'blockquote{margin:10px 0;padding:6px 14px;border-left:3px solid #ffb347;background:#131820;color:#d6d1c4}ul,ol{padding-left:22px;margin:8px 0}li{margin:4px 0}' +
      'details{border:1px solid #2a323b;border-radius:10px;margin:12px 0;background:#131820}summary{cursor:pointer;padding:12px 16px;font-weight:700}details>div{padding:0 18px 14px}' +
      '.tag{display:inline-block;font-size:12px;letter-spacing:.08em;text-transform:uppercase;border:1px solid #3a444f;border-radius:999px;padding:1px 9px;margin-left:8px;color:#a9a498}.tag.ok{color:#8fd694;border-color:#3d6b42}.tag.now{color:#ffb347;border-color:#7a5a25}' +
      '.note{color:#a9a498;font-size:14px}#msg{min-height:1.5em;color:#ffb347;font-size:14px}@media (prefers-reduced-motion:no-preference){button{transition:border-color .12s}}';
    var el = function (tag, attrs, kids) {
      var e = document.createElement(tag), k;
      for (k in (attrs || {})) { if (k === 'text') e.textContent = attrs[k]; else if (k === 'on') e.addEventListener('click', attrs[k]); else e.setAttribute(k, attrs[k]); }
      (kids || []).forEach(function (c) { e.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); });
      return e;
    };
    var kb = function (n) { return n < 1024 ? n + ' B' : n < 1048576 ? (n / 1024).toFixed(n < 10240 ? 1 : 0) + ' KB' : (n / 1048576).toFixed(2) + ' MB'; };
    var msg = el('div', { id: 'msg', role: 'status', 'aria-live': 'polite' });
    var tell = function (t) { msg.textContent = t; };
    var bytesOf = function (f) {
      var bin = atob(f.gz), u = new Uint8Array(bin.length), i;
      for (i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
      if (typeof DecompressionStream === 'undefined') return Promise.reject(new Error('This browser cannot unpack the files. Use a current Chrome, Edge, Firefox or Safari.'));
      return new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer().then(function (ab) { return new Uint8Array(ab); });
    };
    var save = function (name, u8, type) {
      var url = URL.createObjectURL(new Blob([u8], { type: type || 'application/octet-stream' })), a = el('a', { href: url, download: name });
      document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
    };
    var crcT = null;
    var crc32 = function (u) {
      var c, n, k, crc = -1, i;
      if (!crcT) { crcT = []; for (n = 0; n < 256; n++) { c = n; for (k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; crcT[n] = c >>> 0; } }
      for (i = 0; i < u.length; i++) crc = crcT[(crc ^ u[i]) & 255] ^ (crc >>> 8);
      return (crc ^ -1) >>> 0;
    };
    var zipOf = function (entries) {   // stored (no compression): every unzip tool reads it
      var enc = new TextEncoder(), parts = [], central = [], offset = 0, d = new Date(), csize = 0;
      var date = ((d.getFullYear() - 1980) << 9) | ((d.getMonth() + 1) << 5) | d.getDate(), time = (d.getHours() << 11) | (d.getMinutes() << 5);
      entries.forEach(function (e) {
        var name = enc.encode(e.name), crc = crc32(e.data), size = e.data.length, lh = new DataView(new ArrayBuffer(30)), ch = new DataView(new ArrayBuffer(46));
        lh.setUint32(0, 0x04034b50, true); lh.setUint16(4, 20, true); lh.setUint16(6, 0x0800, true); lh.setUint16(10, time, true); lh.setUint16(12, date, true);
        lh.setUint32(14, crc, true); lh.setUint32(18, size, true); lh.setUint32(22, size, true); lh.setUint16(26, name.length, true);
        ch.setUint32(0, 0x02014b50, true); ch.setUint16(4, 20, true); ch.setUint16(6, 20, true); ch.setUint16(8, 0x0800, true); ch.setUint16(12, time, true); ch.setUint16(14, date, true);
        ch.setUint32(16, crc, true); ch.setUint32(20, size, true); ch.setUint32(24, size, true); ch.setUint16(28, name.length, true); ch.setUint32(42, offset, true);
        parts.push(new Uint8Array(lh.buffer), name, e.data); central.push(new Uint8Array(ch.buffer), name);
        offset += 30 + name.length + size; csize += 46 + name.length;
      });
      var end = new DataView(new ArrayBuffer(22));
      end.setUint32(0, 0x06054b50, true); end.setUint16(8, entries.length, true); end.setUint16(10, entries.length, true); end.setUint32(12, csize, true); end.setUint32(16, offset, true);
      return new Blob(parts.concat(central, [new Uint8Array(end.buffer)]), { type: 'application/zip' });
    };
    var zipAll = function (group, name) {
      var fs = B.files.filter(function (f) { return !group || f.group === group; });
      tell('Packing ' + fs.length + ' files…');
      Promise.all(fs.map(function (f) { return bytesOf(f).then(function (u) { return { name: f.path, data: u }; }); }))
        .then(function (es) { var blob = zipOf(es), url = URL.createObjectURL(blob), a = el('a', { href: url, download: name }); document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(url); }, 8000); tell('Saved ' + name + ' (' + kb(blob.size) + ').'); })
        .catch(function (e) { tell(e.message); });
    };
    var textOf = function (path) { var f = B.files.filter(function (x) { return x.path === path; })[0]; return f ? bytesOf(f).then(function (u) { return new TextDecoder().decode(u); }) : Promise.resolve(''); };
    // a small Markdown reader: headings, lists, quotes, fenced and indented code, `code`, **bold**
    var md = function (src) {
      var esc = function (s) { return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); };
      var inl = function (s) { return esc(s).replace(/`([^`]+)`/g, '<code>$1</code>').replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>'); };
      var out = [], lines = src.replace(/\r/g, '').split('\n'), i = 0, m, buf, tag;
      while (i < lines.length) {
        var l = lines[i];
        if (/^```/.test(l)) { buf = []; i++; while (i < lines.length && !/^```/.test(lines[i])) buf.push(lines[i++]); i++; out.push('<pre><code>' + esc(buf.join('\n')) + '</code></pre>'); continue; }
        if (/^ {4}\S/.test(l) && (i === 0 || lines[i - 1].trim() === '')) { buf = []; while (i < lines.length && (/^ {4}/.test(lines[i]) || lines[i].trim() === '')) buf.push(lines[i++].slice(4)); out.push('<pre><code>' + esc(buf.join('\n').replace(/\s+$/, '')) + '</code></pre>'); continue; }
        if ((m = /^(#{1,4})\s+(.*)$/.exec(l))) { out.push('<h' + (m[1].length + 1) + '>' + inl(m[2]) + '</h' + (m[1].length + 1) + '>'); i++; continue; }
        if (/^\|/.test(l)) {
          buf = []; while (i < lines.length && /^\|/.test(lines[i])) buf.push(lines[i++]);
          out.push('<table>' + buf.filter(function (r) { return !/^\|[\s:|-]+$/.test(r); }).map(function (r, n) {
            return '<tr>' + r.replace(/^\||\|\s*$/g, '').split('|').map(function (c) { return (n ? '<td>' : '<th>') + inl(c.trim()) + (n ? '</td>' : '</th>'); }).join('') + '</tr>';
          }).join('') + '</table>'); continue;
        }
        if (/^>\s?/.test(l)) { buf = []; while (i < lines.length && /^>\s?/.test(lines[i])) buf.push(lines[i++].replace(/^>\s?/, '')); out.push('<blockquote>' + inl(buf.join(' ')) + '</blockquote>'); continue; }
        if (/^\s*([-*]|\d+\.)\s+/.test(l)) {
          tag = /^\s*\d+\./.test(l) ? 'ol' : 'ul'; buf = [];
          while (i < lines.length && (/^\s*([-*]|\d+\.)\s+/.test(lines[i]) || (/^\s{2,}\S/.test(lines[i]) && buf.length))) {
            if (/^\s*([-*]|\d+\.)\s+/.test(lines[i])) buf.push((/^\s{2,}/.test(lines[i]) ? '<li style="margin-left:18px">' : '<li>') + inl(lines[i].replace(/^\s*([-*]|\d+\.)\s+/, '')));
            else buf[buf.length - 1] += ' ' + inl(lines[i].trim());
            i++;
          }
          out.push('<' + tag + '>' + buf.join('</li>') + '</li></' + tag + '>'); continue;
        }
        if (l.trim() === '') { i++; continue; }
        buf = []; while (i < lines.length && lines[i].trim() !== '' && !/^(#{1,4}\s|```|\||>\s?|\s*([-*]|\d+\.)\s+)/.test(lines[i])) buf.push(lines[i++]);
        out.push('<p>' + inl(buf.join(' ')) + '</p>');
      }
      return out.join('\n');
    };

    document.head.appendChild(el('style', { text: CSS }));
    document.title = B.title + (B.job ? (B.job.done ? ' — project: ' : ' — job: ') + B.job.name : '');
    var J = B.job, main = el('main');
    main.appendChild(el('h1', {}, [el('span', { text: 'PCS ' }), 'Foreman ' + B.version]));
    main.appendChild(el('p', { class: 'sub', text: 'Many AI workers on one Project Context Studio monolith, one file back. This one file is the whole kit' + (J ? (J.done ? ', and it is carrying a project.' : ', and it is carrying a job in progress.') : '.') }));
    main.appendChild(msg);

    if (J) {
      main.appendChild(el('h2', { text: J.done ? 'The project in this file' : 'The job in this file' }));
      var jc = el('div', { class: 'card' });
      jc.appendChild(el('p', {}, [el('strong', { text: J.name }), el('span', { class: 'tag ' + (J.done ? 'ok' : 'now'), text: J.done ? 'finished' : 'wave ' + J.wave + ' of ' + J.waves })]));
      if (J.request) jc.appendChild(el('p', { class: 'note', text: J.request }));
      var jt = el('table');
      J.orders.forEach(function (o) { jt.appendChild(el('tr', {}, [el('td', { class: 'p', text: o.id }), el('td', { text: o.title }), el('td', { class: 'n', text: 'wave ' + o.wave + ' · ' + o.status })])); });
      jc.appendChild(jt);
      if (J.done && J.output) jc.appendChild(el('p', { class: 'row' }, [el('button', { class: 'go', text: 'Download the finished file', on: function () { var f = B.files.filter(function (x) { return x.path === J.output; })[0]; if (f) bytesOf(f).then(function (u) { save(J.output, u, 'text/html'); tell('Saved ' + J.output + '.'); }).catch(function (e) { tell(e.message); }); } })]));
      main.appendChild(jc);
    }

    main.appendChild(el('h2', { text: J ? (J.done ? 'Start the next job in any chat' : 'Carry it on in another chat') : 'Hand it to an AI chat' }));
    var hc = el('div', { class: 'card' });
    hc.appendChild(el('p', { text: J ? (J.done ? 'Attach this one file to a chat that can run code, and paste this with your request filled in:' : 'Attach this one file to a chat that can run code, and paste this:') : 'Attach this file to a chat that can run code (with your monolith, or with nothing for a brand-new project) and paste this with your request filled in:' }));
    var tail = '\nIf you have no tool for starting sub-agents, follow "Working alone" in the playbook.\nWhen you stop, run:  node tools/foreman.mjs pack   and give me the .html it writes, so the work can move to another chat.';
    var unpack = 'Do not read the file: it is mostly packed data.\n\n1. Make an empty working folder, cd into it, and run:  node <path to the attached .html>\n   (if Node refuses the .html extension:  node - < <path to the attached .html>)\n';
    var prompt = !J
      ? 'The attached pcs-foreman .html is a self-unpacking tool kit. Do not read the file: it is mostly packed data.\n\n1. Make a working folder, cd into it, and run:  node <path to the attached .html>\n   (if Node refuses the .html extension:  node - < <path to the attached .html>)\n2. Read tools/PLAYBOOK.md and act as the lead it describes.\n3. If I attached a monolith, copy it into the folder first (never work on the uploaded original). If I did not, this is a new project: follow "A new monolith from nothing" in the playbook.' + tail + '\n\nMy request: <what you want built or fixed>'
      : J.done
        ? 'The attached .html is a self-unpacking bundle: a tool kit (PCS Foreman) plus my project. ' + unpack + '2. It unpacks the project and prints where it stands: the last job is finished and ' + J.output + ' is the current file.\n3. Read tools/PLAYBOOK.md, then act as the lead for a new job on that file.' + tail + '\n\nMy request: <what you want built or fixed>'
        : 'The attached .html is a self-unpacking bundle: a tool kit (PCS Foreman) plus a job in progress. ' + unpack + '2. It unpacks the project and prints where the job stands.\n3. Read tools/PLAYBOOK.md, then carry the job on from that point as the lead.' + tail;
    var ta = el('textarea', { 'aria-label': 'Prompt to paste into the chat', spellcheck: 'false' }); ta.value = prompt; hc.appendChild(ta);
    hc.appendChild(el('p', { class: 'row' }, [el('button', { class: 'go', text: 'Copy the prompt', on: function () { var done = function () { tell('Prompt copied.'); }; if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(ta.value).then(done, function () { ta.select(); document.execCommand('copy'); done(); }); else { ta.select(); document.execCommand('copy'); done(); } } })]));
    hc.appendChild(el('p', { class: 'note', text: 'The chat needs a code sandbox with Node 18 or newer. With sub-agents the orders run side by side; without them the same orders and checks run one at a time.' }));
    main.appendChild(hc);

    main.appendChild(el('h2', { text: 'Download' }));
    var dc = el('div', { class: 'card' });
    var btns = [el('button', { class: 'go', text: 'Everything as one .zip', on: function () { zipAll(null, (J ? 'pcs-foreman_job_' + J.name : 'pcs-foreman') + '.zip'); } })];
    if (J) btns.push(el('button', { text: 'Tool kit only (.zip)', on: function () { zipAll('kit', 'pcs-foreman.zip'); } }));
    dc.appendChild(el('p', { class: 'row' }, btns));
    var total = 0, tb = el('table'), shown = B.files.filter(function (f) { return f.group === 'kit' || !/^(\.foreman|_session)\//.test(f.path); });
    B.files.forEach(function (f) { total += f.bytes; });
    shown.forEach(function (f) {
      tb.appendChild(el('tr', {}, [el('td', { class: 'p', text: f.path }), el('td', { class: 'n', text: kb(f.bytes) }),
        el('td', { class: 'n' }, [el('button', { class: 'sm', text: 'Download', 'aria-label': 'Download ' + f.path, on: function () { bytesOf(f).then(function (u) { save(f.path.split('/').pop(), u); tell('Saved ' + f.path.split('/').pop() + '.'); }).catch(function (e) { tell(e.message); }); } })])]));
    });
    dc.appendChild(tb);
    dc.appendChild(el('p', { class: 'note', text: B.files.length + ' files, ' + kb(total) + ' unpacked' + (shown.length < B.files.length ? ' (' + (B.files.length - shown.length) + ' working files of the job are in the .zip but not listed)' : '') + '. The .zip unpacks to the same layout the script writes: the tool in tools/, the project beside it.' }));
    main.appendChild(dc);

    main.appendChild(el('h2', { text: 'Read' }));
    var doc = function (title, path, asMd, open) {
      var body = el('div'), d = el('details', open ? { open: '' } : {}, [el('summary', { text: title }), body]);
      textOf(path).then(function (t) { if (!t) { d.remove(); return; } if (asMd) body.innerHTML = md(t); else body.appendChild(el('pre', { text: t })); }).catch(function (e) { body.textContent = e.message; });
      main.appendChild(d);
    };
    doc('Playbook: how a lead agent runs a job', 'tools/PLAYBOOK.md', true, !J);
    doc('Commands and set-up', 'tools/README.txt', false, false);
    main.appendChild(el('p', { class: 'note', text: 'Packed ' + B.built + ' by foreman ' + B.version + '. Run with Node, this same file unpacks itself:  node ' + (location.pathname.split('/').pop() || 'this-file.html') }));
    document.body.appendChild(main);
  }
}
/* eslint-enable no-var */

/** meta = { title, version, built, job: null | {...} }; files = [{ path, group: 'kit' | 'job', data: Buffer }] */
export function buildBundleHtml(meta, files) {
  const packed = files.map((f) => ({ path: f.path, group: f.group, bytes: f.data.length, gz: zlib.gzipSync(f.data, { level: 9 }).toString('base64') }));
  const json = JSON.stringify({ ...meta, files: packed }).replace(/</g, '\\u003c').replace(new RegExp('[\\u2028\\u2029]', 'g'), (c) => '\\u' + c.charCodeAt(0).toString(16));
  const what = meta.job ? 'PCS FOREMAN ' + meta.version + (meta.job.done ? ' + PROJECT (' : ' + JOB IN PROGRESS (') + meta.job.name + ')' : 'PCS FOREMAN ' + meta.version + ' KIT';
  const first = '<!-- ' + what + ' - one self-unpacking file. PERSON: open it in a browser. AI AGENT: do not read this file, the rest is packed data; in your working folder run:  node <this file>   (or:  node - < <this file>  if Node refuses the extension), then read tools/PLAYBOOK.md. -->'
    + '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>PCS Foreman</title></head><body><noscript>This page needs JavaScript to unpack its files.</noscript><script>';
  return first + '\nvar PCS_BUNDLE = ' + json + ';\n(' + bundleMain.toString() + ')(typeof require === "function" ? require : null);\n//</script></body></html>\n';
}
