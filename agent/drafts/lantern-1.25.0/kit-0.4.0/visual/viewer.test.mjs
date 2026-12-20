import assert from 'node:assert/strict'
import { test } from 'node:test'
import { runInNewContext } from 'node:vm'
import { reportHTML } from './viewer.mjs'

const pixel = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAIAAACQd1PeAAAADElEQVR4nGNQs40EAAFJAL2re4roAAAAAElFTkSuQmCC'

const makeReport = (scenes = [], fields = {}) => ({
  status: 'FAIL',
  source: 'base.html',
  candidate: 'new.html',
  sourceHash: 'abcdef',
  candidateHash: '012345',
  problems: ['Run issue'],
  scenes,
  ...fields,
})

test('renders distinct outcomes, locally embedded images, metrics and recorded facts', () => {
  const html = reportHTML(makeReport([
    { id: 'Arena', status: 'FAIL', driver: 'node', owner: 'Arena team', problems: ['Image changed'], base: pixel, actual: pixel, diff: pixel,
      stats: { changedRatio: .025, mae: 2.125, changedPixels: 12, samples: 480, baseStdDev: 6, candidateStdDev: 7 },
      baseFacts: { mode: 'a' }, facts: { mode: 'b' } },
    { id: 'HUD', status: 'SKIP', driver: 'browser', problems: ['Unavailable'] },
    { id: 'Player', status: 'PASS', driver: 'node', problems: [], actual: pixel },
  ]))
  assert.match(html, /1 passed · 1 failed · 1 skipped/)
  assert.match(html, /href="#scene-2"/)
  assert.match(html, /Arena team/)
  assert.match(html, /Run issue/)
  assert.match(html, /Image changed/)
  assert.match(html, /Unavailable/)
  assert.match(html, /No images available for this scene/)
  assert.match(html, /<code>abcdef<\/code>/)
  assert.match(html, /<dd>2.5%<\/dd>/)
  assert.match(html, /<dd>2.125<\/dd>/)
  assert.match(html, /&quot;mode&quot;: &quot;a&quot;/)
  assert.match(html, /&quot;mode&quot;: &quot;b&quot;/)
  assert.equal(html.match(/src="data:image\/png;base64,/g)?.length, 4)
  assert.match(html, /value="wipe" checked/)
  assert.match(html, /value="diff" disabled/)
  assert.match(html, /value="candidate" checked/)
  assert.doesNotMatch(html, /<(script|link)[^>]+(?:src|href)=/)
})

test('escapes report text in every context and ignores invalid image data', () => {
  const attack = '</script><script>alert("run")</script><img src=x onerror=alert(1)>'
  const scene = { id: attack, status: attack, driver: attack, owner: attack, problems: [attack], facts: attack, base: attack }
  const html = reportHTML(makeReport([scene], {
    status: attack, source: attack, candidate: attack, sourceHash: attack, candidateHash: attack, problems: [attack],
  }))
  assert.doesNotMatch(html, /<script>alert|<img src=x/)
  assert.match(html, /&lt;script&gt;alert\(&quot;run&quot;\)&lt;\/script&gt;/)
  assert.equal(html.match(/<script>/g)?.length, 1)
  assert.equal(html.match(/<img /g)?.length, undefined)
  assert.match(html, /class="badge skip">SKIP/)
  assert.match(html, /No images available/)
})

test('runs offline navigation, available views and wipe controls', () => {
  const html = reportHTML(makeReport([
    { id: 'Arena', status: 'PASS', driver: 'node', base: pixel, actual: pixel, diff: pixel },
    { id: 'HUD', status: 'SKIP', driver: 'browser' },
  ]))
  const createElement = (properties = {}) => ({
    events: {},
    attributes: {},
    addEventListener(type, callback) { this.events[type] = callback },
    setAttribute(name, value) { this.attributes[name] = value },
    getAttribute(name) { return this.attributes[name] },
    removeAttribute(name) { delete this.attributes[name] },
    ...properties,
  })
  const range = createElement({ valueAsNumber: 25 })
  const radio = createElement({ value: 'diff' })
  const figure = { querySelector: () => range, dataset: {}, style: { setProperty(name, value) { this[name] = value } } }
  const sections = [
    { id: 'scene-1', querySelector: () => figure, querySelectorAll: () => [radio] },
    { id: 'scene-2', querySelector: () => null, focus() { this.focused = true }, scrollIntoView() { this.scrolled = true } },
  ]
  const links = sections.map(({ id }) => createElement({ attributes: { href: `#${id}` } }))
  const document = { querySelectorAll: (selector) => selector === '.scene' ? sections : links }
  const location = { hash: '' }
  const window = createElement()
  runInNewContext(html.match(/<script>([\s\S]*)<\/script>/)[1], { location, document, window })

  assert.equal(sections[0].hidden, false)
  assert.equal(links[0].getAttribute('aria-current'), 'location')
  radio.events.change()
  assert.equal(figure.dataset.mode, 'diff')
  range.events.input()
  assert.equal(figure.style['--wipe'], '25%')
  assert.equal(range.getAttribute('aria-valuetext'), '25% baseline, 75% candidate')

  location.hash = '#scene-2'
  window.events.hashchange({})
  assert.equal(sections[0].hidden, true)
  assert.equal(sections[1].hidden, false)
  assert.equal(sections[1].focused, true)
  assert.equal(sections[1].scrolled, true)
  assert.equal(links[0].getAttribute('aria-current'), undefined)
  assert.equal(links[1].getAttribute('aria-current'), 'location')
})

test('renders the empty-report state', () => {
  const html = reportHTML(makeReport([], { status: 'SKIP' }))
  assert.match(html, /0 passed · 0 failed · 0 skipped/)
  assert.match(html, /No scenes recorded/)
})
