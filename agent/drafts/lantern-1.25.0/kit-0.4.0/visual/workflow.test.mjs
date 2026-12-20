import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { cpSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import test from 'node:test';

const cli = fileURLToPath(new URL('../foreman.mjs', import.meta.url));
const example = new URL('../examples/visual-demo/', import.meta.url);

test('visual checks withhold pixel drift and publish the corrected wave', t => {
  const dir = mkdtempSync(join(tmpdir(), 'foreman-visual-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  cpSync(example, dir, { recursive: true });

  function foreman(expectedStatus, ...args) {
    const result = spawnSync(process.execPath, [cli, ...args], {
      cwd: dir,
      encoding: 'utf8',
      env: { ...process.env, PCS_BROWSER: '' },
      timeout: 10_000,
    });
    if (result.error) throw result.error;
    const output = result.stdout + result.stderr;
    assert.equal(result.status, expectedStatus, `foreman ${args.join(' ')}\n${output}`);
    return output;
  }

  const read = file => readFileSync(join(dir, file), 'utf8');
  const readJSON = file => JSON.parse(read(file));
  const report = label => readJSON(`.foreman/visual/${label}/report.json`);
  const state = () => readJSON('.foreman/state.json');
  const files = () => readdirSync(dir).filter(name => /^ridge_merged_\d+\.html$/.test(name));

  const original = read('ridge.html');
  foreman(0, 'init', 'ridge.html', '--no-smoke');
  assert.equal(report('baseline').status, 'PASS');
  foreman(0, 'plan', 'orders.json');
  foreman(0, 'start', '--no-smoke');

  const owned = '.foreman/work/name-radius/owned/RIDGE.html';
  const module = read(owned);
  const drift = module.replace('const SKY_TOP = [34, 38, 84];', 'const SKY_TOP = [78, 38, 84];');
  assert.notEqual(drift, module);
  writeFileSync(join(dir, owned), drift);

  foreman(1, 'check', 'name-radius', '--visual');
  assert.equal(report('worker-name-radius').status, 'FAIL');
  assert.match(foreman(1, 'integrate', '--no-smoke'), /Output withheld/);
  const failed = report('wave-1');
  assert.equal(failed.status, 'FAIL');
  assert.equal(failed.scenes[0].id, 'ridge');
  assert.ok(failed.scenes[0].stats.changedPixels > 0);
  assert.equal(state().visualTripped, true);
  assert.deepEqual(state().accepted, []);
  assert.equal(state().done, false);
  assert.deepEqual(files(), []);

  const refactor = module
    .replace('const SUN = [255, 222, 156];', 'const SUN = [255, 222, 156];\nconst SUN_RADIUS = 0.101;')
    .replace('sunDistance < 0.101', 'sunDistance < SUN_RADIUS');
  assert.notEqual(refactor, module);
  writeFileSync(join(dir, owned), refactor);

  foreman(0, 'check', 'name-radius', '--visual');
  assert.equal(report('worker-name-radius').status, 'PASS');
  assert.match(foreman(0, 'integrate', '--no-smoke'), /DONE/);
  const passed = report('wave-1');
  assert.equal(passed.status, 'PASS');
  assert.equal(passed.scenes[0].stats.changedPixels, 0);
  assert.equal(state().done, true);
  assert.equal(state().visualTripped, false);
  assert.deepEqual(state().accepted, ['name-radius']);
  assert.deepEqual(files(), [state().output]);
  assert.match(read(state().output), /sunDistance < SUN_RADIUS/);
  assert.equal(read('ridge.html'), original);
});
