  // (1.24.69) pdf_told (orders v1 and v2: PDF_TOLD, TEXT_READER_VIEW; tests/pdf_told_speak.js, tests/text_reader_exact.js):
  // the one sentence, what begins with it, and the heading of a page of its own words that holds it. Texts only; null while
  // PDF_TOLD is not there. Reading aloud is left to the node test, and find over many pages (v3) waits.
  // To go in foreman.probe.js before its last "return out;".
  await section('pdf_told', async () => {
    const T = L.pdf && L.pdf.told;
    if (!T) return null;
    const line = T.line(2, 3);
    const want = 'Page 2 of 3 has letters Lantern cannot read: the text below may lack a word or a number.';
    const V = L.textReader && L.textReader.view;
    const head = (text) => (V && V.page ? V.page({ title: 'probe', kind: 'text', per: 10, pages: [{ n: 1, done: true, own: true, conf: 1, text: text }] }, 0, {}).querySelector('h3').textContent : null);
    const r = { line: line, on: T.on(line + '\nx') + ' ' + T.on('x'), told: head(line + '\nx'), whole: head('x') };
    held(r.line === want, 'the sentence is: ' + r.line);
    held(r.on === 'true false', 'on() says: ' + r.on);
    held(r.told === 'its own words' && r.whole === 'its own words (exact)', 'pages of their own words are headed: ' + r.told + ' / ' + r.whole);
    return r;
  });
