import assert from 'node:assert/strict';
import test from 'node:test';
import { runInNewContext } from 'node:vm';
import { browserCompareSource, compareFrames, decodePNG, encodePNG } from './pixels.mjs';
import { visualPanel } from './panel.mjs';

const frame = data => ({ width: 2, height: 1, data: Uint8Array.from(data) });
const base = frame([20, 40, 60, 255, 80, 100, 120, 255]);
const candidate = frame([20, 40, 60, 255, 255, 100, 120, 255]);

test('embedded browser comparison uses the same metrics and diff bytes as Node', () => {
  const options = { threshold: 10, masks: [[0, 0, 1, 1]] };
  const browserCompare = runInNewContext(browserCompareSource(), { Uint8Array });
  const result = browserCompare(base, candidate, options);
  assert.deepEqual(JSON.parse(JSON.stringify(result)), JSON.parse(JSON.stringify(compareFrames(base, candidate, options))));
});

test('standalone panel takes local PNGs and displays the metrics and diff', async () => {
  class Element {
    constructor(tag) {
      this.tag = tag;
      this.children = [];
      this.events = {};
    }
    append(...children) { this.children.push(...children); }
    appendChild(node) { this.append(node); }
    setAttribute(key, value) { this[key] = value; }
    replaceChildren() { this.children = []; }
    addEventListener(event, handler) { this.events[event] = handler; }
    get valueAsNumber() { return Number(this.value); }
    getContext() {
      return {
        drawImage: bitmap => { this.pixels = bitmap.data; },
        getImageData: () => ({ data: this.pixels }),
        putImageData: image => { this.pixels = image.data; },
      };
    }
    find(tag) {
      return this.children.flatMap(child => [
        ...(child.tag === tag ? [child] : []), ...child.find(tag),
      ]);
    }
  }

  const main = new Element('main');
  const window = {};
  let closedBitmaps = 0;
  const source = `(${visualPanel.toString()})(main, ${browserCompareSource()});`;
  assert.doesNotMatch(source, /<\/script/i);
  runInNewContext(source, {
    document: { createElement: tag => new Element(tag) },
    window, main, Uint8Array,
    ImageData: class { constructor(data) { this.data = data; } },
    createImageBitmap: async file => ({
      ...decodePNG(new Uint8Array(await file.arrayBuffer())),
      close() { closedBitmaps++; },
    }),
  });
  assert.equal(main.find('summary')[0].textContent, 'Compare two screenshots offline');
  assert.equal(typeof window.PCSVisual.compareFrames, 'function');
  const [form] = main.find('form');
  const [baselineField, candidateField] = form.find('input');
  baselineField.files = [new Blob([encodePNG(base)])];
  candidateField.files = [new Blob([encodePNG(candidate)])];
  await form.events.submit({ preventDefault() {} });
  assert.equal(form.find('output')[0].textContent, 'Comparison failed.');
  assert.equal(form.find('fieldset')[0].disabled, false);
  assert.match(form.find('p')[0].textContent, /1 of 2 pixels changed \(50\.000%\)/);
  assert.equal(closedBitmaps, 2);
  assert.deepEqual([...form.find('canvas')[2].pixels], [...compareFrames(base, candidate).diff.data]);
  candidateField.files = [new Blob(['invalid'])];
  await form.events.submit({ preventDefault() {} });
  assert.match(form.find('output')[0].textContent, /candidate file needs a valid PNG header/);
  assert.equal(form.find('p')[0].hidden, true);
});
