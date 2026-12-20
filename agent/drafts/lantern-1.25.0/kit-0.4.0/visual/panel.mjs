export function visualPanel(main, compareFrames) {
  window.PCSVisual = { ...window.PCSVisual, compareFrames };

  function element(tag, text) {
    const node = document.createElement(tag);
    if (text !== undefined) node.textContent = text;
    return node;
  }

  const details = element('details');
  details.className = 'pcs-visual';
  const content = element('div');
  const styles = element('style', `
    .pcs-visual fieldset{border:0;padding:0;margin:0;min-inline-size:0}
    .pcs-visual .visual-fields,.pcs-visual .visual-previews:not([hidden]){display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}
    .pcs-visual .visual-options{display:flex;flex-wrap:wrap;gap:10px;margin:12px 0}
    .pcs-visual label,.pcs-visual figcaption{font-size:14px;min-width:0}
    .pcs-visual input{box-sizing:border-box;display:block;max-width:100%;margin-top:5px;color:inherit;font:inherit}
    .pcs-visual input[type=number]{width:9em;background:#171d25;border:1px solid #3a444f;border-radius:6px;padding:6px}
    .pcs-visual input:focus-visible{outline:2px solid #ffb347;outline-offset:2px}
    .pcs-visual output{display:block;margin:12px 0 4px;color:#ffb347}
    .pcs-visual figure{margin:0;min-width:0}
    .pcs-visual figure:last-child{grid-column:1/-1}
    .pcs-visual canvas{display:block;max-width:100%;height:auto;margin-top:5px;background:#202832;border:1px solid #3a444f;box-sizing:border-box}
    @media(max-width:560px){.pcs-visual .visual-fields,.pcs-visual .visual-previews:not([hidden]){grid-template-columns:minmax(0,1fr)}}
  `);
  const form = element('form');
  const fields = element('fieldset');
  const files = element('div');
  files.className = 'visual-fields';
  const options = element('div');
  options.className = 'visual-options';

  function field(container, name, type, properties) {
    const label = element('label', name);
    const input = element('input');
    Object.assign(input, { type, ...properties });
    label.appendChild(input);
    container.appendChild(label);
    return input;
  }

  const baseline = field(files, 'Baseline PNG', 'file', { accept: '.png,image/png', required: true });
  const candidate = field(files, 'Candidate PNG', 'file', { accept: '.png,image/png', required: true });
  const numeric = (label, value, max) => field(options, label, 'number', { value, min: 0, max, step: 'any' });
  const threshold = numeric('Pixel threshold', 12, 255);
  const changed = numeric('Max changed (%)', 1, 100);
  const mae = numeric('Max mean error', 3, 255);
  const submit = element('button', 'Compare screenshots');
  submit.className = 'go';
  submit.type = 'submit';
  fields.append(files, options, submit);
  const status = element('output');
  status.setAttribute('role', 'status');
  const stats = element('p');
  stats.className = 'note';
  stats.hidden = true;
  const problems = element('ul');
  problems.hidden = true;
  const previews = element('div');
  previews.className = 'visual-previews';
  previews.hidden = true;

  function preview(name) {
    const figure = element('figure');
    const canvas = element('canvas', name);
    canvas.setAttribute('aria-label', name);
    figure.append(element('figcaption', name), canvas);
    previews.appendChild(figure);
    return canvas;
  }

  const baseCanvas = preview('Baseline');
  const candidateCanvas = preview('Candidate');
  const diffCanvas = preview('Pixel diff');
  form.append(fields, status, stats, problems, previews);
  content.append(styles, form);
  details.append(element('summary', 'Compare two screenshots offline'), content);
  main.appendChild(details);

  async function readFrame(file, canvas, label) {
    if (!file) throw new Error(`Select a ${label} PNG.`);
    const maxSide = 4096;
    if (file.size > maxSide * (maxSide * 4 + 1) + 2 * 1024 * 1024) {
      throw new Error(`The ${label} PNG exceeds the file size limit.`);
    }
    const header = new DataView(await file.slice(0, 33).arrayBuffer());
    if (header.byteLength !== 33 || header.getUint32(0) !== 0x89504e47 ||
        header.getUint32(4) !== 0x0d0a1a0a || header.getUint32(8) !== 13 ||
        header.getUint32(12) !== 0x49484452) {
      throw new Error(`The ${label} file needs a valid PNG header.`);
    }
    const width = header.getUint32(16);
    const height = header.getUint32(20);
    if (Math.min(width, height) < 1 || Math.max(width, height) > maxSide) {
      throw new Error(`The ${label} PNG must be between 1 and ${maxSide} pixels per side.`);
    }
    if (header.getUint8(24) !== 8 || ![2, 6].includes(header.getUint8(25)) ||
        header.getUint8(26) || header.getUint8(27) || header.getUint8(28)) {
      throw new Error(`Use a non-interlaced 8-bit RGB or RGBA ${label} PNG.`);
    }
    let bitmap;
    try {
      bitmap = await createImageBitmap(file, { colorSpaceConversion: 'none', premultiplyAlpha: 'none' });
      if (bitmap.width !== width || bitmap.height !== height) throw new Error('PNG dimensions changed during decoding');
      canvas.width = width;
      canvas.height = height;
      const context = canvas.getContext('2d', { willReadFrequently: true });
      context.drawImage(bitmap, 0, 0);
      const { data } = context.getImageData(0, 0, width, height);
      return { width, height, data: new Uint8Array(data.buffer, data.byteOffset, data.byteLength) };
    } catch (error) {
      throw new Error(`Could not read the ${label} PNG. ${error.message}`);
    } finally {
      bitmap?.close();
    }
  }

  function reset() {
    status.textContent = '';
    stats.hidden = problems.hidden = previews.hidden = true;
    problems.textContent = '';
    for (const canvas of [baseCanvas, candidateCanvas, diffCanvas]) canvas.width = canvas.height = 1;
  }

  const value = (input, fallback) => input.value === '' ? fallback : input.valueAsNumber;
  form.addEventListener('input', reset);
  form.addEventListener('submit', async event => {
    event.preventDefault();
    reset();
    fields.disabled = true;
    status.textContent = 'Reading screenshots…';
    try {
      const base = await readFrame(baseline.files[0], baseCanvas, 'baseline');
      const current = await readFrame(candidate.files[0], candidateCanvas, 'candidate');
      const result = compareFrames(base, current, {
        threshold: value(threshold, 12), maxChanged: value(changed, 1) / 100, maxMAE: value(mae, 3),
      });
      const { width, height, data } = result.diff;
      diffCanvas.width = width;
      diffCanvas.height = height;
      const diff = new ImageData(new Uint8ClampedArray(data.buffer, data.byteOffset, data.byteLength), width, height);
      diffCanvas.getContext('2d').putImageData(diff, 0, 0);

      const s = result.stats;
      const count = `${s.changedPixels.toLocaleString()} of ${s.samples.toLocaleString()}`;
      stats.textContent = `${width} × ${height} · ${count} pixels changed (${(s.changedRatio * 100).toFixed(3)}%) · Mean absolute error ${s.mae.toFixed(3)} · Luminance deviation ${s.baseStdDev.toFixed(2)} → ${s.candidateStdDev.toFixed(2)}`;
      for (const problem of result.problems) problems.appendChild(element('li', problem));
      stats.hidden = previews.hidden = false;
      problems.hidden = result.problems.length === 0;
      status.textContent = result.ok ? 'Comparison passed.' : 'Comparison failed.';
    } catch (error) {
      status.textContent = error.message;
    } finally {
      fields.disabled = false;
    }
  });
}
