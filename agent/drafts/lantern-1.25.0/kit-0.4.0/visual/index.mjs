// The same runner powers init, start, check, integrate and standalone comparisons.
import fs from 'node:fs';
import path from 'node:path';
import { Worker } from 'node:worker_threads';
import { createHash, randomUUID } from 'node:crypto';
import { compareFrames, decodePNG, encodePNG } from './pixels.mjs';
import { findBrowser, openBrowser } from './browser.mjs';
import { reportHTML } from './viewer.mjs';

const digest = data => createHash('sha256').update(data).digest('hex');
const fileHash = f => digest(fs.readFileSync(f));
const readJSON = f => JSON.parse(fs.readFileSync(f, 'utf8'));
const validName = s => typeof s === 'string' && /^[a-zA-Z0-9][a-zA-Z0-9_-]{0,79}$/.test(s);
const object = x => x && typeof x === 'object' && !Array.isArray(x);
const setupDir = dir => path.join(dir, 'foreman.visual');
const pinPath = (dir,id) => path.join(setupDir(dir),'baselines',id+'.json');
const fail = m => {throw Error(m)};
const positive = (x,max,name) => { if (!Number.isInteger(x) || x < 1 || x > max) fail(name+' must be an integer from 1 to '+max); };
const writeJSON = (p,data) => {
  fs.mkdirSync(path.dirname(p), {recursive:true});
  const temp = p + '.' + randomUUID() + '.tmp';
  try {fs.writeFileSync(temp,JSON.stringify(data,null,2)+'\n');fs.renameSync(temp,p);}
  finally {fs.rmSync(temp,{force:true});}
};
function local(dir,name) {
  if (typeof name !== 'string' || !/^[\w-][\w.-]*\.m?js$/.test(name)) fail('Use a .js or .mjs filename inside foreman.visual/');
  const f = path.join(setupDir(dir),name);
  if (!fs.lstatSync(f).isFile() || fs.lstatSync(setupDir(dir)).isSymbolicLink()) fail('Expected a regular project adapter file');
  return f;
}
function adapterFrame(adapter, file, scene) {
  return new Promise((resolve,reject) => {
    const worker = new Worker(new URL('./render.mjs',import.meta.url),{
      workerData:{adapter,file,scene},stdout:true,stderr:true,execArgv:[],resourceLimits:{maxOldGenerationSizeMb:512}
    });
    worker.stdout.resume();worker.stderr.resume();
    const timer = setTimeout(()=> finish(reject,new Error('Adapter timeout after '+scene.timeoutMs+' ms')),scene.timeoutMs);
    let done = false;
    function finish(cb,value){
      if (done) return;
      done=true; clearTimeout(timer); worker.terminate().catch(()=>{}); cb(value);
    }
    worker.once('message',x=>finish(resolve,x));
    worker.once('error',e=>finish(reject,e));
    worker.once('exit',code=>finish(reject,new Error('Adapter exited before returning a frame ('+code+')')));
  });
}

function scenesOf(config) {
  if (!object(config) || !Array.isArray(config.scenes) || !config.scenes.length) fail('visual.scenes must be a nonempty array');
  const ids = new Set();
  return config.scenes.map(raw=>{
    if (!object(raw)||!validName(raw.id)||ids.has(raw.id.toLowerCase())) fail('Use unique scene ids with letters, numbers, underscores or hyphens');
    ids.add(raw.id.toLowerCase());
    const s = {driver:'browser',width:1280,height:800,timeoutMs:30000,seed:1,required:true,...raw};
    if (!['browser','node','png'].includes(s.driver)) fail(s.id+': unknown visual driver');
    positive(s.width,4096,'width');positive(s.height,4096,'height');positive(s.timeoutMs,300000,'timeoutMs');
    if (typeof s.required!=='boolean'||!Number.isInteger(s.seed)) fail('Expected a boolean required flag and an integer seed');
    if(s.driver==='browser'){
      if(s.setup!==undefined && s.setupFile!==undefined) fail('Choose one of setup and setupFile');
      for(const key of ['ready','setup','init']) if(s[key]!==undefined && typeof s[key]!=='string')fail(key+' must be JavaScript source');
      for(const key of ['waitMs','settleMs']) if(s[key]!==undefined && (!Number.isInteger(s[key])||s[key]<0||s[key]>=s.timeoutMs))fail('Invalid '+key);
    }
    if (s.clip && (s.driver!=='browser'||!Array.isArray(s.clip)||s.clip.length!==4||!s.clip.every(Number.isInteger)||
      s.clip[0]<0||s.clip[1]<0||s.clip[2]<1||s.clip[3]<1||s.clip[0]+s.clip[2]>s.width||s.clip[1]+s.clip[3]>s.height)) fail('clip must fit inside the browser viewport');
    if (s.modules && (!Array.isArray(s.modules)||!s.modules.every(m=>typeof m==='string'))) fail('modules must be an array of PCS names');
    if (s.compare!==undefined && !object(s.compare)) fail('Expected compare to be an object');
    for (const key in s.compare) if(!['threshold','maxChanged','maxMAE','minStdDev','minChanged','masks'].includes(key)) fail('Unknown comparison setting '+key);
    return s;
  });
}

// Fingerprint everything that could silently redefine a job's visual contract.
export function visualFingerprint(dir,config){
  if (config===undefined) return null;
  const entries = scenesOf(config).map(s=>{
    const f=pinPath(dir,s.id);
    return [s,s.adapter?fileHash(local(dir,s.adapter)):null,s.setupFile?fileHash(local(dir,s.setupFile)):null,fs.existsSync(f)?fileHash(f):null];
  });
  return digest(JSON.stringify(entries));
}
export function validateChanges(config,changes){
  if (changes===undefined) return;
  if (!object(changes)) fail('expect.visualChanges must map scene ids to limits');
  const ids=scenesOf(config).map(s=>s.id);
  for (const [id,limits] of Object.entries(changes)) {
    if (!ids.includes(id)||!object(limits)||!Object.keys(limits).length) fail('Unknown or empty visual change '+id);
    for (const [key,value] of Object.entries(limits)){
      if (!['maxChanged','maxMAE','minChanged'].includes(key)||!Number.isFinite(value)||value<0||value>(key==='maxMAE'?255:1)) fail('Invalid planned visual limit '+id+'.'+key);
    }
  }
}
function pngFrame(buffer,facts=null,errors=[]){
  const png=Buffer.from(buffer);
  return {frame:decodePNG(png),png:png.toString('base64'),facts,errors};
}
function diagnostics(o,key,result) {
  const declared=result.facts?.__fail;
  const messages=[...result.errors,...(Array.isArray(declared)?declared:declared?[declared]:[])];
  o.problems.push(...messages.map(m=>key+' — '+String(m).slice(0,600)));
}
function captureSignature(dir,s){
  const {compare,required,modules,timeoutMs,description,...capture}=s;
  return digest(JSON.stringify([capture,s.adapter?fileHash(local(dir,s.adapter)):null,s.setupFile?fileHash(local(dir,s.setupFile)):null]));
}
function assertDimensions(s,frame) {
  if (s.driver==='png') return;
  const [,,w,h]=s.clip??[0,0,s.width,s.height];
  if (frame.width!==w || frame.height!==h) fail('Expected '+w+'×'+h+', received '+frame.width+'×'+frame.height);
}
export async function runVisual({dir,source,candidate,config,label='manual',selection,record=false,replace=false,
    usePins=true,requireBrowser=false,plan={},repeat=false,requireChange=true}){
  if (!validName(label)) fail('Invalid visual report directory name');
  if (replace&&!record) fail('--replace requires --record');
  const out=path.join(dir,'.foreman','visual',label);
  const shots=path.join(out,'frames');
  const list=scenesOf(config);
  const selected=selection?String(selection).split(','):list.map(s=>s.id);
  if (selected.some(id=>!list.some(s=>s.id===id))) fail('Unknown scene. Choose from '+list.map(s=>s.id).join(', '));
  const scenes=list.filter(s=>selected.includes(s.id));
  const changes=plan.expect?.visualChanges;
  validateChanges(config,changes);
  if(requireBrowser&&!scenes.some(s=>s.driver==='browser')) fail('--require-browser needs at least one selected browser scene');
  const report={schema:1,note:config.note,at:new Date().toISOString(),source:path.basename(source),candidate:path.basename(candidate),
    sourceHash:fileHash(source),candidateHash:fileHash(candidate),status:'SKIP',problems:[],scenes:[]};
  fs.mkdirSync(out,{recursive:true});
  if([source,candidate].some(f=>path.resolve(f).startsWith(path.resolve(shots)+path.sep))) fail('Use a copy of the input outside the report frames directory');
  fs.mkdirSync(shots,{recursive:true});
  // Clear only files produced by the runner. Inputs and other evidence stay intact.
  for(const name of fs.readdirSync(shots)) if(/^[a-z0-9_-]+[.](base|actual|diff)[.]png$/i.test(name)) fs.rmSync(path.join(shots,name));
  for(const name of ['report.html','report.json']) fs.rmSync(path.join(out,name),{force:true});
  const pending=[];
  let browser;
  const executable=scenes.some(s=>s.driver==='browser')&&findBrowser();
  async function capture(file,s){
    if (s.driver==='png') return pngFrame(fs.readFileSync(file));
    let result;
    if (s.driver==='node') result=await adapterFrame(local(dir,s.adapter),file,s);
    else {
      browser??=await openBrowser({executable,timeoutMs:s.timeoutMs});
      const setup=s.setupFile?fs.readFileSync(local(dir,s.setupFile),'utf8'):s.setup;
      const init='window.__pcsScene='+JSON.stringify({id:s.id,options:s.options||{}})+';\n'+(s.init||'');
      result=await browser.capture(file,{...s,init,setup:setup?.trim().replace(/;\s*$/,'')});
    }
    const image=pngFrame(result.png,result.facts,result.errors);
    assertDimensions(s,image.frame);
    return image;
  }
  function save(row,key,png) {
    const name=row.id+'.'+key+'.png';
    fs.writeFileSync(path.join(shots,name),Buffer.from(png,'base64'));
    row[key]=png;row.files[key]='frames/'+name;
  }
  try {
    for (const s of scenes) {
      const owners=(plan.orders||[]).filter(o=>o.owns?.some(m=>s.modules?.includes(m))).map(o=>o.id);
      const row={id:s.id,description:s.description,driver:s.driver,owner:owners.join(', '),required:s.required||s.driver==='browser'&&requireBrowser,
        problems:[],files:{},status:'FAIL',reference:record?'record':repeat?'repeat':'source',referenceHash:report.sourceHash};
      report.scenes.push(row);
      try {
        const pin=pinPath(dir,s.id);
        if (record&&!replace&&fs.existsSync(pin)) fail('Approved reference exists. Review the diff first. Replacing requires --record --replace.');
        if (s.driver==='browser'&&!executable) {
          row.problems.push('No usable local Chrome, Chromium or Edge. Set PCS_BROWSER to its executable.');
          if(!row.required&&!record)row.status='SKIP';
          continue;
        }
        const sig=captureSignature(dir,s);
        let base;
        if (usePins&&!record&&fs.existsSync(pin)){
          const ref=readJSON(pin);
          if (ref.signature!==sig) fail('Approved scene recipe changed. Review the new capture before recording.');
          if (digest(Buffer.from(ref.png,'base64'))!==ref.pngHash) fail('Approved reference has a damaged PNG');
          base=pngFrame(Buffer.from(ref.png,'base64'),ref.facts);
          assertDimensions(s,base.frame);
          row.reference='approved';row.referenceHash=ref.sourceHash;row.referenceFile=ref.source;
        } else base=await capture(source,s);
        row.baseFacts=base.facts;save(row,'base',base.png);diagnostics(row,'Reference',base);
        const actual=await capture(candidate,s);
        row.facts=actual.facts;save(row,'actual',actual.png);diagnostics(row,'Candidate',actual);
        const limits={minStdDev:1,...s.compare,...changes?.[s.id]};
        if (record||!requireChange||row.reference==='repeat') limits.minChanged=0;
        row.compare=limits;
        const compared=compareFrames(base.frame,actual.frame,limits);
        row.stats=compared.stats;
        row.problems.push(...compared.problems);
        if (compared.stats.baseStdDev<limits.minStdDev) row.problems.push('Insufficient variation in the reference');
        save(row,'diff',encodePNG(compared.diff).toString('base64'));
        if (!row.problems.length) {
          row.status='PASS';
          if (record) pending.push([pin,{signature:sig,source:report.candidate,sourceHash:report.candidateHash,
            pngHash:digest(Buffer.from(actual.png,'base64')),facts:actual.facts,png:actual.png}]);
        }
      }catch(e){row.problems.push(e.message||String(e));}
    }
  }finally{if(browser)await browser.close();}
  if (fileHash(source)!==report.sourceHash||fileHash(candidate)!==report.candidateHash) report.problems.push('Input changed during verification');
  const count=status=>report.scenes.filter(row=>row.status===status).length;
  report.counts={passed:count('PASS'),failed:count('FAIL'),skipped:count('SKIP')};
  report.status=report.problems.length||count('FAIL')?'FAIL':count('PASS')?'PASS':'SKIP';
  if (record&&report.status==='PASS'&&pending.length===scenes.length) {
    for (const [dest,ref] of pending) writeJSON(dest,ref);
    report.recorded=pending.length;
  }
  if(report.scenes.every(row=>row.reference==='approved')){
    const refs=new Set(report.scenes.map(row=>row.referenceHash));
    report.source=refs.size===1?report.scenes[0].referenceFile:'Approved references';
    report.sourceHash=refs.size===1?report.scenes[0].referenceHash:'per scene';
  }
  fs.writeFileSync(path.join(out,'report.html'),reportHTML(report));
  for(const row of report.scenes){delete row.base;delete row.actual;delete row.diff;}
  writeJSON(path.join(out,'report.json'),report);
  return report;
}
