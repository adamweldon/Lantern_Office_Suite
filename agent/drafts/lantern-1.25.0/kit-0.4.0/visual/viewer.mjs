const escapeHTML = (value) => String(value ?? '').replace(/[&<>"']/g, (character) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
})[character])

const statusOf = (status) => ['PASS', 'FAIL', 'SKIP'].includes(status) ? status : 'SKIP'
const badge = (status) => `<span class="badge ${statusOf(status).toLowerCase()}">${statusOf(status)}</span>`

function problemList(problems = []) {
  return problems.length
    ? `<ul class="problems">${problems.map((problem) => `<li>${escapeHTML(problem)}</li>`).join('')}</ul>`
    : ''
}

function facts(title, value) {
  return value === undefined ? '' : `<div><h3>${title}</h3><pre>${escapeHTML(JSON.stringify(value, null, 2))}</pre></div>`
}

function png(base64) {
  return typeof base64 === 'string' && /^iVBORw0KGgo[A-Za-z0-9+/]*={0,2}$/.test(base64) && base64.length % 4 === 0
    ? `data:image/png;base64,${base64}`
    : ''
}

function comparison(scene, key) {
  const base = png(scene.base)
  const actual = png(scene.actual)
  const diff = png(scene.diff)
  const modes = [
    ['wipe', 'Wipe', base && actual],
    ['diff', 'Diff', diff],
    ['candidate', 'Candidate', actual],
    ['baseline', 'Baseline', base],
  ]
  const initial = modes.find(([, , available]) => available)?.[0]
  if (!initial) return '<p class="empty">No images available for this scene.</p>'
  const image = (url, name, alt) => url
    ? `<img class="${name}" src="${url}" alt="${alt}" decoding="async">`
    : ''
  return `
    <fieldset class="views">
      <legend>Image view</legend>
      ${modes.map(([mode, label, available]) => `<label><input type="radio" name="${key}-view" value="${mode}"${mode === initial ? ' checked' : ''}${available ? '' : ' disabled'}><span>${label}</span></label>`).join('')}
    </fieldset>
    <figure data-mode="${initial}">
      <div class="stage">
        ${image(base, 'baseline', 'Baseline image')}
        ${image(actual, 'candidate', 'Candidate image')}
        ${image(diff, 'diff', 'Pixel difference image')}
        <div class="divider" aria-hidden="true"></div>
      </div>
      <figcaption class="wipe-control">
        <label for="${key}-range">Wipe position</label>
        <span aria-hidden="true">Candidate</span>
        <input type="range" id="${key}-range" min="0" max="100" value="50" aria-valuetext="50% baseline, 50% candidate">
        <span aria-hidden="true">Baseline</span>
      </figcaption>
    </figure>`
}

function metrics(stats) {
  if (!stats) return ''
  const number = (value, digits = 3) => Number.isFinite(value) ? value.toLocaleString('en-US', { maximumFractionDigits: digits }) : '—'
  const values = [
    ['Pixels changed', Number.isFinite(stats.changedRatio) ? `${number(stats.changedRatio * 100, 4)}%` : '—'],
    ['Changed pixels', number(stats.changedPixels, 0)],
    ['Samples', number(stats.samples, 0)],
    ['Mean absolute error', number(stats.mae)],
    ['Baseline std. dev.', number(stats.baseStdDev)],
    ['Candidate std. dev.', number(stats.candidateStdDev)],
  ]
  return `<dl class="metrics">${values.map(([name, value]) => `<div><dt>${name}</dt><dd>${value}</dd></div>`).join('')}</dl>`
}

function sceneSection(scene, index) {
  const key = `scene-${index + 1}`
  const baselineFacts = facts('Baseline', scene.baseFacts)
  const candidateFacts = facts('Candidate', scene.facts)
  return `
    <section class="scene" id="${key}" tabindex="-1" aria-labelledby="${key}-title">
      <header class="scene-header">
        <div><p class="eyebrow">${escapeHTML(scene.driver === 'node' ? 'Node renderer' : scene.driver === 'browser' ? 'Live browser' : scene.driver)}${scene.reference ? ' · ' + escapeHTML(scene.reference) : ''}${scene.owner ? ` · ${escapeHTML(scene.owner)}` : ''}</p>
        <h2 id="${key}-title">${escapeHTML(scene.id)}</h2></div>
        ${badge(scene.status)}
      </header>
      ${scene.description ? `<p class="description">${escapeHTML(scene.description)}</p>` : ''}
      ${problemList(scene.problems)}
      ${comparison(scene, key)}
      ${metrics(scene.stats)}
      ${scene.compare ? `<details><summary>Comparison settings</summary><pre>${escapeHTML(JSON.stringify({reference:scene.reference,sourceHash:scene.referenceHash,...scene.compare},null,2))}</pre></details>` : ''}
      ${baselineFacts || candidateFacts ? `<details><summary>Recorded facts</summary><div class="facts">${baselineFacts}${candidateFacts}</div></details>` : ''}
    </section>`
}

const styles = `
:root {
  color-scheme: dark;
  --background: #0e1418;
  --panel: #151d23;
  --line: #33424c;
  --text: #edf4f5;
  --muted: #9eafb8;
  --accent: #9ee3d1;
  font: 16px/1.5 system-ui, sans-serif;
}
* { box-sizing: border-box; }
body { margin: 0; background: var(--background); color: var(--text); }
[hidden] { display: none !important; }
a { color: inherit; }
:focus-visible { outline: 2px solid var(--accent); outline-offset: 4px; }
.frame { width: min(1440px, calc(100% - 48px)); margin: 0 auto; }
.report-header { padding: 32px 0 22px; border-bottom: 1px solid var(--line); background: #111a20; }
.title, .scene-header { display: flex; align-items: flex-start; gap: 1rem; justify-content: space-between; }
h1, h2, h3, p { margin: 0; }
h1 { font-size: clamp(1.7rem, 4vw, 2.6rem); line-height: 1.12; letter-spacing: -.04em; }
h2 { font-size: clamp(1.3rem, 3vw, 1.85rem); line-height: 1.2; letter-spacing: -.025em; overflow-wrap: anywhere; }
.eyebrow, dt, legend { color: var(--muted); }
.eyebrow { margin-bottom: .4rem; text-transform: uppercase; letter-spacing: .12em; font-size: .69rem; font-weight: 700; overflow-wrap: anywhere; }
.badge {
  display: inline-block; flex: none; border-radius: .3rem; border: 1px solid currentColor;
  padding: .13rem .45rem; font: 700 .69rem/1.4 ui-monospace, monospace; letter-spacing: .07em;
}
.pass { color: #9ee3bf; background: #192e28; }
.fail { color: #ffb2a6; background: #382320; }
.skip { color: #f4d08c; background: #342a1d; }
.versions, .metrics { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: .75rem 1.5rem; margin: 1rem 0 0; }
dd { margin: 0; }
.versions dt, .metrics dt { font-size: .76rem; }
.versions dd { overflow-wrap: anywhere; }
.versions code { color: var(--muted); font-size: .73rem; display: block; }
.layout { display: grid; grid-template-columns: minmax(11rem, 16rem) minmax(0, 1fr); align-items: start; padding-block: 24px; gap: 20px; }
nav { border: 1px solid var(--line); background: var(--panel); border-radius: .55rem; padding: .75rem; }
nav h2 { font-size: 1rem; letter-spacing: 0; }
.counts { margin: .3rem 0 .6rem; color: var(--muted); font-size: .75rem; }
nav ol { margin: 0; list-style: none; padding: 0; }
nav a {
  display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: .5rem; align-items: center;
  border: 1px solid transparent; border-radius: .3rem; padding: .5rem; text-decoration: none; font-size: .83rem; overflow-wrap: anywhere;
}
nav a:hover { background: #202f37; }
nav a[aria-current] { color: var(--accent); border-color: #4a736e; background: #1c302f; }
.scene { background: var(--panel); border: 1px solid var(--line); border-radius: .55rem; padding: clamp(.7rem, 2.5vw, 1.25rem); margin-bottom: 1rem; }
.problems { margin: .8rem 0 0; padding: .55rem .7rem .55rem 1.65rem; background: #302629; border: 1px solid #664a4c; border-radius: .35rem; color: #ffd4cf; overflow-wrap: anywhere; }
.views { border: 0; margin: 1rem 0 .6rem; padding: 0; display: flex; flex-wrap: wrap; gap: .35rem; min-width: 0; }
.views legend { margin-bottom: .3rem; font-size: .74rem; }
.views label { display: inline-grid; position: relative; }
.views input { position: absolute; inset: 0; margin: 0; width: 100%; height: 100%; opacity: 0; cursor: pointer; }
.views span { padding: .36rem .65rem; border-radius: .3rem; border: 1px solid var(--line); color: var(--muted); font-size: .81rem; }
.views input:checked + span { border-color: #4a736e; background: #1c302f; color: var(--accent); }
.views input:focus-visible + span { outline: 2px solid var(--accent); outline-offset: 2px; }
.views input:disabled { cursor: default; }
.views input:disabled + span { opacity: .55; }
figure { --wipe: 50%; margin: 0; }
.stage { display: grid; position: relative; overflow: hidden; border: 1px solid var(--line); border-radius: .35rem; background: #0b1115; }
.stage img { grid-area: 1 / 1; display: none; width: 100%; height: auto; align-self: center; background: #0b1115; }
figure[data-mode="candidate"] .candidate, figure[data-mode="baseline"] .baseline, figure[data-mode="diff"] .diff,
figure[data-mode="wipe"] .candidate, figure[data-mode="wipe"] .baseline { display: block; }
figure[data-mode="wipe"] .baseline { z-index: 1; clip-path: inset(0 calc(100% - var(--wipe)) 0 0); }
.divider { display: none; position: absolute; z-index: 2; inset: 0 auto 0 var(--wipe); width: 2px; background: var(--accent); box-shadow: 0 0 0 1px #0008; pointer-events: none; }
figure[data-mode="wipe"] .divider { display: block; }
.wipe-control { display: none; align-items: center; gap: .6rem; color: var(--muted); font-size: .74rem; }
figure[data-mode="wipe"] .wipe-control { display: grid; grid-template-columns: auto minmax(0, 1fr) auto; }
.wipe-control label { grid-column: 1 / -1; padding-top: .55rem; }
.wipe-control input { width: 100%; margin: 0; min-height: 32px; accent-color: var(--accent); }
.metrics { grid-template-columns: repeat(auto-fit, minmax(7rem, 1fr)); gap: .35rem; }
.metrics div { padding: .55rem .65rem; background: #10181e; border-radius: .3rem; }
.metrics dd { font: 600 .98rem/1.55 ui-monospace, monospace; }
details { margin-top: .85rem; }
summary { cursor: pointer; font-size: .85rem; }
.facts { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 15rem), 1fr)); gap: .6rem; margin-top: .5rem; }
.facts h3 { font-size: .78rem; color: var(--muted); }
pre { overflow: auto; max-height: 24rem; margin: .35rem 0 0; padding: .7rem; border-radius: .3rem; background: #0f171d; }
.description { color: #c5d1d8; font-size: .9rem; margin-top: .65rem; }
.empty { color: var(--muted); padding: 1rem 0 .25rem; }
@media (max-width: 675px) {
  .frame { width: calc(100% - 24px); }
  .report-header { padding-top: 20px; }
  .layout { grid-template-columns: minmax(0, 1fr); gap: 12px; padding-block: 12px; }
  nav ol { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 10rem), 1fr)); }
}
`

const controls = `
(() => {
  const sections = Array.from(document.querySelectorAll('.scene'))
  const links = Array.from(document.querySelectorAll('nav a'))
  function selectScene(event) {
    const selected = sections.find((scene) => '#' + scene.id === location.hash) || sections[0]
    for (const scene of sections) scene.hidden = scene !== selected
    for (const link of links) {
      if (link.getAttribute('href') === '#' + selected?.id) link.setAttribute('aria-current', 'location')
      else link.removeAttribute('aria-current')
    }
    if (event && selected) {
      selected.focus({ preventScroll: true })
      selected.scrollIntoView({ block: 'nearest' })
    }
  }
  window.addEventListener('hashchange', selectScene)
  selectScene()
  for (const scene of sections) {
    const figure = scene.querySelector('figure')
    if (!figure) continue
    for (const radio of scene.querySelectorAll('.views input')) {
      radio.addEventListener('change', () => { figure.dataset.mode = radio.value })
    }
    const slider = figure.querySelector('input')
    slider.addEventListener('input', () => {
      const baseline = slider.valueAsNumber
      figure.style.setProperty('--wipe', baseline + '%')
      slider.setAttribute('aria-valuetext', baseline + '% baseline, ' + (100 - baseline) + '% candidate')
    })
  }
})()
`

export function reportHTML(report) {
  const { scenes = [] } = report
  const counts = { PASS: 0, FAIL: 0, SKIP: 0 }
  for (const scene of scenes) counts[statusOf(scene.status)]++
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src data:; style-src 'unsafe-inline'; script-src 'unsafe-inline'; base-uri 'none'; form-action 'none'">
  <title>PCS Foreman · Visual report</title>
  <style>${styles}</style>
</head>
<body>
  <header class="report-header">
    <div class="frame">
      <div class="title">
        <div><p class="eyebrow">PCS Foreman</p><h1>Visual report</h1></div>
        ${badge(report.status)}
      </div>
      <dl class="versions">
        <div><dt>Baseline / source</dt><dd>${escapeHTML(report.source)}${report.sourceHash ? `<code>${escapeHTML(report.sourceHash)}</code>` : ''}</dd></div>
        <div><dt>Candidate</dt><dd>${escapeHTML(report.candidate)}${report.candidateHash ? `<code>${escapeHTML(report.candidateHash)}</code>` : ''}</dd></div>
      </dl>
      ${report.note ? `<p class="description">${escapeHTML(report.note)}</p>` : ''}
      ${problemList(report.problems)}
    </div>
  </header>
  <main class="frame layout">
    <nav aria-labelledby="scenes-title">
      <h2 id="scenes-title">Scenes</h2>
      <p class="counts">${counts.PASS} passed · ${counts.FAIL} failed · ${counts.SKIP} skipped</p>
      <ol>${scenes.map((scene, index) => `<li><a href="#scene-${index + 1}"><span>${escapeHTML(scene.id)}</span>${badge(scene.status)}</a></li>`).join('')}</ol>
    </nav>
    <div>${scenes.length ? scenes.map(sceneSection).join('') : '<p class="empty">No scenes recorded.</p>'}</div>
  </main>
  <script>${controls}</script>
</body>
</html>`
}
