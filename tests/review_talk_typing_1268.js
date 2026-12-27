// review_talk_typing_1268.js -- a review, by one who did not write it, of the rule that typing in Chat's box ends Talk (VOICE_CHAT).
// The whole page in jsdom with a stand-in microphone, ear, voice and model. Orders of events by hand
// (tests/fixtures/review_1268_talk_typing/inputs.json) and 150 at random: after every step, whether the microphone is on, what the
// page says of it, what stands in the box, what was sent, which notes were written.
// A step is event[:text]; a check begins with "=": m0 microphones on, b: the box, s0 questions sent, sent: the last one, typed / both
// the one line said (a number: how often), quiet neither, on / off the tick, has1:words that many notes hold them.
// Rows of known.json were wrong when written and count only while they are wrong the same way.
// Usage: node tests/review_talk_typing_1268.js [inner source]     RANDOM=<how many>   SEED=<the first>
"use strict";
var fs=require("fs"),path=require("path"),FILE=process.argv[2]||process.env.LANTERN_INNER||path.join(__dirname,"..","src","lantern.inner.html");
process.argv[2]=FILE;
var M=require("./review3_voice_lib.js"),wait=M.K.wait;
var ONE="Talk was stopped: you are typing.",BOTH="Back and forth is off: you are typing. Tick it to go on.";
// by the ruling of 2026-12-26, round 3: where the ear does not open by itself because the box holds words, the page says so
var BOXED="Back and forth is off: there are words in the box. Tick it to go on.";
// by the ruling of 2026-12-26, round 2: Stop with Back and forth, then typing while the words are worked out, says what Stop says
var STOPPED="Back and forth is off: you pressed Stop. Tick it to go on.";
var drive=async function(src){
 var vis="visible",s=await M.page(src,{mute:true,before:function(x){Object.defineProperty(x.document,"visibilityState",{get:()=>vis});Object.defineProperty(x.document,"hidden",{get:()=>vis==="hidden"});}}),w=s.w,d=s.d,H={s:s,opens:0},X;
 s.V.names();try{s.V.clip("a word");}catch(e){}
 s.V.plain("a");
 // the ear's work, held until words
 var work=[],mk=w.Lantern.resonance;mk.helper=()=>({hear:()=>new Promise((ok,no)=>work.push({sess:H.opens,ok:()=>ok({text:"",words:[],sounds:"",note:""}),no:no})),close(){}});
 var md=w.navigator.mediaDevices,gum=md.getUserMedia,asks=[],holdMic=false,failMic=false;
 md.getUserMedia=function(){H.opens++;if(failMic){var e=new Error("nf");e.name="NotFoundError";return Promise.reject(e);}if(!holdMic)return gum.call(md);return new Promise((ok,no)=>asks.push({ok:()=>gum.call(md).then(ok,no),no:()=>{var e=new Error("Permission denied");e.name="NotAllowedError";no(e);}}));};
 var fetch0=w.fetch,holdReply=false,heldR=[];w.fetch=function(u,f){var r=fetch0(u,f);return holdReply?new Promise(ok=>heldR.push(()=>ok(r))):r;};
 var holdRead=false,reads=[];s.V.say=function(t){s.says.push(t);reads.splice(0).forEach(f=>f(false));var h={error:null,unread:{count:0,say:""}};if(holdRead){h.done=new Promise(ok=>reads.push(ok));}else h.done=Promise.resolve(true);h.stop=()=>{};return h;};
 var stop0=s.V.stop;s.V.stop=function(){reads.splice(0).forEach(f=>f(false));return stop0.apply(this,arguments);};
 var capi=null;w.Lantern.chatTools.push({id:"rv",init:c=>{capi=c;}});
 var other=d.createElement("input");d.body.appendChild(other);
 var said=[],text="can i drink this",sent=[],watch=null;
 function btn(){var l=s.log();return l&&[].filter.call(l.parentNode.querySelectorAll("button"),b=>/Talk to the AI|Stop listening/.test(b.getAttribute("aria-label")||""))[0];}
 function line(){return s.log().nextSibling.textContent;}
 function typing(){return s.log()?s.notes().filter(x=>/you are typing|there are words in the box/.test(x)):[];}   // by the ruling of 2026-12-26, round 3
 var seen=new Set();
 function hook(){if(s.log()&&watch!==s.log()){watch=s.log();var take=ns=>[].forEach.call(ns,n=>{if(n.nodeType===1&&n.style.marginLeft==="auto"&&!seen.has(n)&&n.parentNode===watch){seen.add(n);sent.push(n.textContent);}});take(watch.childNodes);sent.length=0;new w.MutationObserver(r=>r.forEach(q=>take(q.addedNodes))).observe(watch,{childList:true});}}
 function fire(v,extra){var i=s.input();i.value=v;var e=new w.InputEvent("input",Object.assign({bubbles:true},extra||{}));i.dispatchEvent(e);}
 function key(t,k){t.dispatchEvent(new w.KeyboardEvent("keydown",{key:k,bubbles:true,cancelable:true}));}
 async function calm(){await wait(3);for(var i=0;i<400&&s.log()&&capi.busy()&&!heldR.length;i++)await wait(3);
  if(s.log()&&s.tick()&&s.tick().checked&&!w.live()&&!asks.length&&!work.length&&!reads.length&&!heldR.length&&btn().textContent==="Talk"){await wait(75);}
  await wait(2);if(w.live()){w.hearing(0.3,false);await wait(1);}}
 var DO=X={talk:()=>{btn().click();},stop:()=>{if(btn()&&btn().textContent==="Stop")btn().click();},hold:()=>{holdMic=true;},grant:()=>{holdMic=false;asks.splice(0).forEach(a=>a.ok());},deny:()=>{holdMic=false;asks.splice(0).forEach(a=>a.no());},fail:()=>{failMic=true;},
  loud:()=>{w.hearing(0.8,true);},quiet:()=>{w.hearing(1.6,false);},speak:()=>{w.hearing(0.8,true);w.hearing(1.6,false);},
  words:async t=>{s.ear.text=t||text;var k=work.splice(0,1)[0];if(k)k.ok();await wait(0);},allwords:async()=>{while(work.length)await DO.words();},broke:()=>{var k=work.shift();if(k)k.no(new Error("x"));},
  type:t=>fire(t,{inputType:"insertText",data:t.slice(-1)}),paste:t=>fire(t,{inputType:"insertFromPaste"}),cuttext:()=>fire("how",{inputType:"deleteByCut"}),undo:()=>fire("how",{inputType:"historyUndo"}),setval:t=>{s.input().value=t;},untrusted:t=>{s.input().value=t;s.input().dispatchEvent(new w.Event("input",{bubbles:true}));},
  ime:t=>{var i=s.input();i.dispatchEvent(new w.CompositionEvent("compositionstart",{bubbles:true}));for(var k=1;k<=t.length;k++){i.dispatchEvent(new w.CompositionEvent("compositionupdate",{bubbles:true,data:t.slice(0,k)}));fire(t.slice(0,k),{inputType:"insertCompositionText",isComposing:true,data:t.slice(0,k)});}i.dispatchEvent(new w.CompositionEvent("compositionend",{bubbles:true,data:t}));},
  imecancel:()=>{var i=s.input();i.dispatchEvent(new w.CompositionEvent("compositionstart",{bubbles:true}));fire("\u304b",{isComposing:true,inputType:"insertCompositionText"});fire("",{isComposing:true,inputType:"insertCompositionText"});i.dispatchEvent(new w.CompositionEvent("compositionend",{bubbles:true,data:""}));},
  compstart:()=>{s.input().dispatchEvent(new w.CompositionEvent("compositionstart",{bubbles:true}));},compend:()=>{s.input().dispatchEvent(new w.CompositionEvent("compositionend",{bubbles:true}));},
  shift:()=>key(s.input(),"Shift"),arrow:()=>key(s.input(),"ArrowLeft"),click:()=>s.input().click(),focus:()=>s.input().focus(),other:t=>{other.value=t;other.dispatchEvent(new w.InputEvent("input",{bubbles:true}));},
  enter:()=>key(s.input(),"Enter"),send:t=>{if(t)s.input().value=t;s.press(/^Send$/);},bf:()=>s.tick().click(),
  hide:()=>{vis="hidden";d.dispatchEvent(new w.Event("visibilitychange"));},show:()=>{vis="visible";d.dispatchEvent(new w.Event("visibilitychange"));},
  home:()=>s.home(),chat:async()=>{await s.chat();hook();},holdreply:()=>{holdReply=true;},reply:()=>{holdReply=false;heldR.splice(0).forEach(f=>f());},holdread:()=>{holdRead=true;},endread:()=>{holdRead=false;reads.splice(0).forEach(f=>f(true));},
  readaloud:()=>{var b=d.querySelectorAll(".vc-read");if(b.length)b[b.length-1].click();},unsure:()=>{s.ear.sure=.3;},sure:()=>{s.ear.sure=.95;},cut:()=>{},
  tapword:()=>{var r=d.querySelector(".vc-heard");if(r){r=r.querySelectorAll("button");(r[2]||r[0]).click();};},
  ear:async()=>{w.location.hash="voice";await M.until(()=>s.buttons(/^Listen$/).length);s.press(/^Listen$/);await wait(10);},earstop:()=>s.press(/^Stop$/)};
 H.start=async function(){X.show();X.reply();X.endread();X.grant();failMic=false;s.ear.sure=.95;work=[];if(!s.log())await s.chat();if(s.tick().checked)s.tick().click();if(btn().textContent==="Stop"){btn().click();}await calm();work=[];s.queue=["ANSWER: ok"];await s.fresh();hook();s.input().value="";sent.length=0;s.asked.length=0;s.says.length=0;};
 // always so: what the page says of the microphone is what it is
 H.lie=function(){var on=w.live();if(on>1)return"TWO "+on+" microphones on";if(!s.log())return null;var b=btn().textContent,l=line();if(on&&b!=="Stop")return"HOT the button says "+b;if(on&&!/Listening|Waiting for sound/.test(l))return"HOT the line says '"+l+"'";if(!on&&/Listening/.test(l))return"FALSE the line says "+l;return null;};
 H.check=function(c){var v=c.slice(c.indexOf(":")+1),m;
  if(/^=m\d/.test(c))return w.live()===+c[2]?null:(w.live()>+c[2]?"HOT ":"DEAF ")+w.live()+" on";
  if(/^=b:/.test(c))return s.input().value===v?null:"SENT box '"+s.input().value+"'";if(/^=has:/.test(c))return s.input().value.indexOf(v)>=0?null:"SILENT box '"+s.input().value+"'";
  if(/^=s\d/.test(c))return sent.length===+c[2]?null:"SENT "+sent.length+" sent";if(/^=sent:/.test(c))return sent[sent.length-1]===v?null:"SENT '"+sent[sent.length-1]+"'";
  if((m=/^=typed(\d?)$/.exec(c)))return typing().join("|")===Array(+(m[1]||1)).fill(ONE).join("|")?null:"NOTE "+typing().join("|");
  if((m=/^=both(\d?)$/.exec(c)))return typing().join("|")===Array(+(m[1]||1)).fill(BOTH).join("|")||/^(b15|s11|s12|s13)$/.test(H.id)&&typing().join("|")===Array(+(m[1]||1)).fill(BOXED).join("|")?null:"NOTE "+typing().join("|");   // by the ruling of 2026-12-26, round 3
  if(c==="=quiet")return typing().length?"NOTE "+typing().join("|"):null;if(c==="=on"||c==="=off")return s.tick().checked===(c==="=on")?null:"FALSE the tick is "+(s.tick().checked?"on":"off");
  if((m=/^=has(\d):/.exec(c)))return s.notes().filter(x=>x.indexOf(v)>=0).length===+m[1]?null:"SILENT notes: "+s.notes().join("|");throw Error("no check "+c);};
 H.step=async function(p){var i=p.indexOf(":"),n=i<0?p:p.slice(0,i),a=i<0?undefined:p.slice(i+1),on=w.live();if(!DO[n])throw Error("no step "+n);var r=DO[n](a),bad=null;
  if(/^(type|paste|ime|untrusted)$/.test(n)&&/\S/.test(a)&&s.log()&&H.now&&w.live())bad="HOT still on in the breath after typing";await r;await calm();hook();return bad||H.lie();};
 H.now=true;
 H.run=async function(row){H.id=row.id;await H.start();var st=row.steps.split("|"),k,r;for(k=0;k<st.length;k++){r=st[k][0]==="="?H.check(st[k]):await H.step(st[k]);if(r)return{at:k+" "+st[k],bad:r,notes:s.log()?s.notes():[]};}return s.errs.length?{at:"end",bad:"ERROR "+s.errs.splice(0)[0]}:null;};
 H.state=function(){return s.log()?[w.live(),btn().textContent,line(),s.input().value,s.tick().checked,sent.join("/"),s.notes().join("|")].join(" ; "):"away "+w.live();};
 H.DO=DO;H.sent=sent;H.work=()=>work;H.btn=btn;H.line=line;H.typing=typing;H.wait=wait;H.asks=()=>asks;H.heldR=()=>heldR;H.other=other;H.calm=calm;H.hook=hook;H.vis=()=>vis;return H;
};
function gen(seed){var x=seed;return function(n){x=(x*1103515245+12345)&0x7fffffff;return(x>>8)%n;};}
var W=["talk",10,"stop",3,"loud",4,"quiet",3,"speak",12,"words",12,"app",14,"del1",3,"delall",3,"ws",3,"ime",4,"paste",4,"compstart",1,"compend",1,"other",3,"shift",2,"click",1,"arrow",1,"enter",5,"send",4,"bf",5,"hide",2,"show",3,"home",1,"chat",4,"hold",2,"grant",5,"deny",1,"holdreply",2,"reply",5,"holdread",2,"endread",5,"readaloud",2,"setval",1,"unsure",1,"sure",2,"tapword",2];
var bag=[];for(var i=0;i<W.length;i+=2)for(var j=0;j<W[i+1];j++)bag.push(W[i]);
var random=async function(H,seed,right){
 var r=gen(seed),len=6+r(9),S=H.s,out=[],trace=[],hw=0,tk=0,bad=null,k,off=false; /* off: Stop was pressed with Back and forth, the words still being worked out */
 await H.start();
 for(k=0;k<len&&!bad;k++){
  var s=k===0&&r(2)?(r(2)?"talk":"bf"):bag[r(bag.length)],away=!S.log();
  if(away)s=r(3)?"chat":"home";
  if(s==="tapword"&&(!S.d.querySelector(".vc-heard")))s="speak";
  if(right&&/^(app|del1|ime|paste)$/.test(s)&&H.btn().textContent==="Stop")s="speak";
  if(right&&!away&&s==="delall"&&H.btn().textContent==="Stop")s="words";
  var box=away?"":S.input().value,p=s,tok=null;
  if(s==="app"){tok="t"+ ++tk+"x";p="type:"+(box?box+" ":"")+tok;}if(s==="ime"){tok="\u304b"+ ++tk+"x";p="ime:"+tok;}if(s==="paste"){tok="t"+ ++tk+"x";p="paste:"+tok+" "+box;}
  if(s==="del1")p="type:"+box.slice(0,-1);if(s==="delall")p="type:";if(s==="ws")p=/\S/.test(box)?"shift":"type:"+box+" ";if(s==="setval")p="setval:lantern";if(s==="other")p="other:o"+k;
  if(s==="words"){if(!H.work().length)p="speak";else p="words:hw"+ ++hw+"x water";}
  out.push(p);
  var act=!away&&H.btn().textContent==="Stop",on=!away&&S.tick().checked,note0=away?0:S.notes().length,ty0=H.typing().length,s0=H.sent.length,isType=/^(type|ime|paste):/.test(p)&&/\S/.test(p.slice(p.indexOf(":")+1)),work0=H.work().length;
  var w0=H.work().slice(),op0=H.opens,wbad=await H.step(p);
  if(wbad){bad=wbad;break;}
  if(S.log()){
   var tn=H.typing().length-ty0,vb=S.input().value,want=p.slice(p.indexOf(":")+1);if(/^home|^chat/.test(p))tn=0;
   if(isType&&act&&off){if(tn!==0||S.notes().length-note0!==1||S.notes().slice(-1)[0]!==STOPPED)bad="NOTE not the Stop line";else if(S.tick().checked)bad="FALSE tick on";else if(vb!==want)bad="SENT box "+vb;else if(H.sent.length!==s0)bad="SENT";else if(H.btn().textContent!=="Talk"||S.w.live()||H.line())bad="HOT "+H.btn().textContent+H.line();}   // by the ruling of 2026-12-26, round 2
   else if(isType&&act){if(tn!==1)bad="NOTE said "+tn+" times";else if(H.typing().pop()!==(on?"Back and forth is off: you are typing. Tick it to go on.":"Talk was stopped: you are typing."))bad="NOTE wrong one";else if(S.notes().length-note0!==1)bad="NOTE more said";else if(S.tick().checked)bad="FALSE tick on";else if(vb!==want)bad="SENT box "+vb;else if(H.sent.length!==s0)bad="SENT";else if(H.btn().textContent!=="Talk"||S.w.live()||H.line())bad="HOT "+H.btn().textContent+H.line();}
   else if(tn)bad="FALSE said typing at "+p;
   // words that land: only of the listening still on, never with a letter typed since it began
   var m=/^words:(hw\d+x)/.exec(p);if(m){var landed=(vb+" "+H.sent.slice(s0).join(" ")).indexOf(m[1])>=0;
     if(landed&&(!act||w0[0].sess!==op0))bad="SENT words of a Talk that had ended";
     if(act&&!landed&&S.notes().length===note0&&w0[0].sess===op0)bad="SILENT";
   }
   H.sent.slice(s0).forEach(function(q){if(!/^(send|enter)/.test(p)&&/t\d+x|lantern/.test(q))bad="SENT by itself: "+q;if(!/^(send|enter|words)/.test(p)&&!bad)bad="SENT by itself "+q;});
   if(act&&H.btn().textContent==="Talk"&&S.notes().length===note0&&H.sent.length===s0&&!/^(bf|home|chat|readaloud)/.test(p))bad="SILENT Talk went off at "+p;
  }
  if(!S.log()||H.btn().textContent!=="Stop")off=false;else if((p==="stop"||p==="talk")&&act&&on)off=true;
  trace.push(H.state());
 }
 if(S.errs.length)bad="ERROR "+S.errs.splice(0)[0];
 return{seed:seed,steps:out,bad:bad,trace:trace,notes:S.log()?S.notes():[]};
};
(async function(){
 var DIR=path.join(__dirname,"fixtures","review_1268_talk_typing"),J=f=>JSON.parse(fs.readFileSync(path.join(DIR,f),"utf8")),rows=J("inputs.json"),KNOWN=J("known.json"),n=0,known=0,fail=0,ended=0,h=null,i,b,k;
 try{
  h=await drive();
  for(var row of rows){n++;b=await h.run(row);k=KNOWN[row.id];b=b&&b.at+" -> "+b.bad;
   if(!b){if(k)console.log("KNOWN NOW RIGHT "+row.id);}else if(k&&k.did===b)known++;else{fail++;console.log("FAIL "+row.id+" "+row.steps+"   "+b);}}
  var N=+(process.env.RANDOM||150),from=+(process.env.SEED||40000);
  for(i=from;i<from+N;i++){n++;b=await random(h,i);if(/you are typing/.test(b.trace.join()))ended++;if(b.bad){fail++;console.log("FAIL at random "+i+": "+b.bad+"   "+JSON.stringify(b.steps));}}
  if(N>=100&&ended<20){fail++;console.log("FAIL the orders at random hardly ever type while Talk is on: "+ended);}
 }catch(e){fail++;console.log("FAIL the test did not run to its end: "+(e&&e.stack));}
 process.exitCode=fail?1:0;
 process.stdout.write(n+" rows: "+(n-known-fail)+" right ("+ended+" at random ended by typing), "+known+" known, "+fail+" fail\n"+(fail?"":"ALL REVIEW TALK TYPING 1268 CHECKS PASS\n"),function(){process.exit(process.exitCode);});
})();
