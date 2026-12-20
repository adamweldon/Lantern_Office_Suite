import assert from 'node:assert/strict';
import { access, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { findBrowser, openBrowser } from './browser.mjs';

const mock = String.raw`
import { appendFileSync } from 'node:fs';
import { Socket } from 'node:net';
import { basename } from 'node:path';
import { createContext, runInContext } from 'node:vm';
import { fileURLToPath } from 'node:url';

const [traceFile, mode, ...flags] = process.argv.slice(2);
const trace = (entry) => appendFileSync(traceFile, JSON.stringify(entry) + '\n');
trace({ flags });
if (mode === 'fail') {
  process.stderr.write('Chromium test startup failure\n');
  process.exitCode = 42;
} else {
  const input = new Socket({ fd: 3, readable: true, writable: false });
  const output = new Socket({ fd: 4, readable: false, writable: true });
  const scenes = new Map();
  let nextContext = 0;
  let incoming = '';
  const send = (message) => output.write(JSON.stringify(message) + '\0');
  const event = (sessionId, method, params) => send({ sessionId, method, params });
  const fakeWebGL = class {
    isContextLost() { return false; }
    isShader() { return true; }
    isProgram() { return true; }
    compileShader() {}
    linkProgram() {}
    getShaderParameter() { return false; }
    getProgramParameter() { return false; }
    getShaderInfoLog() { return 'shader won’t compile'; }
    getProgramInfoLog() { return ''; }
  };

  async function request(message) {
    const { id, method, params, sessionId } = message;
    trace({ method, params, sessionId, time: Date.now() });
    const reply = (result = {}) => send({ id, result });
    const page = scenes.get(sessionId);
    switch (method) {
      case 'Browser.getVersion': {
        if (mode === 'timeout') return;
        if (mode === 'invalid-transport') {
          output.write('not json\0');
          return;
        }
        const version = Buffer.from(JSON.stringify({ id, result: { product: 'Fake Chrome ☃' } }) + '\0');
        const split = version.indexOf(Buffer.from('☃')) + 1;
        output.write(version.subarray(0, split));
        setTimeout(() => output.write(version.subarray(split)), 10);
        return;
      }
      case 'Target.createBrowserContext':
        nextContext++;
        reply({ browserContextId: String(nextContext) });
        return;
      case 'Target.createTarget':
        reply({ targetId: params.browserContextId });
        return;
      case 'Target.attachToTarget': {
        scenes.set(params.targetId, { scripts: [] });
        reply({ sessionId: params.targetId });
        return;
      }
      case 'Runtime.addBinding':
        page.binding = params.name;
        break;
      case 'Page.addScriptToEvaluateOnNewDocument':
        page.scripts.push(params.source);
        break;
      case 'Page.navigate': {
        const filename = basename(fileURLToPath(params.url));
        if (filename === 'missing-load.html') {
          send({ id, error: { message: 'injected navigation error' } });
          return;
        }
        const frameId = 'navigation';
        const loaderId = 'loader' + sessionId;
        const errors = { type: 'error', args: [{ type: 'string', value: 'repeated error café' }] };
        let readinessChecks = 0;
        const context = createContext({
          document: { readyState: 'loading' },
          testReady: () => ++readinessChecks > 1,
          addEventListener() {},
          WebGLRenderingContext: fakeWebGL,
          [page.binding]: (payload) => event(sessionId, 'Runtime.bindingCalled', { name: page.binding, payload }),
        });
        page.context = context;
        for (const script of page.scripts) runInContext(script, context);
        runInContext('new WebGLRenderingContext().compileShader({});', context);
        event(sessionId, 'Fetch.requestPaused', { requestId: 'local', request: { url: params.url } });
        event(sessionId, 'Fetch.requestPaused', { requestId: 'remote', request: { url: 'http://127.0.0.1:8080/style.css' } });
        event(sessionId, 'Runtime.consoleAPICalled', errors);
        event(sessionId, 'Runtime.consoleAPICalled', errors);
        event(sessionId, 'Runtime.exceptionThrown', { exceptionDetails: { text: 'Uncaught error' } });
        event(sessionId, 'Log.entryAdded', { entry: { text: 'WebGL framebuffer incomplete' } });
        event(sessionId, 'Page.lifecycleEvent', { name: 'load', frameId: 'initial-blank', loaderId });
        reply({ frameId, loaderId });
        if (filename === 'never-load.html') return;
        setTimeout(() => {
          context.document.readyState = 'complete';
          event(sessionId, 'Page.lifecycleEvent', { name: 'load', frameId, loaderId });
        }, 10);
        return;
      }
      case 'Runtime.evaluate': {
        try {
          const value = await runInContext(params.expression, page.context);
          reply({ result: { type: typeof value, value } });
        } catch (error) {
          reply({ exceptionDetails: { text: error.message, exception: { description: error.message } } });
        }
        return;
      }
      case 'Page.captureScreenshot':
        reply({ data: 'iVBORw0KGgo=' });
        return;
      case 'Target.disposeBrowserContext':
        scenes.delete(params.browserContextId);
        break;
      case 'Browser.close':
        reply();
        output.end(() => process.exit(0));
        return;
    }
    reply();
  }

  input.setEncoding('utf8').on('data', (chunk) => {
    incoming += chunk;
    let end = incoming.indexOf('\0');
    while (end !== -1) {
      const message = JSON.parse(incoming.slice(0, end));
      incoming = incoming.slice(end + 1);
      void request(message);
      end = incoming.indexOf('\0');
    }
  });
}
`;

function quoteShell(value) {
  return "'" + value.replaceAll("'", "'\"'\"'") + "'";
}

async function fixture(t, mode = 'capture') {
  const directory = await mkdtemp(join(tmpdir(), 'pcs-browser-test-'));
  t.after(() => rm(directory, { recursive: true, force: true }));
  const executable = join(directory, "browser with 'space'");
  const mockPath = join(directory, 'mock.mjs');
  const tracePath = join(directory, 'trace.jsonl');
  await writeFile(mockPath, mock);
  const command = [process.execPath, mockPath, tracePath, mode].map(quoteShell).join(' ');
  await writeFile(executable, '#!/bin/sh\nexec ' + command + ' "$@"\n', { mode: 0o700 });
  return {
    executable,
    async page(name = 'local ünicode#.html') {
      const file = join(directory, name);
      await writeFile(file, '<!DOCTYPE html><title>Local</title>');
      return file;
    },
    async trace() {
      return (await readFile(tracePath, 'utf8')).trim().split('\n').map(JSON.parse);
    },
  };
}

const needsShell = process.platform === 'win32' ? 'mock Chromium uses a POSIX launcher' : false;
const scene = { id: 'mock', width: 640, height: 480 };

test('findBrowser honors PCS_BROWSER and rejects a missing executable', async () => {
  const old = process.env.PCS_BROWSER;
  try {
    process.env.PCS_BROWSER = join(tmpdir(), 'pcs-browser-definitely-missing', 'chrome.exe');
    assert.equal(findBrowser(), null);
    await assert.rejects(openBrowser(), /Browser executable is unavailable/);

    if (process.platform !== 'win32' || process.execPath.endsWith('.exe')) {
      process.env.PCS_BROWSER = process.execPath;
      assert.equal(findBrowser(), process.execPath);
    }
  } finally {
    if (old === undefined) delete process.env.PCS_BROWSER;
    else process.env.PCS_BROWSER = old;
  }
});

test('captures isolated scenes and cleans up the browser profile', { skip: needsShell }, async (t) => {
  const files = await fixture(t);
  const browser = await openBrowser({ executable: files.executable });
  t.after(() => browser.close());
  const file = await files.page();
  const spec = {
    ...scene,
    ready: 'testReady()',
    init: 'globalThis.initial = Math.random();',
    setup: '(async () => { __seed(821); return [initial, Math.random(), 7]; })()',
    seed: 821,
    waitMs: 20,
    settleMs: 20,
    clip: [2, 3, 4, 5],
  };
  const first = await browser.capture(file, spec);
  const second = await browser.capture(file, { ...spec, waitMs: 0, settleMs: 0 });
  assert.deepEqual(first.facts, second.facts);
  assert.equal(typeof first.facts[0], 'number');
  assert.equal(first.facts[0], first.facts[1]);
  assert.equal(first.facts[2], 7);
  assert.equal(first.png.toString('base64'), 'iVBORw0KGgo=');
  assert.ok(first.errors.includes('Uncaught error'));
  assert.ok(first.errors.includes('WebGL framebuffer incomplete'));
  assert.ok(first.errors.includes('WebGL shader compilation failed: shader won’t compile'));
  assert.equal(first.errors.filter((error) => error === 'repeated error café').length, 1);
  assert.equal((await browser.capture(file, { ...scene, setup: 'undefined' })).facts, null);
  assert.equal((await browser.capture(file, { ...scene, setup: '"a string"' })).facts, 'a string');

  const trace = await files.trace();
  const { flags } = trace[0];
  assert.ok(flags.includes('--remote-debugging-pipe'));
  assert.ok(flags.includes('--headless'));
  assert.ok(flags.includes('--enable-automation'));
  assert.ok(!flags.some((flag) => /remote-debugging-port|no-sandbox|unsafe-swiftshader|disable-web-security|disable-gpu/.test(flag)));
  const profile = flags.find((flag) => flag.startsWith('--user-data-dir=')).slice('--user-data-dir='.length);
  assert.equal(trace.filter((event) => event.method === 'Target.createBrowserContext').length, 4);
  const session = trace.filter((event) => event.sessionId === '1');
  assert.deepEqual(session.find((event) => event.method === 'Fetch.failRequest').params, {
    requestId: 'remote', errorReason: 'BlockedByClient',
  });
  assert.deepEqual(session.find((event) => event.method === 'Fetch.continueRequest').params, { requestId: 'local' });
  const evaluates = session.filter((event) => event.method === 'Runtime.evaluate');
  assert.equal(evaluates.length, 3);
  assert.ok(evaluates[2].time - evaluates[1].time >= 18);
  const screenshot = session.find((event) => event.method === 'Page.captureScreenshot');
  assert.ok(screenshot.time - evaluates[2].time >= 18);
  assert.deepEqual(screenshot.params.clip, { x: 2, y: 3, width: 4, height: 5, scale: 1 });
  await browser.close();
  await browser.close();
  assert.equal((await files.trace()).filter((event) => event.method === 'Browser.close').length, 1);
  await assert.rejects(access(join(profile, '..')), { code: 'ENOENT' });
  await assert.rejects(browser.capture(file, scene), /Browser is closed/);
});

test('rejects startup process and transport failures with context', { skip: needsShell }, async (t) => {
  const failed = await fixture(t, 'fail');
  await assert.rejects(openBrowser({ executable: failed.executable }), /Chromium test startup failure/);

  const invalid = await fixture(t, 'invalid-transport');
  await assert.rejects(openBrowser({ executable: invalid.executable }), /Invalid browser DevTools message/);

  const timedOut = await fixture(t, 'timeout');
  await assert.rejects(openBrowser({ executable: timedOut.executable, timeoutMs: 300 }), /Timed out waiting for Browser.getVersion/);
});

test('navigation, setup and readiness timeouts dispose the scene and permit a retry', { skip: needsShell }, async (t) => {
  const files = await fixture(t);
  const browser = await openBrowser({ executable: files.executable });
  t.after(() => browser.close());
  const broken = await files.page('missing-load.html');
  const waiting = await files.page('never-load.html');
  const local = await files.page();
  await assert.rejects(browser.capture(broken, scene), /injected navigation error/);
  await assert.rejects(browser.capture(waiting, { ...scene, timeoutMs: 150 }), /exceeded its 150 ms timeout/);
  await assert.rejects(browser.capture(local, { ...scene, setup: 'JSON.parse("bad")' }), /Setup expression failed/);
  await assert.rejects(browser.capture(local, { ...scene, ready: 'false', timeoutMs: 150 }), /exceeded its 150 ms timeout/);
  assert.equal((await browser.capture(local, { ...scene, setup: '1' })).facts, 1);
  assert.equal((await files.trace()).filter((entry) => entry.method === 'Target.disposeBrowserContext').length, 5);
});
