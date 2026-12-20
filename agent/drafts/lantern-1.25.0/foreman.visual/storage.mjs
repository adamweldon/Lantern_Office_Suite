import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
const file=process.argv[2]||'Lantern.html';
const html=fs.readFileSync(file,'utf8');
function moduleText(name){return html.split('// MODULE: '+name+' - START')[1].split('// MODULE: '+name+' - END')[0]}
const tests=[];
function test(name,run){tests.push({name,run})}
function storageFixture(initial={},blocked=false){
 const data=new Map(Object.entries(initial).map(([k,v])=>['lantern.'+k,JSON.stringify(v)]));
 const ctl={refuse:'',ignore:'',drop:'',refuseRead:'',writes:[],refuseDelete:false};
 const localStorage={
 get length(){return data.size},key(i){return [...data.keys()][i]},
 getItem(k){if(ctl.refuseRead===k)throw Error('unreadable');return data.has(k)?data.get(k):null},
 setItem(k,v){if(blocked||k===ctl.refuse||ctl.rejectWhen?.(k,v))throw Error('quota');ctl.writes.push(k);if(k!==ctl.ignore)data.set(k,v)},
 removeItem(k){if(ctl.refuseDelete)throw Error('refuse');data.delete(k)}
 };
 const win={Lantern:{},localStorage,addEventListener(){},removeEventListener(){}};
 win.window=win;
 vm.runInNewContext(moduleText('STORAGE'),win);
 return {store:win.Lantern.store,ctl,data,win}
}
test('Full at boot retains old data',()=>{
 const {store}=storageFixture({'writer.docs':{old:'mine'}},true);
 assert.equal(store.get('writer.docs',{}).old,'mine');
 assert.equal(store.persistent,true);
});
test('A write failure survives another key succeeding and can be retried',()=>{
 const {store,ctl,data}=storageFixture({'writer.docs':{a:'old'}});
 ctl.refuse='lantern.writer.docs';
 assert.equal(store.set('writer.docs',{a:'new'}),false);
 assert.equal(store.get('writer.docs').a,'new');
 assert.equal(store.set('calc.ans',7),true);
 assert.equal(store.ok('writer.docs'),false);
 assert.equal(store.ok('calc.ans'),true);
 assert.equal(store.pending().join(','),'writer.docs');
 assert.equal(store.restore({'sheet.docs':{x:'discard'}}).ok,false);
 assert.equal(store.get('sheet.docs','nothing'),'nothing');
 ctl.refuse='';
 store.retry();
 assert.equal(store.pending().length,0);
 assert.deepEqual(JSON.parse(data.get('lantern.writer.docs')),{a:'new'});
 assert.equal(store.ok('writer.docs'),true);
});
test('Blocked browser retains exportable values and refuses misleading restore',()=>{
 const {store}=storageFixture({},true); assert.equal(store.persistent,false);
 assert.equal(store.set('writer.docs',{a:'mine'}),false);
 assert.equal(store.get('writer.docs').a,'mine');
 assert.equal(store.keys().includes('writer.docs'),true);
 assert.equal(store.restore({imported:1}).ok,false);
 assert.equal(store.get('writer.docs').a,'mine');
});
test('Every key remains recoverable when the second restore write fails',()=>{
 const {store,data,ctl}=storageFixture({first:1234567,other:'mine'});
 ctl.refuse='lantern.last';
 const before=Object.fromEntries(data);
 const r=store.restore({first:1,newKey:'test',last:'x'.repeat(200)});
 assert.equal(r.ok,false);
 assert.deepEqual(Object.fromEntries(data),before);
 assert.equal(store.get('first'),1234567);
 assert.equal(store.get('newKey','nothing'),'nothing');
 assert.equal(store.pending().length,0);
});
test('Silent writes also roll back',()=>{
 const {store,data,ctl}=storageFixture({first:1234567,other:'mine'});
 ctl.ignore='lantern.last';
 const before=Object.fromEntries(data);
 assert.equal(store.restore({first:1,last:'x'.repeat(200)}).ok,false);
 assert.deepEqual(Object.fromEntries(data),before);
});
test('Successful restore preserves unrelated data and primitive values',()=>{
 const {store}=storageFixture({untouched:33,a:8888});
 assert.equal(store.restore({a:0,b:null,c:[1],d:false}).ok,true);
 assert.equal(store.get('a'),0);
 assert.equal(store.get('b','bad'),null);
 assert.equal(store.get('c')[0],1);
 assert.equal(store.get('d'),false);
 assert.equal(store.get('untouched'),33);
});
test('Failed erase reports failure, preserving data',()=>{
 const {store,ctl}=storageFixture({a:5});
 ctl.refuseDelete=true;
 assert.equal(store.remove('a'),false);
 assert.equal(store.get('a'),5);
});
test('Pending key deletion stays deleted after retry',()=>{
 const {store,ctl}=storageFixture({a:1,b:2});
 ctl.refuse='lantern.a';store.set('a',3);
 store.remove('a');
 ctl.refuse='';store.retry();
 assert.equal(store.get('a','gone'),'gone');
 assert.equal(store.get('b'),2);
});
test('Collections add, remove and read existing records',()=>{
 const {store}=storageFixture(); const col=store.collection('writer.docs');
 col.put({id:'a',title:'One'}); col.put({id:'b',title:'Two'});
 assert.equal(col.all().length,2);
 assert.equal(col.get('a').title,'One');
 col.del('a');assert.equal(col.get('a'),null);
});
test('Old data stays recoverable if the browser even refuses rollback',()=>{
 const {store,data,ctl}=storageFixture({first:1234567});
 ctl.rejectWhen=(k,v)=>k==="lantern.second" || (k==="lantern.first" && v==="1234567");
 const result=store.restore({first:1,second:'y'.repeat(80)});
 assert.equal(result.ok,false);
 assert.equal(result.reason,'partial');
 assert.equal(store.get('first'),1234567);
 assert.equal(store.pending().join(','),'first');
 ctl.rejectWhen=null;
 assert.equal(store.retry(),true);
 assert.equal(data.get('lantern.first'),'1234567');
});
let passes=0;
for(const {name,run} of tests){try{run();console.log('pass',name);passes++}catch(e){console.log('FAIL',name,e.message)}}
console.log(passes+' / '+tests.length);
process.exitCode=passes===tests.length?0:1;
