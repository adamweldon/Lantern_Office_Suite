import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { runVisual,visualFingerprint,validateChanges } from './index.mjs';
import { encodePNG } from './pixels.mjs';

function setup(t) {
  const dir=fs.mkdtempSync(join(tmpdir(),'pcs-view-'));
  t.after(()=>fs.rmSync(dir,{recursive:true,force:true}));
  const project=join(dir,'foreman.visual');
  fs.mkdirSync(project);
  const adapter=join(project,'render.mjs');
  fs.writeFileSync(adapter,`
    import {readFileSync} from 'node:fs';
    export function render({file,scene:{width,height}}) {
      const val=readFileSync(file,'utf8');
      if(val==='hang')while(true){}
      if(val==='exit')process.exit(0);
      if(val==='crash')throw Error('renderer failed');
      const rgb=val==='change'?125:172;
      return {width,height,data:new Uint8Array([0,0,0,255,rgb,150,180,255]),
        facts:{__fail:val==='probe'?['missing mesh']:[]}};
    }`);
  const source=join(dir,'before.js'),candidate=join(dir,'after.js');
  fs.writeFileSync(source,'same');fs.writeFileSync(candidate,'same');
  const scene={id:'model',driver:'node',adapter:'render.mjs',width:2,height:1,modules:['MODEL']};
  const config={scenes:[scene]};
  const run=(extra={})=>runVisual({dir,source,candidate,config,...extra});
  return {source,candidate,adapter,dir,config,scene,run};
}

test('pinned references survive source drift, require review for replacement and detect damaged bytes',async t=>{
  const {source,candidate,dir,config,scene,run}=setup(t);
  const prev=visualFingerprint(dir,config);
  assert.equal((await run({record:true})).recorded,1);
  assert.notEqual(visualFingerprint(dir,config),prev);
  assert.equal((await run({record:true})).status,'FAIL');
  fs.writeFileSync(source,'change');fs.writeFileSync(candidate,'change');
  const result=await run({plan:{orders:[{id:'paint',owns:['MODEL']}]}});
  assert.equal(result.status,'FAIL');
  assert.equal(result.scenes[0].owner,'paint');
  assert.equal(result.scenes[0].reference,'approved');
  assert.equal((await run({usePins:false})).status,'PASS');
  const plan={expect:{visualChanges:{model:{minChanged:0.4,maxChanged:0.55,maxMAE:6}}}};
  assert.equal((await run({plan})).status,'PASS');
  fs.writeFileSync(candidate,'same');
  assert.equal((await run({plan})).status,'FAIL');
  scene.seed=9;
  assert.match((await run()).scenes[0].problems[0],/recipe/);
  delete scene.seed;
  const f=join(dir,'foreman.visual','baselines','model.json'), ref=JSON.parse(fs.readFileSync(f));
  ref.png=ref.png.slice(10);fs.writeFileSync(f,JSON.stringify(ref));
  assert.match((await run()).scenes[0].problems[0],/damaged PNG/);
});

test('time limits, exits, probe failures and crashes all fail closed',async t=>{
  const {run,scene,candidate}=setup(t);
  for (const [v,message] of [['probe',/missing mesh/],['exit',/exited/],['crash',/renderer failed/],['hang',/timeout/]]) {
    if(v==='hang')scene.timeoutMs=400;
    fs.writeFileSync(candidate,v);
    const r=await run();
    assert.equal(r.status,'FAIL');
    assert.match(r.scenes[0].problems.join(' '),message);
  }
});

test('required browser never silently skips and partial coverage stays visible',async t=>{
  const prior=process.env.PCS_BROWSER;
  process.env.PCS_BROWSER='';
  t.after(()=>{if(prior===undefined)delete process.env.PCS_BROWSER;else process.env.PCS_BROWSER=prior;});
  const {config,run}=setup(t);
  config.scenes.push({id:'web',driver:'browser',required:false});
  assert.deepEqual((await run()).counts,{passed:1,failed:0,skipped:1});
  assert.equal((await run({selection:'web'})).status,'SKIP');
  assert.equal((await run({requireBrowser:true})).status,'FAIL');
  assert.equal((await run({record:true})).status,'FAIL');
  assert.equal((await run({selection:'model',record:true})).recorded,1);
  config.scenes[1].required=true;
  assert.equal((await run()).status,'FAIL');
});

test('recipe errors and unbounded plan exceptions cannot disable checks',async t=>{
  const {config,run,scene,dir}=setup(t);
  assert.throws(()=>validateChanges(config,{model:{threshold:255}}));
  assert.throws(()=>validateChanges(config,{unknown:{maxChanged:1}}));
  await assert.rejects(run({selection:'bogus'}));
  scene.id='../model';await assert.rejects(run());
  scene.id='model';scene.adapter='../render.mjs';assert.throws(()=>visualFingerprint(dir,config));
  scene.adapter='render.mjs';scene.compare={maximumChanged:1};await assert.rejects(run());
});

test('PNG comparison emits standalone heatmaps, image-free JSON and a portable viewer',async t=>{
  const {run,dir,source,candidate}=setup(t);
  const image=last=>encodePNG({width:2,height:1,data:new Uint8Array([0,0,0,255,last,150,180,255])});
  fs.writeFileSync(source,image(160));fs.writeFileSync(candidate,image(10));
  const result=await run({config:{scenes:[{id:'input',driver:'png'}]}});
  assert.equal(result.status,'FAIL');assert.equal(result.scenes[0].stats.changedPixels,1);
  const folder=join(dir,'.foreman','visual','manual');
  assert.ok(fs.existsSync(join(folder,result.scenes[0].files.diff)));
  assert.ok(!fs.readFileSync(join(folder,'report.json'),'utf8').includes('iVBOR'));
  assert.ok(fs.readFileSync(join(folder,'report.html'),'utf8').includes('data:image/png;base64,iVBOR'));
});
