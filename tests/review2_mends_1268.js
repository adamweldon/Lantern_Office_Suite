// review2_mends_1268.js -- the second review of two mends of 1.24.68, by a reviewer who did not write them: what Lantern's own voice
// refuses (circles side by side, the same picture with a thin or unseen gap, half signs, a control character by its number in a
// subtitle), and typing in Chat's box while Back and forth is on. Every row of tests/fixtures/review2_1268_mends/inputs.json again.
// Floor: what reaches R.synthesize, as words. Talk: the page in jsdom, a stand-in microphone, ear, voice and model.
// need: refuse (one fixed sentence and nothing else), words (r.says), either (the rule leaves it open: never half of it). A row passes
// when it is right, or when known.json names it and it is wrong in the same way.
//   node tests/review2_mends_1268.js [inner source]        RECORD=<file> keeps what each row did
"use strict";
var path = require("path"), fs = require("fs"), DIR = path.join(__dirname, "fixtures", "review2_1268_mends");
if (!process.argv[2] && process.env.LANTERN_INNER) process.argv[2] = process.env.LANTERN_INNER;
var M = require("./review3_voice_lib.js"), K = M.K, wait = K.wait;
var SAID="this text has figures read it on the screen",SAIDL="this text has letters lantern's voice cannot say read it on the screen";
function norm(s){return String(s).toLowerCase().replace(/\u2019/g,"'").replace(/[^a-z' ]+/g," ").replace(/\s+/g," ").trim();}
function engine(){var due=[];function AC(){this.state="running";this.currentTime=0;this.destination={};this.createGain=function(){return{gain:{},connect:function(){}};};this.createBuffer=function(){return{getChannelData:function(){return{set:function(){}};}};};this.createBufferSource=function(){var s={connect:function(){},start:function(){due.push(function(){s.onended();});},stop:function(){}};return s;};}
global.AudioContext=AC;var win={Lantern:{},addEventListener:function(){},AudioContext:AC};
new Function("window","self","setTimeout","clearTimeout",K.res.concat(["VOICE"]).map(K.mod).join("\n"))(win,win,function(f,ms){if(ms<1000)due.push(f);return 1;},function(){});
var R=win.Lantern.resonance;R.wake();R.tape=[];R.L=win.Lantern;R.synthesize=function(ph,o){var w=[],on=null;ph.forEach(function(x){if(!x.word){on=null;return;}if(x.word!==on)w.push(x.word);on=x.word;});R.tape.push(norm(w.join(" ")));return{samples:new Float32Array(16),rate:o&&o.hz||24000,events:ph.map(function(x,i){return{type:"sound",i:i,p:x.p,word:x.word,start:i/1e5,end:(i+1)/1e5};})};};
R.drain=function(){var n=0;while(due.length&&n++<5000)due.shift()();due.length=0;};return R;}
var E={speak:function(R,x){R.speak(x);},play:function(R,x){R.play(x);R.drain();},say:function(R,x){R.L.voice.say(x);R.drain();},
cues:function(R,x){R.captions([{start:1,end:2,text:"Boil the water."},{start:3,end:4,text:x},{start:5,end:6,text:"Rest."}],{hz:8000});},
srt:function(R,x){R.captions("1\n00:00:01,000 --> 00:00:02,000\nBoil the water.\n\n2\n00:00:03,000 --> 00:00:04,000\n"+x+"\n\n3\n00:00:05,000 --> 00:00:06,000\nRest.\n",{hz:8000});},
script:function(R,x){R.script("MAYA: Boil the water.\n"+x+"\nGUARD: Rest.");}};
function take(R,e,x){R.tape=[];try{E[e](R,x);}catch(y){R.tape.push("(stops) "+y.message);}R.drain();return R.tape.slice();}
function kind(t){return t.length===1&&t[0]===SAID?"F":t.length===1&&t[0]===SAIDL?"L":!t.length?"NONE":t.indexOf(SAID)>=0||t.indexOf(SAIDL)>=0?"PART":"W";}
var X={},HEARD="can i drink this";
var N={BOTH:"Back and forth is off: you are typing. Tick it to go on.",STOP:"Back and forth is off: you pressed Stop. Tick it to go on.",TYPED:"Talk was stopped: you are typing."};X.N=N;
X.rig=async function(){
  var g={tracks:[],pend:[],gate:null,open:[],aopen:[],mode:"now",hold:false,ahold:false,vis:"visible"};
  var s=await M.page(null,{mute:true,before:function(x){
    var st=x.setTimeout;x.fast=1;x.setTimeout=function(f,ms){var a=[].slice.call(arguments,2);return st.call(x,function(){f.apply(x,a);},(ms||0)/x.fast);};
    function give(){var t={on:true,stop:function(){t.on=false;}};g.tracks.push(t);return{getTracks:function(){return[t];}};}
    Object.defineProperty(x.navigator,"mediaDevices",{configurable:true,value:{getUserMedia:function(){return new Promise(function(ok,no){var p={allow:function(){ok(give());},deny:function(){var e=new Error("Permission denied");e.name="NotAllowedError";no(e);}};if(g.mode==="now")p.allow();else g.pend.push(p);});}}});
    x.live=function(){return g.tracks.filter(function(t){return t.on;}).length;};
    Object.defineProperty(x.document,"hidden",{configurable:true,get:function(){return g.vis==="hidden";}});Object.defineProperty(x.document,"visibilityState",{configurable:true,get:function(){return g.vis;}});
  }});
  var fe=s.w.fetch;s.w.fetch=function(){var a=arguments,h=g.ahold?new Promise(function(ok){g.aopen.push(ok);}):null,p=fe.apply(s.w,a);return h?h.then(function(){return p;}):p;};
  g.s=s;g.w=s.w;g.heard=[];
  var hear=s.V.listen;s.V.listen=function(q){if(g.endRead)g.endRead(false);var h=hear(q),d=h.done;h.done=d.then(function(r){if(!g.hold||!r.spoke)return r;return new Promise(function(ok){g.open.push(function(){ok(r);});});}).then(function(r){if(r.spoke&&r.text)g.heard.push(r.text);return r;});return h;};
  // the reading of a reply: held until rdone, ended by whatever stops the voice, as the page's own
  g.cur=null;function endRead(v){var c=g.cur;g.cur=null;if(c)c(v);}g.endRead=endRead;
  s.V.say=function(t){endRead(false);s.says.push(t);var h={error:null,unread:{count:0,first:"",say:"",all:false},stop:function(){}};h.done=g.rhold?new Promise(function(ok){g.cur=ok;}):Promise.resolve(true);return h;};
  var vs=s.V.stop,vl=null;s.V.stop=function(){endRead(false);return vs.apply(s.V,arguments);};
  g.face=function(){return s.buttons(/^Stop$/).length&&s.log()?"Stop":s.buttons(/^Talk$/).length?"Talk":"";};
  g.line=function(){return s.log()?s.log().nextSibling.textContent:"";};
  g.box=function(){return s.input()?s.input().value:"";};
  g.mine=function(){return s.log()?[].filter.call(s.log().children,function(x){return x.style&&x.style.marginLeft==="auto";}).map(function(x){return x.textContent;}):[];};
  g.reset=async function(){g.rhold=false;g.endRead(false);g.mode="now";g.hold=g.ahold=false;g.vis="visible";g.pend.splice(0).forEach(function(p){p.deny();});g.open.splice(0).forEach(function(f){f();});g.aopen.splice(0).forEach(function(f){f();});
    if(s.log()&&s.tick()&&s.tick().checked)s.tick().click();if(s.log()&&g.face()==="Stop")s.press(/^Stop$/);await wait(15);s.ear.sure=0.95;s.ear.text=HEARD;s.queue=["Boil it first."];s.delay=0;await s.fresh();if(s.tick()&&s.tick().checked)s.tick().click();s.input().value="";await wait(5);g.heard=[];};
  return g;};
var n=0;
X.DO={
 talk:function(g){g.s.press(/^Talk$/);},stop:function(g){g.s.press(/^Stop$/);},tick:function(g){if(g.s.tick())g.s.tick().click();},
 loud:function(g){g.w.hearing(0.5,true);},spoke:function(g){g.w.hearing(1,true);g.w.hearing(1.5,false);},still:function(g){g.w.hearing(9,false);},
 hold:function(g){g.hold=true;},words:function(g){g.hold=false;g.open.splice(0).forEach(function(f){f();});},
 type:function(g){if(g.s.input()){g.s.type((g.box()?g.box()+" ":"")+"zz"+(++n%10));}},empty:function(g){if(g.s.input())g.s.type("");},spaces:function(g){if(g.s.input())g.s.type("  ");},backspace:function(g){if(g.s.input())g.s.type(g.box().slice(0,-1));},
 send:function(g){g.s.press(/^Send$/);},enter:function(g){if(g.s.input())g.s.input().dispatchEvent(new g.w.KeyboardEvent("keydown",{key:"Enter",bubbles:true,cancelable:true}));},
 slow:function(g){g.ahold=true;},answer:function(g){g.ahold=false;g.aopen.splice(0).forEach(function(f){f();});},
 ask:function(g){g.mode="late";},allow:function(g){g.mode="now";g.pend.splice(0).forEach(function(p){p.allow();});},deny:function(g){g.pend.splice(0).forEach(function(p){p.deny();});},
 hide:function(g){g.vis="hidden";g.s.d.dispatchEvent(new g.w.Event("visibilitychange",{bubbles:true}));},show:function(g){g.vis="visible";g.s.d.dispatchEvent(new g.w.Event("visibilitychange",{bubbles:true}));},
 unsure:function(g){g.s.ear.sure=0.3;},sure:function(g){g.s.ear.sure=0.95;},nowords:function(g){g.s.ear.text="";},tap:function(g){var r=g.s.d.querySelectorAll(".vc-heard");r=r[r.length-1];if(r){var b=r.querySelectorAll("button");if(b[1])b[1].click();}},
 fail:function(g){g.s.queue=[{fail:"no"}];},good:function(g){g.s.queue=["Boil it first."];},read:function(g){g.s.press(/^Read aloud$/);},rhold:function(g){g.rhold=true;},rdone:function(g){g.endRead(true);},rstop:function(g){g.s.press(/^Stop reading$/);},
 home:function(g){g.w.location.hash="home";},chat:function(g){g.w.location.hash="chat";},w:function(){return wait(200);}
};
X.play=async function(g,seq,trace){
  await g.reset();var s=g.s,bad=[],ev,i,seen=0,typedAt=-99,stopAt=-99,holdWords=0,out=[],typedSince=false,sentText=[],i0;
  // boxtyped: does the box hold something a person typed (their own words marked zz, or an edit)
  for(i=0;i<seq.length;i++){ev=seq[i];
    if(g.w.live()&&!g.wasLive)g.said=0;g.wasLive=g.w.live();var log=s.log(),b0=g.box(),had=log?s.notes().length:0,mine=g.mine().length,heard=g.heard.length,asked=s.asked.length,tk=s.tick()&&s.tick().checked,live0=g.w.live(),edited;
    if(/^(type|backspace|empty|spaces)$/.test(ev)){typedAt=i;edited=ev!=="empty";}if(ev==="stop"&&g.face()==="Stop")stopAt=i;if(ev==="tap")edited=edited||false;
    var r=X.DO[ev](g);if(r)await r;await wait(12);
    if(g.box()!==b0||s.asked.length!==asked)await wait(12);
    function look(){var live=g.w.live(),line=g.line(),face=g.face(),b=[],says=/Listening|Speak, then pause/.test(line),waits=/Waiting (?:for|to)/.test(line);
      if(!s.log())return live?["HOT away from Chat"]:[];
      if(live>1)b.push("HOT two");if(live&&face!=="Stop")b.push("HOT button says Talk");if(live&&!says&&!waits)b.push("HOT line says "+JSON.stringify(line));
      if(!live&&says)b.push("HOT says listening, off");if(!live&&face==="Stop"&&!/Working/.test(line)&&!g.pend.length)b.push("HOT Stop shown, off: "+line);
      if(live&&g.vis==="hidden")b.push("HOT on a hidden page");
      if(ev==="w"&&s.tick()&&s.tick().checked&&!live&&!g.pend.length&&!g.open.length&&!g.aopen.length&&g.vis!=="hidden"&&!g.cur&&!g.box().trim()&&!g.w.Lantern.CHAT._.ui.busy&&face!=="Stop")b.push("STUCK tick on, nothing open");return b;}
    var b=look();if(b.length){await wait(40);var c=look();b=b.filter(function(x){return c.indexOf(x)>=0;});}
    var log2=s.log(),notes=log2===log&&log2?s.notes().slice(had):[],box=g.box();
    g.said=(g.said||0)+notes.length;
    var m=log2===log&&log2?g.mine().slice(mine):[];
    m.forEach(function(t){if(ev!=="send"&&ev!=="enter"&&/zz\d/.test(t))b.push("SENT by itself: "+t);if((ev==="send"||ev==="enter")&&flat(t)!==flat(b0))b.push("SENT another text: "+t+" / box was "+b0);});
    if(log2===log&&log2)g.heard.slice(heard).forEach(function(t){if(box.indexOf(t)<0&&!m.some(function(x){return x.indexOf(t)>=0;})&&!notes.length&&!g.said&&!s.asked.slice(asked).some(function(x){return x.indexOf(t)>=0;}))b.push("SILENT "+t);});
    notes.forEach(function(t){if(/you are typing/.test(t)){if(!/^(type|backspace|spaces)$/.test(ev)&&!/zz/.test(box))b.push("FALSE '"+t+"' box: "+JSON.stringify(box)+(typedAt<0?" nothing typed ever":""));if(!box.trim())b.push("FALSE typing, box empty");}
      if(/you pressed Stop/.test(t)&&(stopAt<0))b.push("FALSE '"+t+"'");if(/is off/.test(t)&&s.tick()&&s.tick().checked)b.push("FALSE says off, tick on");});
    if(tk&&s.tick()&&!s.tick().checked&&ev!=="tick"&&log2===log&&!notes.length&&g.face()!=="Stop"&&!g.open.length)b.push("SILENT tick went off unsaid");
    out.push([ev,g.w.live(),g.face(),g.line(),box.replace(/zz\d/g,"zz"),!!(s.tick()&&s.tick().checked),notes,m.map(norm).map(function(x){return x.replace(/zz\d/g,"zz");})]);
    b.forEach(function(x){bad.push([i,ev,x]);});
  }
  return{bad:bad,trace:out};};
function flat(t){return String(t).replace(/\s+/g," ").trim();}

// ---- the replay
var IN = JSON.parse(fs.readFileSync(path.join(DIR, "inputs.json"), "utf8")), KNOWN = JSON.parse(fs.readFileSync(path.join(DIR, "known.json"), "utf8")), RECORD = {}, n = 0, known = 0, mended = 0, fail = 0, count = {};
function row(subject, id, way, info) {
  n++; var f = KNOWN[id], g = subject + " " + way.split(":")[0]; count[g] = (count[g] || 0) + 1; RECORD[id] = way;
  if (way === "RIGHT") { if (f) { mended++; console.log("KNOWN NOW RIGHT (" + f.finding + ") " + id); } return; }
  if (f && f.way === way) { known++; return; }
  fail++; console.log("FAIL " + id + "  " + way + "  " + JSON.stringify(info).slice(0, 300));
}
function floor() {
  var R = engine();
  IN.floor.forEach(function (r) {
    var ways = r.cue ? ["cues", "srt"] : Object.keys(E), bad = {}, got = {};
    ways.forEach(function (e) {
      if (e === "srt" && /\n\s*\n|\r/.test(r.text)) return;
      var t = take(R, e, r.text), k = kind(t), g = "";
      if (r.need === "refuse") g = k === "F" || k === "L" ? "" : k === "NONE" ? "SILENT" : "LEAK";
      else if (r.need === "words") g = k !== "W" ? k === "NONE" ? "SILENT" : "OVER" : JSON.stringify(t) === JSON.stringify(r.says[e]) ? "" : "CHANGED";
      else g = k === "PART" ? "PARTIAL" : "";
      if (g) { (bad[g] = bad[g] || []).push(e); got[e] = t; }
    });
    row("floor", r.id, Object.keys(bad).map(function (g) { return g + ": " + bad[g].join(" "); }).join("; ") || "RIGHT", [r.text, got]);
  });
}
// FINDINGS.md 1 asks for other words where the ear does not open over a full box: either is right for typed ones
function same(x) { return JSON.stringify(x).replace(/: there are words in the box/g, ": you are typing"); }
async function talks() {
  var g = await X.rig(), i, r, o, e, way;
  for (i = 0; i < IN.talk.length; i++) {
    r = IN.talk[i]; if (i % 60 === 59) { g.s.close(); g = await X.rig(); }
    o = await X.play(g, r.order.split(" ")); e = o.trace[o.trace.length - 1];
    way = o.bad.map(function (b) { return b[2].replace(/zz\d/g, "zz"); }).filter(function (b, k, a) { return a.indexOf(b) === k; }).join("; ");
    // the end: live, button, line, box, tick; and every line said on the way
    if (!way && r.end) { var end = [e[1], e[2], e[4], e[5]], said = [].concat.apply([], o.trace.map(function (t) { return t[6]; })); if (same([end, said]) !== same([r.end, r.said])) way = "CHANGED: " + JSON.stringify([end, said]); }
    row("talk", r.id, way || "RIGHT", r.order);
  }
  row("talk", "talk: no error on the page", g.s.errs.length ? "ERROR: " + g.s.errs[0] : "RIGHT", ""); g.s.close();
}
(async function () { floor(); await talks(); })().catch(function (e) { fail++; console.log("FAIL the test did not run to its end: " + (e && e.stack || e)); }).then(function () {
  if (process.env.RECORD) fs.writeFileSync(process.env.RECORD, JSON.stringify(RECORD));
  process.exitCode = fail ? 1 : 0;
  process.stdout.write(JSON.stringify(count) + "\n" + n + " rows, " + (n - known - fail) + " right, " + known + " known, " + mended + " known and now right, " + fail + " fail\n" + (fail ? "" : "ALL REVIEW2 MENDS 1268 CHECKS PASS\n"), function () { process.exit(process.exitCode); });
});
