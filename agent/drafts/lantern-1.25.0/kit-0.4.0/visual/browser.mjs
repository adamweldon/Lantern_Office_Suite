import { spawn, execFile } from 'node:child_process';
import { accessSync, constants, readFileSync, realpathSync, statSync } from 'node:fs';
import { mkdtemp, rm, stat } from 'node:fs/promises';
import { homedir, tmpdir } from 'node:os';
import { delimiter, isAbsolute, join, resolve } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import { pathToFileURL } from 'node:url';

const isWindows = process.platform === 'win32';
const pngSignature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
const stderrLimit = 8192;
const cleanupTimeoutMs = 1000;
const diagnosticBinding = '__pcsForemanVisualDiagnostic';

function executableFile(path) {
  try {
    const info = statSync(path);
    if (!info.isFile() || (isWindows && !path.toLowerCase().endsWith('.exe'))) return null;
    accessSync(path, constants.X_OK);
    // Debian's wrapper can remain after its Chromium installation disappears.
    if (process.platform === 'linux' && info.size < 32_768 && realpathSync(path) === '/usr/bin/chromium') {
      const source = readFileSync(path, 'utf8');
      if (source.includes('APPNAME=chromium') && source.includes('LIBDIR=/usr/lib/$APPNAME')) {
        return executableFile('/usr/lib/chromium/chromium');
      }
    }
    return path;
  } catch {
    return null;
  }
}

function resolveExecutable(name) {
  if (typeof name !== 'string' || !name.trim()) return null;
  if (name.includes('/') || name.includes('\\') || isAbsolute(name)) return executableFile(resolve(name));
  const filename = isWindows && !/\.exe$/i.test(name) ? name + '.exe' : name;
  for (const dir of (process.env.PATH ?? '').split(delimiter).filter(Boolean)) {
    const candidate = executableFile(resolve(dir, filename));
    if (candidate) return candidate;
  }
  return null;
}

export function findBrowser() {
  if (process.env.PCS_BROWSER !== undefined) return resolveExecutable(process.env.PCS_BROWSER);
  const commands = ['google-chrome-stable', 'google-chrome', 'chromium', 'chromium-browser',
    'microsoft-edge-stable', 'microsoft-edge', 'msedge', 'chrome', 'chrome-headless-shell'];
  const locations = [];
  if (process.platform === 'darwin') {
    for (const base of ['/Applications', join(homedir(), 'Applications')]) {
      for (const app of ['Google Chrome', 'Chromium', 'Microsoft Edge', 'Google Chrome for Testing']) {
        locations.push(join(base, app + '.app', 'Contents', 'MacOS', app));
      }
    }
  } else if (isWindows) {
    for (const base of [process.env.ProgramFiles, process.env['ProgramFiles(x86)'], process.env.LOCALAPPDATA]) {
      if (!base) continue;
      locations.push(join(base, 'Google', 'Chrome', 'Application', 'chrome.exe'));
      locations.push(join(base, 'Chromium', 'Application', 'chrome.exe'));
      locations.push(join(base, 'Microsoft', 'Edge', 'Application', 'msedge.exe'));
    }
  } else {
    locations.push('/usr/lib/chromium/chromium', '/opt/google/chrome/chrome',
      '/opt/microsoft/msedge/msedge', '/snap/bin/chromium');
  }
  for (const candidate of [...locations, ...commands]) {
    const executable = resolveExecutable(candidate);
    if (executable) return executable;
  }
  return null;
}

class Connection {
  constructor(input, output) {
    this.input = input;
    this.nextId = 1;
    this.pending = new Map();
    this.sessions = new Map();
    this.parts = [];
    this.failed = null;
    output.on('data', (chunk) => this.receive(chunk));
    output.on('end', () => this.fail(new Error('Browser closed the DevTools pipe.')));
    output.on('error', (error) => this.fail(error));
    input.on('error', (error) => this.fail(error));
  }

  receive(chunk) {
    if (this.failed) return;
    let offset = 0;
    let end = chunk.indexOf(0, offset);
    while (end !== -1) {
      this.parts.push(chunk.subarray(offset, end));
      const frame = Buffer.concat(this.parts).toString('utf8');
      this.parts = [];
      if (frame) {
        try {
          this.dispatch(JSON.parse(frame));
        } catch (error) {
          this.fail(new Error('Invalid browser DevTools message.', { cause: error }));
          return;
        }
      }
      offset = end + 1;
      end = chunk.indexOf(0, offset);
    }
    if (offset < chunk.length) this.parts.push(chunk.subarray(offset));
  }

  dispatch(message) {
    if (message.id !== undefined) {
      const request = this.pending.get(message.id);
      if (!request) return;
      if (message.error) {
        request.finish(new Error(`${request.method}: ${message.error.message}`));
      } else {
        request.finish(null, message.result ?? {});
      }
    } else {
      this.sessions.get(message.sessionId)?.(message);
    }
  }

  fail(error) {
    if (this.failed) return;
    this.failed = error;
    for (const request of this.pending.values()) request.finish(error);
    this.parts = [];
  }

  send(method, params, sessionId, timeoutMs) {
    if (this.failed) return Promise.reject(this.failed);
    const id = this.nextId++;
    const frame = JSON.stringify({ id, method, params, sessionId }) + '\0';
    return new Promise((resolveRequest, rejectRequest) => {
      const timer = setTimeout(() => {
        finish(new Error(`Timed out waiting for ${method}.`));
      }, timeoutMs);
      const finish = (error, result) => {
        this.pending.delete(id);
        clearTimeout(timer);
        if (error) rejectRequest(error);
        else resolveRequest(result);
      };
      this.pending.set(id, { method, finish });
      this.input.write(frame, (error) => {
        if (error) finish(error);
      });
    });
  }
}

function launchBrowser(executable, profile) {
  const args = [
    '--headless',
    '--enable-automation',
    '--remote-debugging-pipe',
    `--user-data-dir=${join(profile, 'profile')}`,
    '--no-first-run',
    '--no-default-browser-check',
    '--disable-background-networking',
    '--disable-component-update',
    '--disable-extensions',
    '--disable-sync',
    // The proxy cannot resolve. Remove its implicit bypass for localhost.
    '--proxy-server=http://pcs-visual.invalid:9',
    '--proxy-bypass-list=<-loopback>',
    '--host-resolver-rules=MAP * ~NOTFOUND',
    '--force-webrtc-ip-handling-policy=disable_non_proxied_udp',
    'about:blank',
  ];
  const env = { ...process.env };
  if (process.platform === 'linux') {
    // Some distro launchers inspect HOME and the XDG directories before starting Chrome.
    env.HOME = profile;
    env.XDG_CONFIG_HOME = join(profile, 'config');
    env.XDG_CACHE_HOME = join(profile, 'cache');
    env.XDG_DATA_HOME = join(profile, 'data');
  }
  return spawn(executable, args, {
    env,
    shell: false,
    windowsHide: true,
    detached: !isWindows,
    stdio: ['ignore', 'ignore', 'pipe', 'pipe', 'pipe'],
  });
}

async function waitForExit(exited, timeoutMs) {
  const timer = new AbortController();
  try {
    return await Promise.race([exited.then(() => true), delay(timeoutMs, false, { signal: timer.signal })]);
  } finally {
    timer.abort();
  }
}

async function terminate(child, signal) {
  if (!child.pid || child.exitCode !== null || child.signalCode !== null) return;
  if (isWindows && process.env.SystemRoot) {
    const file = join(process.env.SystemRoot, 'System32', 'taskkill.exe');
    await new Promise((done) => {
      execFile(file, ['/PID', String(child.pid), '/T', '/F'], {
        timeout: cleanupTimeoutMs,
        windowsHide: true,
      }, done);
    });
  }
  try {
    if (isWindows) child.kill(signal);
    else process.kill(-child.pid, signal);
  } catch (error) {
    if (error.code !== 'ESRCH') throw error;
  }
}

function seededRandom(seed) {
  if (seed === undefined) return '';
  return `
    (() => {
      let state = ${seed >>> 0};
      globalThis.__seed = (next) => { state = next >>> 0; };
      Math.random = () => {
        state = (state + 0x6D2B79F5) >>> 0;
        let value = Math.imul(state ^ (state >>> 15), state | 1);
        value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
        return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
      };
    })();`;
}

const monitorWebGL = `
  (() => {
    const report = globalThis[${JSON.stringify(diagnosticBinding)}];
    for (const Context of [globalThis.WebGLRenderingContext, globalThis.WebGL2RenderingContext]) {
      if (!Context) continue;
      const prototype = Context.prototype;
      for (const [method, valid, status, successful, infoLog, message] of [
        ['compileShader', 'isShader', 'getShaderParameter', 'COMPILE_STATUS',
          'getShaderInfoLog', 'WebGL shader compilation failed'],
        ['linkProgram', 'isProgram', 'getProgramParameter', 'LINK_STATUS',
          'getProgramInfoLog', 'WebGL program linking failed'],
      ]) {
        const descriptor = Object.getOwnPropertyDescriptor(prototype, method);
        if (!descriptor) continue;
        Object.defineProperty(prototype, method, {
          ...descriptor,
          value(...args) {
            const result = Reflect.apply(descriptor.value, this, args);
            const object = args[0];
            if (!this.isContextLost() && this[valid](object) && !this[status](object, this[successful])) {
              const info = this[infoLog](object);
              report(info ? message + ': ' + info.trim() : message);
            }
            return result;
          },
        });
      }
    }
    for (const [event, label] of [
      ['webglcontextcreationerror', 'WebGL context creation failed'],
      ['webglcontextlost', 'WebGL context lost'],
    ]) {
      addEventListener(event, (detail) => {
        report(detail.statusMessage ? label + ': ' + detail.statusMessage : label);
      }, true);
    }
  })();`;

function describeException(details) {
  return details.exception?.description ?? details.exception?.value ?? details.text;
}

function consoleText(args) {
  return args.map((arg) => Object.hasOwn(arg, 'value')
    ? String(arg.value)
    : (arg.description ?? arg.unserializableValue ?? arg.type)).join(' ');
}

function isRenderFailure(text) {
  return /webgl|shader|glsl|\bgl_invalid_\w+|framebuffer/i.test(text) &&
    /\bgl_invalid_\w+|\berror\b|fail|invalid|lost|incomplete|unsupported|not supported/i.test(text);
}

function isLocalRequest(value) {
  try {
    const url = new URL(value);
    if (url.protocol === 'file:') return url.hostname === '';
    if (url.protocol === 'blob:') return url.origin === 'null' || url.origin === 'file://';
    return url.protocol === 'data:' || url.href === 'about:blank';
  } catch {
    return false;
  }
}

async function captureScene(connection, file, scene, browserTimeoutMs) {
  const url = pathToFileURL(resolve(file));
  if (!isLocalRequest(url.href) || !(await stat(file)).isFile()) {
    throw new Error(`Capture requires a local file: ${file}`);
  }

  const timeoutMs = scene.timeoutMs ?? browserTimeoutMs;
  const deadline = performance.now() + timeoutMs;
  const remaining = () => {
    const time = Math.ceil(deadline - performance.now());
    if (time <= 0) throw new Error(`Scene "${scene.id}" exceeded its ${timeoutMs} ms timeout.`);
    return time;
  };
  const send = (method, params, sessionId) => connection.send(method, params, sessionId, remaining());
  const wait = async (duration) => {
    if (duration > 0) await delay(Math.min(duration, remaining()));
  };
  const errors = new Set();
  const loads = new Set();
  const record = (value) => {
    const message = String(value ?? '').trim();
    if (message) errors.add(message);
  };
  let sessionId;
  let interceptionError;
  const context = await send('Target.createBrowserContext', { disposeOnDetach: true });

  try {
    const { targetId } = await send('Target.createTarget', { url: 'about:blank', browserContextId: context.browserContextId });
    ({ sessionId } = await send('Target.attachToTarget', { targetId, flatten: true }));
    const page = (method, params) => send(method, params, sessionId);
    connection.sessions.set(sessionId, ({ method, params }) => {
      if (method === 'Page.lifecycleEvent' && params.name === 'load') {
        loads.add(`${params.frameId}:${params.loaderId}`);
      } else if (method === 'Runtime.exceptionThrown') {
        record(describeException(params.exceptionDetails));
      } else if (method === 'Runtime.consoleAPICalled') {
        const message = consoleText(params.args);
        if (params.type === 'error' || (params.type === 'warning' && isRenderFailure(message))) record(message);
      } else if (method === 'Runtime.bindingCalled' && params.name === diagnosticBinding) {
        record(params.payload);
      } else if (method === 'Log.entryAdded' && isRenderFailure(params.entry.text)) {
        record(params.entry.text);
      } else if (method === 'Fetch.requestPaused') {
        const { requestId, request } = params;
        const action = isLocalRequest(request.url) ? 'Fetch.continueRequest' : 'Fetch.failRequest';
        const options = action === 'Fetch.continueRequest' ? { requestId } : { requestId, errorReason: 'BlockedByClient' };
        Promise.resolve().then(() => page(action, options)).catch((error) => {
          interceptionError ??= error;
        });
      }
    });

    await page('Page.enable');
    await page('Page.setLifecycleEventsEnabled', { enabled: true });
    await page('Runtime.enable');
    await page('Log.enable');
    await page('Network.enable');
    await page('Fetch.enable', { patterns: [{ urlPattern: '*' }] });
    await page('Network.setBlockedURLs', { urls: ['http://*', 'https://*', 'ws://*', 'wss://*', 'ftp://*'] });
    await page('Runtime.addBinding', { name: diagnosticBinding });
    await page('Emulation.setDeviceMetricsOverride', {
      width: scene.width, height: scene.height, deviceScaleFactor: 1, mobile: false,
    });
    await page('Page.addScriptToEvaluateOnNewDocument', {
      source: seededRandom(scene.seed) + monitorWebGL,
    });
    if (scene.init !== undefined) {
      await page('Page.addScriptToEvaluateOnNewDocument', { source: scene.init });
    }

    const navigation = await page('Page.navigate', { url: url.href });
    if (navigation.errorText || navigation.isDownload) {
      throw new Error(`Could not load ${url.href}: ${navigation.errorText ?? 'navigation started a download'}`);
    }
    if (!navigation.loaderId) throw new Error(`No document loaded for ${url.href}.`);
    const loadId = `${navigation.frameId}:${navigation.loaderId}`;
    while (!loads.has(loadId)) {
      if (interceptionError) throw interceptionError;
      await wait(25);
    }

    const evaluate = async (expression, label) => {
      const response = await page('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
      if (response.exceptionDetails) {
        throw new Error(`${label}: ${describeException(response.exceptionDetails)}`);
      }
      return response.result.value;
    };
    const condition = scene.ready === undefined ? 'true' : `Boolean(await (${scene.ready}\n))`;
    const ready = `(async () => document.readyState === 'complete' && ${condition})()`;
    while (!(await evaluate(ready, 'Ready expression failed'))) {
      if (interceptionError) throw interceptionError;
      await wait(25);
    }
    await wait(scene.waitMs ?? 0);
    let facts = null;
    if (scene.setup !== undefined) {
      const expression = `(async () => JSON.stringify((await (${scene.setup}\n)) ?? null))()`;
      const serialized = await evaluate(expression, 'Setup expression failed');
      if (serialized !== undefined) facts = JSON.parse(serialized);
    }
    await wait(scene.settleMs ?? 0);
    if (interceptionError) throw interceptionError;
    const options = { format: 'png', fromSurface: true };
    if (scene.clip) {
      const [x, y, width, height] = scene.clip;
      options.clip = { x, y, width, height, scale: 1 };
    }
    const result = await page('Page.captureScreenshot', options);
    const png = Buffer.from(result.data ?? '', 'base64');
    if (!png.subarray(0, pngSignature.length).equals(pngSignature)) {
      throw new Error('Browser returned an invalid PNG screenshot.');
    }
    return { png, errors: [...errors], facts };
  } catch (error) {
    throw new Error(`Scene "${scene.id}" on ${file}: ${error.message}`, { cause: error });
  } finally {
    connection.sessions.delete(sessionId);
    await connection.send('Target.disposeBrowserContext', context, undefined, cleanupTimeoutMs).catch(() => {});
  }
}

export async function openBrowser({ executable, timeoutMs = 15_000 } = {}) {
  const browserPath = executable === undefined ? findBrowser() : resolveExecutable(executable);
  if (!browserPath) {
    const override = executable ?? process.env.PCS_BROWSER;
    throw new Error(override === undefined
      ? 'No installed Chrome, Chromium, or Edge executable found. Set PCS_BROWSER to its path.'
      : `Browser executable is unavailable: ${override}`);
  }
  const profile = await mkdtemp(join(tmpdir(), 'pcs-visual-'));
  let child;
  let connection;
  let stopped;
  let stderr = '';
  let closing;

  const close = () => closing ??= (async () => {
    try {
      if (!child) return;
      const stoppedGracefully = await waitForExit(Promise.all([
        stopped,
        connection.send('Browser.close', {}, undefined, cleanupTimeoutMs).catch(() => {}),
      ]), cleanupTimeoutMs);
      if (!stoppedGracefully && !await waitForExit(stopped, 1)) {
        await terminate(child, 'SIGTERM');
        if (!await waitForExit(stopped, cleanupTimeoutMs)) {
          await terminate(child, 'SIGKILL');
          await waitForExit(stopped, cleanupTimeoutMs);
        }
      }
    } finally {
      for (const stream of child?.stdio ?? []) stream?.destroy();
      child?.unref();
      await rm(profile, { recursive: true, force: true, maxRetries: 3, retryDelay: 100 });
    }
  })();

  try {
    child = launchBrowser(browserPath, profile);
    connection = new Connection(child.stdio[3], child.stdio[4]);
    child.stderr.setEncoding('utf8').on('data', (chunk) => {
      stderr = (stderr + chunk).slice(-stderrLimit);
    });
    stopped = new Promise((done) => child.once('close', done));
    child.on('error', (error) => connection.fail(error));
    child.on('exit', (code, signal) => {
      connection.fail(new Error(`Browser exited (${signal ?? code}).`));
    });
    await connection.send('Browser.getVersion', {}, undefined, timeoutMs);
  } catch (error) {
    await close().catch(() => {});
    const details = stderr.trim();
    throw new Error(`Could not start ${browserPath}: ${error.message}${details ? '\n' + details : ''}`, { cause: error });
  }

  return {
    capture(file, scene) {
      if (closing) return Promise.reject(new Error('Browser is closed.'));
      return captureScene(connection, file, scene, timeoutMs);
    },
    close,
  };
}
