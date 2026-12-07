// Generative Music Studio — behaviour probe for the PCS foreman.
// Runs inside the page after it is ready and returns facts. The foreman records them from the
// source at init and fails any job whose result differs in a key the plan did not name under
// expect.probeChanges. Renders are offline and seeded, so the facts are identical run to run.
//
// Keys (name the ones a job is meant to change):
//   engines          the melodic engine names WaveformSynth offers
//   snd_<Module>     every engine routed to that math module, two pitches each (snd_PianoMath, snd_StringsMath, ...)
//   drum_live        each drum through DrumSynthesis.generateBuffer   (preview / live path)
//   drum_edit        each drum through PianoRoll.generateDrumBuffer   (edit-time bake)
//   drum_export      each drum through WavExport.generateDrumBuffer   (WAV export path)
//   theory           every scale and chord type MusicTheory builds
//   melody           MusicTheory.generateMelody with a fixed seed
//   midi_file        ExportMidi.buildMidiFile of a fixed two-track phrase
//   wav_header       WavExport.createHeader
//   mp3              a quarter second of tone encoded through the packed lamejs (offline)
//   ui               counts of buttons, selects, sliders, inputs and element ids after boot
//   tracks           the tracks the app boots with
//   styles           hash of every stylesheet in the page
//   genres           GenrePresets genre names
// __fail lists outright faults: an engine that renders NaN or silence, a section that throws.
(async () => {
  const out = { __fail: [] };
  const fail = (m) => out.__fail.push(m);
  const SR = 44100;   // the device rate: some filters sit above the Nyquist limit of lower rates
  const sig = (x) => (Number.isFinite(x) ? (x === 0 ? 0 : Number(x.toPrecision(4))) : String(x));
  const hash = (s) => { let h = 0x811c9dc5; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193); } return (h >>> 0).toString(16).padStart(8, '0'); };
  const realRandom = Math.random;
  const seed = (n) => { let s = n >>> 0; Math.random = () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
  const quiet = async (fn) => { const l = console.log, w = console.warn; console.log = () => {}; console.warn = () => {}; try { return await fn(); } finally { console.log = l; console.warn = w; } };
  const g = (name) => { try { return (0, eval)(name); } catch { return undefined; } };   // top-level const by name

  // Loudness, peak, brightness (zero crossings per second), share of energy in the second half, DC.
  const fp = (buf, label) => {
    if (!buf || typeof buf.length !== 'number' || !buf.length) { fail(label + ': empty buffer'); return null; }
    let sq = 0, peak = 0, zc = 0, sum = 0, e2 = 0, bad = 0;
    const half = buf.length >> 1;
    for (let i = 0; i < buf.length; i++) {
      const x = buf[i];
      if (!Number.isFinite(x)) { bad++; continue; }
      sq += x * x; sum += x;
      const a = x < 0 ? -x : x; if (a > peak) peak = a;
      if (i >= half) e2 += x * x;
      if (i && (x >= 0) !== (buf[i - 1] >= 0)) zc++;
    }
    if (bad) fail(label + ': ' + bad + ' non-finite samples');
    const rms = Math.sqrt(sq / buf.length);
    if (!bad && rms < 1e-5) fail(label + ': silent');
    return { n: buf.length, rms: sig(rms), peak: sig(peak), zcr: sig(zc / (buf.length / SR)), tail: sig(sq ? e2 / sq : 0), dc: sig(sum / buf.length) };
  };
  const section = async (key, fn) => { try { out[key] = await fn(); } catch (e) { out[key] = { error: String(e && e.message || e).slice(0, 160) }; fail(key + ' threw: ' + out[key].error); } };

  // Let boot finish (MIDI init and deferred panels run after the ready check passes).
  await new Promise((r) => setTimeout(r, 600));

  const WS = g('WaveformSynth');
  await section('engines', () => WS.getAvailableEngines().slice());

  // Every engine, grouped by the math module it routes to. A new instrument module appears as a new snd_ key.
  if (WS) {
    const src = [...document.scripts].map((s) => s.text).join('\n');
    const mathNames = [...new Set([...src.matchAll(/^const (\w+Math) = \{/gm)].map((m) => m[1]))];
    const byObj = new Map(mathNames.map((n) => [g(n), n]).filter(([o]) => o));
    const groups = {};
    const engines = (() => { try { return WS.getAvailableEngines(); } catch { return []; } })();
    for (const engine of engines) {
      let mod = null; try { mod = WS.getMathModule ? WS.getMathModule(engine) : null; } catch { /* none */ }
      const key = 'snd_' + (byObj.get(mod) || 'unrouted');
      const params = { attack: 0.05, decay: 0.1, sustain: 0.6, release: 0.3, duration: 0.6, waveform: 'sawtooth' };
      const res = {};
      for (const f of [110, 440]) {
        seed(parseInt(hash(engine + f), 16));
        try { res[f] = fp(await quiet(() => WS.generate(engine, f, 0.7, { ...params }, SR)), engine + '@' + f); }
        catch (e) { res[f] = { error: String(e.message || e).slice(0, 120) }; fail(engine + '@' + f + ' threw: ' + res[f].error); }
      }
      (groups[key] ||= {})[engine] = res;
    }
    Object.assign(out, groups);
  }

  // The three drum paths.
  const C = g('Config');
  const drumNotes = C && C.drumMap ? Object.keys(C.drumMap).map(Number).sort((a, b) => a - b) : [];
  const track = { volume: 0.8, kind: 'drum', type: 'drum' };
  const drums = async (fn, label) => {
    const r = {};
    for (const n of drumNotes) { seed(1000 + n); r[C.drumMap[n]] = fp(await quiet(() => fn(n)), label + ':' + C.drumMap[n]); }
    return r;
  };
  await section('drum_live', () => drums((n) => g('DrumSynthesis').generateBuffer(n, 0.9, { ...track }, SR), 'drum_live'));
  await section('drum_edit', () => drums((n) => g('PianoRoll').generateDrumBuffer({ ...track }, n, 0.9, SR), 'drum_edit'));
  await section('drum_export', () => drums((n) => g('WavExport').generateDrumBuffer({ ...track }, n, SR), 'drum_export'));

  await section('theory', () => {
    const MT = g('MusicTheory');
    const scales = Object.keys(MT.scales).sort(), chords = Object.keys(MT.chordTypes).sort();
    const data = { scales: scales.map((s) => [s, MT.buildScale(60, s, 2)]), chords: chords.map((c) => [c, MT.buildChord(MT.buildScale(60, 'major', 2), 0, c)]) };
    return { scales: scales.length, chords: chords.length, hash: hash(JSON.stringify(data)) };
  });
  await section('melody', async () => {
    seed(4242);
    const p = await quiet(() => g('MusicTheory').generateMelody({ rootNote: 60, scale: 'minor', patternLength: 16, noteDensity: 0.5, chordProbability: 0.3, octaveRange: 2 }));
    return { steps: Array.isArray(p) ? p.length : null, hash: hash(JSON.stringify(p)) };
  });
  await section('midi_file', async () => {
    const ev = (notes) => notes.flatMap(([tick, note, len]) => [{ tick, type: 'noteOn', note, velocity: 100 }, { tick: tick + len, type: 'noteOff', note, velocity: 0 }]);
    let bytes = await quiet(() => g('ExportMidi').buildMidiFile([{ name: 'Lead', events: ev([[0, 60, 240], [240, 64, 240], [480, 67, 480]]) }, { name: 'Bass', events: ev([[0, 36, 960]]) }]));
    if (bytes instanceof Blob) bytes = new Uint8Array(await bytes.arrayBuffer());
    const arr = Array.from(bytes instanceof ArrayBuffer ? new Uint8Array(bytes) : bytes);
    return { bytes: arr.length, hash: hash(arr.join(',')) };
  });
  await section('wav_header', () => { const h = g('WavExport').createHeader(44100, 44100, 2); const a = Array.from(new Uint8Array(h instanceof ArrayBuffer ? h : h.buffer || h)); return { bytes: a.length, hash: hash(a.join(',')) }; });
  await section('mp3', async () => {
    const len = Math.floor(44100 * 0.25), b = new AudioBuffer({ length: len, sampleRate: 44100, numberOfChannels: 2 });
    for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); for (let i = 0; i < len; i++) d[i] = 0.3 * Math.sin(2 * Math.PI * 440 * i / 44100); }
    const blob = await Promise.race([quiet(() => g('ExportAudio').bufferToMp3(b)), new Promise((_, rej) => setTimeout(() => rej(new Error('lamejs did not load within 8 s (no packed copy, no network)')), 8000))]);
    return { encodes: !!blob && blob.size > 1000, mime: blob && blob.type };
  });

  await section('ui', () => {
    const q = (s) => document.querySelectorAll(s).length;
    const ids = [...document.querySelectorAll('[id]')].map((e) => e.id).sort();
    return { buttons: q('button'), selects: q('select'), sliders: q('input[type=range]'), inputs: q('input'), ids: ids.length, idHash: hash(ids.join(' ')) };
  });
  await section('tracks', () => (C && C.tracks ? C.tracks.map((t) => [t.name || '', t.engine || '', t.preset || '', t.type || t.kind || '']) : null));
  await section('styles', () => { const css = [...document.querySelectorAll('style')].map((s) => s.textContent).join('\n'); return { chars: css.length, hash: hash(css) }; });
  await section('genres', () => g('GenrePresets').getGenres().slice());

  Math.random = realRandom;
  return out;
})()
