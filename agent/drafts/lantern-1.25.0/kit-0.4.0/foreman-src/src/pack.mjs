// One-file bundles. buildBundleHtml(meta, files) returns an HTML file that is three things at once:
//   a page   - open it in a browser: what is inside, download buttons, the playbook to read;
//   a script - `node <file>` unpacks everything next to you (and can carry a job in progress);
//   a note   - its first line tells an AI agent what it is and what to run, without reading the rest.
// The page script below (bundleMain) must stay self-contained: it is shipped as its own source text.
import zlib from 'node:zlib';
import { browserCompareSource } from '../../visual/pixels.mjs';
import { visualPanel } from '../../visual/panel.mjs';

/* eslint-disable no-var */
function bundleMain(req, mountVisualPanel) {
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
    say(B.title + ' ' + B.version + (B.job ? (B.job.ready ? ' — Lantern workspace ready' : B.job.done ? ' — with a project (its last job is finished)' : ' — with a job in progress') : '') + ' (packed ' + B.built + ')');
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
    if (rest.length) { process.exitCode = run(rest) ?? 2; return; }
    say('');
    say('NEXT, for an AI agent taking this on:');
    say('  1. Read tools/PLAYBOOK.md (the lead\'s manual). tools/README.txt lists the commands.');
    if (B.job && B.job.ready) say('  2. Read LANTERN.md. Lantern is initialized. Write orders.json for the new request, then run node tools/foreman.mjs plan orders.json.');
    else if (B.job) say(B.job.done ? '  2. The last job here is finished: ' + B.job.output + ' is the current file. A new request is a new job on it (the line above has the command).' : '  2. This is a job in progress. The lines above say where it stands; carry on from there.');
    else { say('  2. Put the monolith in this folder and run:  node tools/foreman.mjs init <monolith>'); say('     No monolith yet, only a request? See "A new monolith from nothing" in the playbook; tools/examples/new-project/ is a worked case.'); }
    say('  3. No tool for starting sub-agents? See "Working alone" in the playbook: same orders, same checks, one at a time.');
    say('  4. Read tools/VISUAL.md. Run node tools/foreman.mjs visual --self-test to check the kit.');
    say('  For a configured project run node tools/foreman.mjs visual. Report skipped scenes explicitly.');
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
    var isLantern = J && J.lantern, ready = isLantern && J.ready;
    function lanternDesk() {
      var style = [
        'main{max-width:1000px;padding-top:34px}*{box-sizing:border-box}body{background:#10161b;color:#e8edf1}h1{font-size:42px;letter-spacing:-.04em}h1 small{font-weight:400;font-size:16px;letter-spacing:0;color:#aab8c0;margin-left:12px}',
        '.brand{font-size:12px;letter-spacing:.18em;font-weight:700;color:#ffc16d;text-transform:uppercase;margin:0 0 14px}.sub,.note{color:#aebbca}.card,details{background:#161e25;border-color:#2c3841}.tag.ok{color:#a7dfb5;background:#1b2b28;border-color:#385748;margin-left:0;white-space:nowrap}.tag.now{margin-left:0}',
        'button{letter-spacing:.01em;text-transform:none;font-weight:600;font-size:14px;color:#dfe8ec;border-color:#44535f}button.go{background:#ffc16d;border-color:#ffc16d}.row.spread{justify-content:space-between}.hero{margin:10px 0 0}.hero p{margin:4px 0 14px}.tag{font-size:11px}input{background:#0e151a;color:#eff3f6;border:1px solid #394750;border-radius:8px;font:15px system-ui;padding:11px 12px;min-width:0;width:100%}input:focus-visible{outline:2px solid #ffc16d}',
        '.desk{display:grid;grid-template-columns:minmax(0, 32%) minmax(0, 1fr);overflow:hidden;border:1px solid #2c3841;border-radius:10px;margin-top:12px;background:#161e25}.modlist{overflow:auto;height:320px;background:#131b21;border-right:1px solid #2c3841;padding:6px}.modlist button{display:block;background:none;text-align:left;letter-spacing:0;font:13px/1.45 ui-monospace,Consolas,monospace;padding:8px;width:100%;text-overflow:ellipsis;white-space:nowrap;overflow:hidden;border:1px solid transparent}.modlist button[aria-pressed=true]{background:#373123;color:#ffcb80;border-color:#584931}.modlist button:hover{border-color:#6d7881}.module{padding:16px 20px;overflow:auto;height:320px;overflow-wrap:anywhere}.module h3{font:700 19px ui-monospace,Consolas,monospace;margin:0;color:#ffcb80}.module p{font-size:14px;line-height:1.5;margin:9px 0}.module details{margin:8px 0;background:#11181d}.module summary{padding:7px 12px;font-size:13px}.module details>div{font:13px/1.5 ui-monospace,monospace;padding:2px 12px 10px}.module .row{margin:14px 0 10px}.module button{padding:6px 12px;font-size:13px}#pcs-source{max-height:420px;font-size:13px;tab-size:2;white-space:pre;overflow:auto}.modtop h2{margin:0}.modtop{margin:6px 0 10px}.module .note{font-size:13px}.desk.empty{display:block;padding:16px}.foot-data{margin-top:20px}h2{margin-top:28px}.hero .go{font-weight:700}#msg{min-height:24px}',
        '.hero .row,.module .row{gap:0;margin-right:-9px}.hero button,.module button{margin:0 9px 6px 0}.modlist::-webkit-scrollbar,.module::-webkit-scrollbar,textarea::-webkit-scrollbar{width:10px;background:#11171c}.modlist::-webkit-scrollbar-thumb,.module::-webkit-scrollbar-thumb,textarea::-webkit-scrollbar-thumb{background:#415260;border:2px solid #11171c;border-radius:8px}.mark{display:inline-block;vertical-align:-6px;line-height:0;margin-right:12px}input#pcs-search{font:15px/1.4 system-ui,sans-serif}input#pcs-search::placeholder{color:#92a3ae}.module details>div{padding:5px 12px 12px;color:#c1cbd2}.desk .module h3{line-height:1.2}.brand{margin:0}#msg{font-size:13px}.module .row{margin:11px 0 9px}.hero{margin-top:20px}',
        '@media(max-width:640px){main{padding:20px 12px 56px}.desk{grid-template-columns:1fr}.modlist{height:145px;border-right:0;border-bottom:1px solid #2c3841}.module{height:auto;max-height:365px;padding:14px}.hero h1{font-size:34px}.hero button{font-size:13px}h1 small{font-size:14px}}'
      ].join('');
      document.head.appendChild(el('style',{text:style}));
      document.title='Lantern · PCS Foreman';
      var current=J.output||J.source, download=function(file,filename){
        var hit=B.files.find(function(x){return x.path===file;});
        if(!hit){tell('File missing from package.');return;}
        bytesOf(hit).then(function(data){save(filename,data,'text/html');tell('Saved '+filename+'.');}).catch(function(e){tell(e.message);});
      };
      main.appendChild(el('div',{class:'row spread'},[
        el('div',{class:'brand',text:'PCS Foreman  /  '+B.version}),
        el('span',{class:'tag '+(ready||J.done?'ok':'now'),text:ready?'Ready to plan':J.done?'Integrated':'Wave '+J.wave+' of '+J.waves})
      ]));
      var mark=el('span',{class:'mark','aria-hidden':'true'});
      mark.innerHTML='<svg viewBox="0 0 40 48" height="42" width="35" fill="none" stroke="#ffc16d" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M13 12v-2a7 7 0 1 1 14 0v2M9 13h22l4 5H5zM10 19L7 39h26l-3-20ZM6 44h28"/><path fill="#ffc16d" stroke="none" d="M20 21c2 5 6 7 6 11a6 6 0 1 1-12 0c0-4 4-6 6-11Z"/></svg>';
      main.appendChild(el('div',{class:'hero'},[
        el('h1',{},[mark,'Lantern',el('small',{text:J.version?'v'+J.version:''})]),
        el('p',{class:'sub',text:J.count+' modules · Office suite and on-device AI · Offline workspace'}),
        el('div',{class:'row'},[
          el('button',{class:'go',text:'Everything as one .zip',on:function(){zipAll(null,'PCS_Foreman_Lantern.zip');}}),
          el('button',{text:'Download source',on:function(){download(current,current);}}),
          el('button',{text:'AI handoff',on:function(){document.querySelector('textarea').focus();}}),
          el('button',{text:'Project guide',on:function(){var doc=document.getElementById('lantern-guide');doc.open=true;doc.scrollIntoView();}})
        ])
      ]));
      main.appendChild(msg);
      var count=el('span',{class:'note','aria-live':'polite'}), box=el('input',{type:'search',id:'pcs-search','aria-label':'Find a module',placeholder:'Search modules and hooks'});
      var list=el('div',{class:'modlist','aria-label':'Module results'}), view=el('div',{class:'module'}), source=el('pre',{id:'pcs-source',tabindex:'0',hidden:''});
      main.appendChild(el('div',{class:'row spread modtop'},[el('h2',{text:'Module explorer'}),count]));
      main.appendChild(box); main.appendChild(el('div',{class:'desk'},[list,view])); main.appendChild(source);
      var selected='', previous=null, rows=[];
      function show(m,b){
        if(previous)previous.setAttribute('aria-pressed','false');previous=b;b.setAttribute('aria-pressed','true');
        selected=m.name;view.textContent='';view.scrollTop=0;source.hidden=true;source.textContent='';
        var file='_session/'+m.file;
        view.appendChild(el('h3',{text:m.name}));
        view.appendChild(el('p',{class:'note',text:'~'+m.tokens.toLocaleString('en-US')+' tokens · '+m.deps.length+' dependencies · '+m.usedBy.length+' consumers'}));
        view.appendChild(el('p',{class:'row'},[
          el('button',{text:'View code',on:function(){
            if(!source.hidden){source.hidden=true;this.textContent='View code';return;}
            var btn=this;
            textOf(file).then(function(code){if(selected!==m.name)return;btn.textContent='Hide code';source.textContent=code;source.hidden=false;source.scrollTop=0;source.scrollIntoView({block:'nearest'});}).catch(function(e){tell(e.message);});
          }}),
          el('button',{text:'Download module',on:function(){download(file,m.file);}})
        ]));
        var blurb=m.boundary||m.summary||(m.name==='CORE'?'Defines the shared Lantern namespace, the app registry, DOM helpers, CSV import and export, and formatting utilities.':'');
        if(blurb)view.appendChild(el('p',{text:blurb}));
        [['Interface',m.api||m.exports.join(', ')],['Dependencies',m.deps.join(', ')],['Consumers',m.usedBy.join(', ')]].forEach(function(a){
          if(a[1])view.appendChild(el('details',{},[el('summary',{text:a[0]}),el('div',{text:a[1]})]));
        });
      }
      function renderRows(){
        var query=box.value.trim().toLowerCase(), words=query.split(/\s+/);
        var matches=rows.filter(function(r){return words.every(function(w){return r.text.indexOf(w)!==-1;});});
        if(query) matches.sort(function(a,b){return score(a)-score(b);});
        function score(r){return r.name===query ? 0 : r.name.startsWith(query)?1:r.name.includes(query)?2:r.text.includes(query)?3:4;}
        count.textContent=matches.length+' of '+rows.length;
        list.textContent='';view.textContent='';list.scrollTop=0;source.hidden=true;selected='';
        if(!matches.length){view.textContent='No modules match. Try a shorter name or a hook such as calcTools.';return;}
        var fragment=document.createDocumentFragment();
        matches.forEach(function(r,i){var m=r.m,b=el('button',{type:'button',text:m.name,title:m.name,'aria-pressed':'false',on:function(){show(m,b);}});fragment.appendChild(b);if(!i)show(m,b);});
        list.appendChild(fragment);
      }
      box.addEventListener('input',renderRows);
      textOf('.foreman/manifest.json').then(function(t){
        var man=JSON.parse(t);
        return textOf('_session/_skeleton.json').then(function(sk){
          var order=JSON.parse(sk).modules;
          var lookup=new Map(man.modules.map(function(m){return [m.name,m];}));
          rows=order.map(function(item){
            var m=lookup.get(item.name)||{name:item.name,file:item.fileName,tokens:item.tokens,deps:item.depends,usedBy:[],exports:[]};
            return {m:m,name:m.name.toLowerCase(),text:[m.name,m.name.replace(/_/g,' '),m.api,m.summary,m.boundary,m.exports.join(' ')].join(' ').toLowerCase()};
          });
          renderRows();
        });
      }).catch(function(e){tell('Open this file in a browser with gzip support, or unpack with Node 18+. '+e.message);});
      if(J.done||J.wave)main.appendChild(el('p',{class:'note',text:'Search uses the current wave’s base. Code downloads use the latest accepted modules. Reinitialize on the finished output to refresh the index.'}));
    }
    if (isLantern) lanternDesk();
    else {
    main.appendChild(el('h1', {}, [el('span', { text: 'PCS ' }), 'Foreman ' + B.version]));
    main.appendChild(el('p', { class: 'sub', text: 'Many AI workers on one Project Context Studio monolith, one file back. This one file is the whole kit' + (J ? (J.done ? ', and it is carrying a project.' : ', and it is carrying a job in progress.') : '.') }));
    main.appendChild(msg);
    main.appendChild(el('p', {class:'note',text:'Visual verification runs locally. Use the panel below for two PNGs or run the automated scene checks with Node 18+.'}));
    mountVisualPanel(main);
    }

    if (J && !ready) {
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

    main.appendChild(el('h2', { text: ready ? 'Start a change in any chat' : J ? (J.done ? 'Start the next job in any chat' : 'Carry it on in another chat') : 'Hand it to an AI chat' }));
    var hc = el('div', { class: 'card' });
    hc.appendChild(el('p', { text: ready ? 'Attach this HTML file to a chat that can run Node. Copy the prompt and add your request.' : J ? (J.done ? 'Attach this one file to a chat that can run code, and paste this with your request filled in:' : 'Attach this one file to a chat that can run code, and paste this:') : 'Attach this file to a chat that can run code (with your monolith, or with nothing for a brand-new project) and paste this with your request filled in:' }));
    var tail = '\nRead tools/VISUAL.md before init. Configure deterministic scenes for visual changes. Inspect each diff, and name skipped checks in the handoff.\nIf you have no tool for starting sub-agents, follow "Working alone" in the playbook.\nWhen you stop, run:  node tools/foreman.mjs pack   and give me the .html it writes, so the work can move to another chat.';
    var unpack = 'Do not read the file: it is mostly packed data.\n\n1. Make an empty working folder, cd into it, and run:  node <path to the attached .html>\n   (if Node refuses the .html extension:  node - < <path to the attached .html>)\n';
    var prompt = !J
      ? 'The attached pcs-foreman .html is a self-unpacking tool kit. Do not read the file: it is mostly packed data.\n\n1. Make a working folder, cd into it, and run:  node <path to the attached .html>\n   (if Node refuses the .html extension:  node - < <path to the attached .html>)\n2. Read tools/PLAYBOOK.md and act as the lead it describes.\n3. If I attached a monolith, copy it into the folder first (never work on the uploaded original). If I did not, this is a new project: follow "A new monolith from nothing" in the playbook.' + tail + '\n\nMy request: <what you want built or fixed>'
      : J.done
        ? 'The attached .html is a self-unpacking bundle: a tool kit (PCS Foreman) plus my project. ' + unpack + '2. It unpacks the project and prints where it stands: the last job is finished and ' + J.output + ' is the current file.\n3. Read tools/PLAYBOOK.md, then act as the lead for a new job on that file.' + tail + '\n\nMy request: <what you want built or fixed>'
        : 'The attached .html is a self-unpacking bundle: a tool kit (PCS Foreman) plus a job in progress. ' + unpack + '2. It unpacks the project and prints where the job stands.\n3. Read tools/PLAYBOOK.md, then carry the job on from that point as the lead.' + tail;
    if (ready) prompt = 'My request for Lantern: <describe the change>\n\nThe attached file contains the initialized PCS Foreman workspace and the full release inputs. ' + unpack +
      '2. Read LANTERN.md, tools/PLAYBOOK.md and tools/VISUAL.md. Use node tools/foreman.mjs find <terms> and contracts NAME to select the relevant modules. Preserve both script scopes and all original module delimiters.\n' +
      '3. Plan the requested edits, run the checks and integrate. Report skipped checks. Run node lantern/lantern-release.mjs for the updated Lantern.zip, then node tools/foreman.mjs pack for the next handoff. Return both files.';
    var ta = el('textarea', { 'aria-label': 'Prompt to paste into the chat', spellcheck: 'false' }); ta.value = prompt; hc.appendChild(ta);
    hc.appendChild(el('p', { class: 'row' }, [el('button', { class: 'go', text: 'Copy the prompt', on: function () { var done = function () { tell('Prompt copied.'); }; if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(ta.value).then(done, function () { ta.select(); document.execCommand('copy'); done(); }); else { ta.select(); document.execCommand('copy'); done(); } } })]));
    hc.appendChild(el('p', { class: 'note', text: 'The chat needs a code sandbox with Node 18 or newer. With sub-agents the orders run side by side; without them the same orders and checks run one at a time.' }));
    main.appendChild(hc);

    if (isLantern) mountVisualPanel(main);
    main.appendChild(el('h2', { text: isLantern?'Workspace files':'Download' }));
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
    if(isLantern) dc.appendChild(el('details',{class:'foot-data'},[el('summary',{text:'Browse '+shown.length+' project and toolkit files'}),el('div',{},[tb])]));
    else dc.appendChild(tb);
    dc.appendChild(el('p', { class: 'note', text: B.files.length + ' files, ' + kb(total) + ' unpacked' + (shown.length < B.files.length ? ' (' + (B.files.length - shown.length) + ' working files of the job are in the .zip but not listed)' : '') + '. The .zip unpacks to the same layout the script writes: the tool in tools/, the project beside it.' }));
    main.appendChild(dc);

    main.appendChild(el('h2', { text: 'Read' }));
    var doc = function (title, path, asMd, open) {
      var body = el('div'), d = el('details', open ? { open: '' } : {}, [el('summary', { text: title }), body]);
      if (path==='LANTERN.md') d.id='lantern-guide';
      textOf(path).then(function (t) { if (!t) { d.remove(); return; } if (asMd) body.innerHTML = md(t); else body.appendChild(el('pre', { text: t })); }).catch(function (e) { body.textContent = e.message; });
      main.appendChild(d);
    };
    if (isLantern && B.files.some(function(f){return f.path==='Lantern_Assessment_1_25_0.md';})) doc('Lantern 1.25.0 assessment and test results','Lantern_Assessment_1_25_0.md',true,false);
    if (isLantern) doc('Lantern project guide','LANTERN.md',true,false);
    doc('Visual verification and approved references', 'tools/VISUAL.md', true, false);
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
  const what = meta.job ? 'PCS FOREMAN ' + meta.version + (meta.job.ready ? ' + PROJECT READY (' : meta.job.done ? ' + PROJECT (' : ' + JOB IN PROGRESS (') + meta.job.name + ')' : 'PCS FOREMAN ' + meta.version + ' KIT';
  const first = '<!-- ' + what + ' - one self-unpacking file. PERSON: open it in a browser. AI AGENT: do not read this file, the rest is packed data; in your working folder run:  node <this file>   (or:  node - < <this file>  if Node refuses the extension), then read ' + (meta.job && meta.job.lantern ? 'LANTERN.md, ' : '') + 'tools/PLAYBOOK.md and tools/VISUAL.md. Run visual checks and report skipped scenes. -->'
    + '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>PCS Foreman</title></head><body><noscript>This page needs JavaScript to unpack its files.</noscript><script>';
  return first + '\nvar PCS_BUNDLE = ' + json + ';\n(' + bundleMain.toString() + ')(typeof require === "function" ? require : null,main=>(' + visualPanel.toString() + ')(main,' + browserCompareSource() + '));\n//</script></body></html>\n';
}
