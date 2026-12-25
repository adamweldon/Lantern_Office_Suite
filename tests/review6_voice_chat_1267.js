// review6_voice_chat_1267.js -- the sixth review of Chat's microphone (RES_MIC, VOICE_CHAT, VOICE_TILE_EAR) and of Read aloud under a
// reply (VOICE_REPLY), by a reviewer who did not write them. 117 orders of microphone events by hand and 100 at random: after every step, how
// many microphones are on, what the page says, what was sent. 190 replies by hand and 300 at random: the page's lines, by a walk of this
// file's own, against the text handed to the voice. Stand-ins for the model, the microphone, the sound card and the voice; the
// page's waits of a tenth of a second and more are made a tenth, and the microphone beats ten times as fast.
// A step is event[:text][/mN microphones on after it][/sN questions sent in all]. KNOWN rows were wrong when written and count
// only while they are wrong the same way: tests/fixtures/review6_1267_voice_chat/FINDINGS.md. About three minutes.
// Usage: node tests/review6_voice_chat_1267.js [inner source]
"use strict";
var fs=require("fs"),path=require("path"),M=require("./review3_voice_lib.js"),wait=M.K.wait,X=10;
var DIR=path.join(__dirname,"fixtures","review6_1267_voice_chat"),json=f=>JSON.parse(fs.readFileSync(path.join(DIR,f),"utf8"));
var KNOWN=json("known.json"),n=0,known=0,fail=0,seen={},count={},FOUND=process.env.FOUND?{}:null;
function row(set,name,bad){var g=bad?bad[0]:"RIGHT",how=bad?bad.slice(1).join(" ; ").slice(0,160):"",k=KNOWN[name];n++;seen[name]=1;count[set]=count[set]||{};count[set][g]=(count[set][g]||0)+1;
 if(!bad){if(k)console.log("KNOWN NOW RIGHT ("+k.grade+") "+name);return;}if(FOUND)FOUND[name]={grade:g,how:how};if(k&&k.grade===g&&k.how===how){known++;return;}fail++;console.log("FAIL "+name+": "+g+" "+how+(k?"   (known: "+k.grade+" "+k.how+")":""));}
process.on("unhandledRejection",e=>{fail++;console.log("FAIL a rejection nobody caught: "+(e&&e.message||e));});
// ---- the microphone
var micRun=async function(E,out){
 var gum=[],tracks=[],vis="visible",loudUntil=0,silentCard=false,card=true,now=()=>Date.now(),speaking=null,capi=null;
 var s=await M.page(null,{mute:true,before:function(x){
  var st=x.setTimeout,si=x.setInterval;x.setTimeout=function(f,ms){var a=[].slice.call(arguments,2);return st.apply(x,[f,ms>=100?ms/X:ms].concat(a));};x.setInterval=function(f,ms){return si.call(x,f,ms>=100?ms/X:ms);};
  Object.defineProperty(x.document,"visibilityState",{get:()=>vis});Object.defineProperty(x.document,"hidden",{get:()=>vis==="hidden"});
 }}),w=s.w,d=s.d;
 w.navigator.mediaDevices.getUserMedia=function(){return new Promise(function(ok,no){gum.push({ok:function(){var t={readyState:"live",enabled:true,kind:"audio",onended:null,h:[],stop:function(){t.readyState="ended";},addEventListener:function(n,f){t.h.push(f);},removeEventListener:function(){}};tracks.push(t);var S={getTracks:()=>[t],getAudioTracks:()=>[t],active:true};ok(S);},no:function(n){var e=new Error("Permission denied");e.name=n||"NotAllowedError";no(e);}});});};
 function live(){return tracks.filter(t=>t.readyState==="live").length;}
 // the microphone's own beat: blocks to every box while a track is live
 var small=new Float32Array(2048),big=new Float32Array(2048),i;for(i=0;i<2048;i++){small[i]=1e-4;big[i]=i%40<20?.3:-.3;}
 var pump=setInterval(function(){if(!live()||silentCard)return;var x=now()<loudUntil?big:small;w.boxes.slice(-3).forEach(function(b){if(b.onaudioprocess)b.onaudioprocess({inputBuffer:{getChannelData:()=>x}});});},12);
 // the voice: speaks until told
 var V=s.V;var vl=V.listen;function hush(v){var h=speaking;speaking=null;if(h)h(v);}
 V.say=function(t){hush(false);s.says.push(t);var h={error:null,unread:{count:0,say:""},stop:()=>hush(false)};h.done=new Promise(ok=>{speaking=ok;});return h;};V.stop=function(){hush(false);};V.listen=function(q){hush(false);return vl(q);};w.addEventListener("hashchange",()=>hush(false));V.play=V.say;
 var AC=w.AudioContext;w.AudioContext=function(){AC.call(this);var c=this.createMediaStreamSource;this.createMediaStreamSource=function(){if(!card)throw new Error("no card");return c.apply(this,arguments);};};var held=[],fmode="hold";w.fetch=function(u,f){var b=null;try{b=JSON.parse(f.body);}catch(e){}if(!b||!b.messages)return Promise.reject(new Error("no network"));if(fmode==="throw")throw new Error("broken");if(fmode==="off")return Promise.reject(new Error("Failed to fetch"));return new Promise(function(ok,no){held.push(function(t){t===null?no(new Error("Failed to fetch")):ok({ok:true,status:200,json:()=>Promise.resolve({choices:[{message:{content:t},finish_reason:"stop"}]})});});});};
 w.Lantern.chatTools.push({id:"r6",init:c=>{capi=c;}});
 var sent=0,watch=null;function me(n){return n.nodeType===1&&/margin-left:\s*auto/.test(n.getAttribute("style")||"")&&n.style.maxWidth!=="92%"||n.nodeType===1&&n.style.marginLeft==="auto";}
 function btn(){return s.log()?[].filter.call(s.log().parentNode.querySelectorAll("button"),b=>/^(Talk|Stop)$/.test(b.textContent)&&/Talk to the AI|Stop listening/.test(b.getAttribute("aria-label")||""))[0]:null;}
 function ear(){return s.log()?null:[].filter.call(d.querySelectorAll("button"),b=>b.textContent==="Listen"||b.getAttribute("aria-label")==="Stop listening")[0];}
 function line(){return s.log().nextSibling.textContent;}
 function hookLog(){if(s.log()&&watch!==s.log()){watch=s.log();new w.MutationObserver(function(r){r.forEach(q=>[].forEach.call(q.addedNodes,n=>{if(me(n))sent++;}));}).observe(watch,{childList:true});}}
 function key(t,k,sh){t.dispatchEvent(new w.KeyboardEvent("keydown",{key:k,bubbles:true,cancelable:true,shiftKey:!!sh}));}
 function go(h){w.location.hash=h;}
 function send(){s.press(/^Send$/);}
 var RULE="how much paracetamol can i give my child";
 var DO={talk:()=>{var b=btn();if(b)b.click();},stop:()=>{var b=btn();if(b&&b.textContent==="Stop")b.click();},grant:()=>{var g=gum.shift();if(g)g.ok();},grantall:()=>gum.splice(0).forEach(g=>g.ok()),grantsilent:()=>{silentCard=true;gum.splice(0).forEach(g=>g.ok());},deny:()=>{var g=gum.shift();if(g)g.no();},
 loud:()=>{loudUntil=now()+60;return wait(60);},noise:async t=>{loudUntil=now()+ +t/X*1.3;await wait(+t/X*1.3);},quiet:t=>wait(+t/X*1.1),type:t=>s.input()&&s.type(t.replace(/_/g," ")),send:send,enter:()=>s.input()&&key(s.input(),"Enter"),shiftenter:()=>s.input()&&key(s.input(),"Enter",true),
 enterfocus:()=>{var a=d.activeElement;if(a===s.input())key(a,"Enter");else DO.talk();},
 rule:()=>{s.input()&&s.type(RULE);s.input()&&key(s.input(),"Enter");},rulesend:()=>{s.input()&&s.type(RULE);send();},chip:()=>{var c=d.querySelector(".suite-chips button,.suite-chips a,#workspace a[href^='#'],a[href='#ai']");if(c){c.click();if(c.getAttribute("href"))go(c.getAttribute("href"));}},
 toolsend:()=>s.log()&&capi.send("hello there"),toolrule:()=>s.log()&&capi.send(RULE),latersend:()=>new Promise(r=>setTimeout(()=>{s.log()&&capi.send("hello there");r();},5)),laterrule:()=>new Promise(r=>setTimeout(()=>{s.log()&&capi.send(RULE);r();},5)),
 failsend:()=>{fmode="off";s.log()&&s.type("hello");send();},offsend:()=>{fmode="off";s.log()&&s.type("hello");send();},throwsend:()=>{fmode="throw";s.log()&&s.type("hello");send();},
 tile:go,open:go,home:()=>go("home"),back:()=>w.history.back(),clear:async()=>{go("home");await wait(25);go("chat");},restore:()=>w.history.back(),
 flick:()=>{go("home");go("chat");},homegrant:()=>{go("home");DO.grant();},stopgrant:()=>{DO.stop();DO.grant();},sendgrant:()=>{send();DO.grant();},
 hide:()=>{vis="hidden";d.dispatchEvent(new w.Event("visibilitychange"));},show:()=>{vis="visible";d.dispatchEvent(new w.Event("visibilitychange"));},pagehide:()=>{w.dispatchEvent(new w.Event("pagehide"));},
 readaloud:()=>{var b=d.querySelectorAll(".vc-read");if(b.length)b[b.length-1].click();},reply:()=>{held.splice(0).forEach(f=>f("The pump is on."));},replytalk:async()=>{held.splice(0).forEach(f=>f("The pump is on."));for(var k=0;k<200&&capi.busy();k++)await Promise.resolve();DO.talk();},stopreply:()=>s.press(/^Stop answering$/),
 ask:async t=>{s.type(t);send();for(var k=0;k<60&&capi.busy();k++){DO.reply();await wait(4);}await wait(12);},
 bf:()=>{var t=s.tick();if(t)t.click();},bfoff:()=>{var t=s.tick();if(t&&t.checked)t.click();},speechend:()=>hush(true),trackend:()=>{tracks.forEach(t=>{if(t.readyState==="live"){t.readyState="ended";if(t.onended)t.onended({});t.h.forEach(f=>f({}));}});},
 ear:()=>{var b=ear();if(b)b.click();},stopear:()=>{var b=ear();if(b&&b.textContent==="Stop")b.click();},earspeak:()=>s.press(/^Hear it$/),play:()=>{var b=s.buttons(/^\u25b6 Play$/)[0];if(b)b.click();},
 escape:()=>key(d.body,"Escape"),help:()=>{var b=s.buttons(/^\?$/)[0];if(b)b.click();},emptystatus:()=>capi.status(""),badcard:()=>{card=false;},working:async()=>{for(var k=0;k<800&&!/Working/.test(s.log()?line():"Working");k++)await wait(0);if(!/Working/.test(line()))console.log("  never seen: Working");},workingbf:()=>new Promise(ok=>{var o=new w.MutationObserver(()=>{if(/Working/.test(line())){o.disconnect();DO.bf();ok();}});o.observe(s.log().nextSibling,{childList:true,characterData:true,subtree:true});setTimeout(ok,900);}),idle:async()=>{for(var k=0;k<600&&capi.busy();k++)await wait(5);}};
 function wrong(){var on=live(),l,b,t;if(on>1)return["TWO",on+" on"];if(on&&speaking&&s.log())return["HOT","on while it reads aloud"];
  if(s.log()){l=line();b=btn().textContent;if(/Listening/.test(l)&&!on)return["LIE",l];if(on&&b!=="Stop")return["HOT","the button says "+b];if(on&&!/Listening|Waiting for sound/.test(l))return["BLANK","the line says '"+l+"'"];if(/Waiting for sound/.test(l)&&b!=="Stop")return["LIE",l];return null;}
  t=ear();l=t?t.parentNode.parentNode.textContent:"";if(/Speak, then pause\./.test(l)&&!on)return["LIE","the tile says Speak"];if(on&&!(t&&t.textContent==="Stop"))return["HOT","nothing on the page says so"];return null;}
 async function run(e,both){
  gum=[];card=true;fmode="hold";silentCard=false;loudUntil=0;vis="visible";held.splice(0).forEach(f=>f("x"));go("home");await wait(15);
  for(var g=0;g<40&&capi&&capi.busy();g++){held.splice(0).forEach(f=>f("x"));await wait(4);}
  go("chat");await M.until(s.log);await wait(12);hookLog();s.type("");sent=0;var bad=null,k,x,p,ev,arg,b4;both=false;
  var steps=e.steps.split(" ");
  for(k=0;k<steps.length&&!bad;k++){p=steps[k].split("/");x=p[0].split(":");ev=x[0];arg=x[1];b4=sent;var wasChat=!!s.log(),bfWas=s.log()&&s.tick()&&s.tick().checked,hadRead=!!d.querySelector(".vc-read"),onWas=live(),stopWas=btn()&&btn().textContent==="Stop";if(!DO[ev])throw Error("no event "+ev);
   if(ev==="bf")both=true;await DO[ev](arg);await wait(/^working/.test(ev)?0:/^(open|tile|home|back|clear|restore|flick|homegrant)$/.test(ev)?22:7);hookLog();
   var r=wrong();if(r){await wait(20);var r2=wrong();if(r2&&r2[0]===r[0])bad=r.concat(steps[k]);}
   p.slice(1).forEach(function(c){if(bad)return;var v=+c.slice(1);if(c[0]==="m"&&live()!==v)bad=[live()>v?"HOT":"DEAF",live()+" on, "+v+" wanted",steps[k]];if(c[0]==="s"&&sent!==v)bad=[sent>v?"SENT":"UNSENT",sent+" sent, "+v+" wanted",steps[k]];});
   if(!bad&&e.auto){var must=!(ev==="open"&&arg==="chat"&&wasChat)&&(/^(home|open|tile|flick|homegrant)$/.test(ev)||(ev==="stop"&&stopWas)||(ev==="readaloud"&&hadRead)||(/send|enter|rule/i.test(ev)&&sent>b4)||(ev==="quiet"&&+arg>=9500&&!bfWas)||ev==="trackend"&&!(s.tick()&&s.tick().checked));if(must&&live())bad=["HOT","still on after "+ev,steps[k]];}
   if(!bad&&!both&&sent>b4&&!/send|enter|rule|ask|chip/.test(ev))bad=["SENT","by itself",steps[k]];
  }
  vis="visible";gum.splice(0).forEach(g=>g.ok());await wait(4);if(!bad&&live()>(btn()&&btn().textContent==="Stop"||ear()&&ear().textContent==="Stop"?1:0))bad=["HOT","after late yeses","end"];go("home");await wait(18);if(!bad&&live())bad=["HOT","on after it was left","end"];
  tracks.forEach(t=>t.readyState="ended");tracks=[];out(e,bad);
 }
 for(var e of E)await run(e);
 clearInterval(pump);var errs=s.errs;s.close();return errs;
};
// orders put together at random; what must be so after a leave, a Stop, a send, Read aloud and a long silence is worked out as they run
function randomOrders(seed,N){function rnd(){seed=(seed*1103515245+12345)&0x7fffffff;return seed/0x7fffffff;}
 var W=['talk',9,'grant',9,'grantall',2,'stop',3,'deny',1,'loud',5,'quiet:1500',4,'quiet:9500',1,'type:hello',3,'send',3,'enter',3,'rule',2,'rulesend',1,'toolsend',1,'toolrule',1,'laterrule',1,'failsend',1,'throwsend',1,'home',1,'open:chat',2,'back',1,'flick',1,'homegrant',1,'stopgrant',1,'sendgrant',1,'readaloud',3,'reply',4,'replytalk',1,'bf',2,'bfoff',1,'speechend',3,'trackend',1,'working',0,'open:voice',1,'ear',2,'stopear',1,'escape',1,'emptystatus',0,'help',1,'open:calculator',1,'grantsilent',0],P=[],R=[],i,j;for(i=0;i<W.length;i+=2)for(j=0;j<W[i+1];j++)P.push(W[i]);
 for(i=0;i<N;i++){var o=[],k=8+Math.floor(rnd()*10);if(rnd()<.6)o.push("talk");while(k--)o.push(P[Math.floor(rnd()*P.length)]);R.push({id:"x"+(i+1),name:"random "+(i+1),auto:1,steps:o.join(" ")});}return R;}
// ---- Read aloud
var SAY=["Some lines here are Lantern\u2019s working: see the screen.","The answer follows.","A number is missing in a line here: see the screen.","An earlier reply that Lantern sent back is here: see the screen.","The same reply is here again.","More is shown here: see the screen.","Nothing of this reply can be read aloud: see the screen."],WORK=1,ANSWER=2,GAP=4,SENT=8,SAME=16,BOX=32,NONE=64;
function flat(t){return String(t).replace(/\s+/g," ").trim();}
function none(t){return t.replace(/\s+/g,"");}
function css(n,p){return (n.getAttribute("style")||"").split(";").map(x=>x.split(":")).filter(x=>x[0].trim()===p).map(x=>x[1].trim())[0]||"";}
function what(n){var c=" "+(n.getAttribute("class")||"")+" ",f=n.firstElementChild;if(/ vc-/.test(c))return"voice";if(n.style.marginLeft==="auto"||/margin-left:\s*auto/.test(n.getAttribute("style")||""))return"me";if(/ physresult /.test(c))return"answer";if(/max-width:\s*92%/.test(n.getAttribute("style")||""))return f&&/mono/.test(f.getAttribute("style")||"")?"sums":"reply";return"box";}
// this review's own walk: what stands on the page as lines; a table, picture, code box or closed part is marked
function walk(w,top,keep){var out=[],buf="",deep=0;function cut(){buf.split("\n").forEach(l=>{l=flat(l);if(l)out.push({t:l,may:deep?BOX:0});});buf="";}
 (function v(n){if(n.nodeType===3){buf+=n.data;return;}if(n.nodeType!==1)return;var T=n.tagName.toUpperCase(),cs=w.getComputedStyle(n);if(cs.display==="none"||n.hidden||/^(STYLE|SCRIPT|TEMPLATE)$/.test(T))return;
  if(/^(BUTTON|SELECT|INPUT|TEXTAREA|OPTION)$/.test(T)){buf+=" ";return;}
  var pic=/^(SVG|CANVAS|IMG|VIDEO|AUDIO|IFRAME)$/.test(T),special=!keep&&(/^(TABLE|PRE|DETAILS)$/.test(T)||/(^| )(suite-chips|la-song)( |$)/.test(n.getAttribute("class")||"")||/mono/.test(css(n,"font-family")+css(n,"font"))),blk=pic||special||/^(block|flex|grid|list-item|table|table-row|table-cell)$/.test(cs.display)||T==="BR";
  if(blk)cut();if(pic){out.push({t:"<"+T+">",may:BOX});return;}var was=out.length;if(special)deep++;[].forEach.call(T==="DETAILS"&&!n.open?[].slice.call(n.children,0,1):n.childNodes,v);if(blk)cut();if(special)deep--;if(special&&out.length===was&&/\S/.test(n.textContent))out.push({t:"<buttons>",may:BOX});})(top);cut();return out;}
function page(w,me){var ns=[],n,L=[],prev=null;for(n=me.nextElementSibling;n&&what(n)!=="me";n=n.nextElementSibling)if(what(n)!=="voice")ns.push(n);
 ns.forEach(function(n,k){var k1=what(n),l=walk(w,n),nxt,sums=[],made=[],ans="",sent=false,same=false,firstA=true,j,inn=false;
  if(k1==="sums"){l.forEach(x=>x.may=WORK);L=L.concat(l);return;}
  if(k1==="answer"){var raw="";for(j=k-1;j>=0;j--)if(what(ns[j])==="reply"){raw=(/^\s*ANSWER:.*$/m.exec(ns[j].textContent)||[""])[0];break;}l.forEach(x=>{x.may=/\{\s*(?:result|ans)\d*\s*\}/i.test(x.t)||/\?/.test(x.t)&&/\{[^{}]*\}/.test(raw)&&(x.t.match(/\?/g)||[]).length>(raw.replace(/\{[^{}]*\}/g,"").match(/\?/g)||[]).length?GAP:0;});L=L.concat(l);return;}
  if(k1==="box"){if(n.tagName==="P"&&/\bmuted\b/.test(n.className)&&/\u2026$/.test(flat(n.textContent)))l.forEach(x=>x.may=WORK);if(/la-sources/.test(n.className))l.forEach((x,i)=>{if(i)x.may|=BOX;});L=L.concat(l);return;}
  for(j=k+1;j<ns.length&&what(ns[j])!=="reply";j++){nxt=ns[j];var x=what(nxt),tx=flat(nxt.textContent);if(x==="sums")sums=sums.concat(nxt.textContent.split("\n"));if(x==="answer"&&!ans)ans=nxt.textContent;if(/^Lantern made /.test(tx))made.push(none(tx).replace(/\*/g,""));if(nxt.tagName==="P"&&/^Lantern .*again\u2026$/.test(tx))sent=true;}
  same=prev===n.textContent;prev=n.textContent;
  var twice={};l.forEach(function(x,i){var t=x.t,m;x.may|=(sent?SENT:0)|(same?SAME:0);
   if((m=/^\**MAKE ([A-Z][A-Z ]*?)\**\s*:\**\s*(.*)$/.exec(t))){var rest=l.slice(i+1).map(y=>y.t),en=rest.findIndex(y=>/^\**(?:END\b|ANSWER\s*:|MAKE [A-Z][A-Z ]+:)/i.test(y)),id=t+"\n"+rest.slice(0,en).join("\n");inn=en>=0&&/^\**END\**$/.test(rest[en])&&(twice[id]||made.some((h,q)=>h.indexOf(none(m[2]).replace(/\*/g,""))>=0&&(made.splice(q,1),true)));if(inn)twice[id]=1;}
   if(inn){x.may|=WORK;if(/^\**END\**$/.test(t))inn=false;}
   if(/^=/.test(t)&&sums.some((s,q)=>none(s)===none(t)&&/^\s*->\s/.test(sums[q+1]||"")&&!/->\s*error/.test(sums[q+1])))x.may|=WORK;
   if(/^ANSWER:/.test(t)&&firstA){firstA=false;if(ans&&(/\{/.test(t)||none(t.slice(7)).replace(/[*`#]/g,"")===none(ans).replace(/[*`#]/g,"")))x.may|=ANSWER;}
   if(/\{\s*(?:result|ans)\d*\s*\}/i.test(t))x.may|=GAP;});
  L=L.concat(l);});return L;}
// the way through with the fewest faults
function judge(L,I){var memo={},o=[],i=0,j=0,m=0,u=0,over=[];
 function best(i,j,m,u){var k=i+","+j+","+m+","+u;if(memo[k])return memo[k];var c=1e9,h="end",fx=i<I.length?SAY.indexOf(I[i]):-1,x;function tr(v,n){if(v<c){c=v;h=n;}}
  var idle=m&&(m&~u&~NONE)?4:0;if(i===I.length&&j===L.length)c=idle;
  if(fx>=0)tr(best(i+1,j,m|1<<fx,u)[0]+.001,"fix");
  if(i<I.length&&j<L.length&&I[i]===L[j].t)tr(best(i+1,j+1,0,0)[0]+idle,"read");if(i<I.length&&fx<0){tr(best(i+1,j,m,u)[0]+100,"unseen");}
  if(j<L.length){x=(L[j].may|NONE)&m;tr(best(i,j+1,m,u|x)[0]+(x?.0001:m?6:10),x?"told":m?"untrue":"silent");}
  return memo[k]=[c,h];}
 while(i<I.length||j<L.length){var h=best(i,j,m,u)[1];if(h==="fix")m|=1<<SAY.indexOf(I[i++]);else if(h==="read"){if(m&~u&~NONE)o.push(["FALSE","nothing left out for: "+SAY.filter((s,q)=>(m&~u)&1<<q)[0]]);i++;j++;m=u=0;}else if(h==="unseen"){o.push([L.some(l=>l.t===I[i])?"ORDER":"UNSEEN",I[i]]);i++;}else{if(h==="told"){u|=L[j].may&m;if(/[A-Za-z]{3}/.test(L[j].t)&&(L[j].may&m&(GAP|SENT)))over.push([L[j].may&m&GAP?"GAP":"SENT",L[j].t]);}else o.push([h==="untrue"?"FALSE":"SILENT",L[j].t]);j++;}}
 if(m&~u&~NONE)o.push(["FALSE","nothing left out for the last sentence"]);if(m&NONE&&(I.length>1||L.some(l=>/[^\W_]/.test(l.t))))o.push(["SILENT",(L[0]||{}).t+""]);
 var R=["UNSEEN","SILENT","FALSE","ORDER"];o.sort((a,b)=>R.indexOf(a[0])-R.indexOf(b[0]));return{bad:o[0]||null,over:over};}
var readRun=async function(R,out){var s=await M.page(null,{mute:true}),w=s.w,self={tries:0,missed:0};
 for(var r of R){await s.fresh();var log=s.log(),had=log.children.length;s.queue=[].concat(r.r).map(t=>({text:t}));if(r.r==="")s.queue=[""];s.input().value=r.q;s.press(/^Send$/);await wait(3);await s.idle();
  var me=log.children[had];while(me&&what(me)!=="me")me=me.nextElementSibling;var b=me;while(b&&!/vc-read/.test(b.className||""))b=b.nextElementSibling;s.says.length=0;if(b)b.click();await wait(1);
  var L=page(w,me),I=s.says.join("\n").split("\n").map(flat).filter(Boolean),j=judge(L,I),g=j.bad;if(!g&&!b&&L.length)g=["NOBUTTON",""];if(!g&&L.length&&!I.length)g=["SILENT","nothing handed over"];
  // the judge tried on itself
  var q=self.tries%Math.max(I.length,1),F=x=>SAY.indexOf(x)>=0;self.tries++;if(!judge(L,I.concat("Give 7 mg to nobody.")).bad)self.missed++;if(I[q]&&!F(I[q])&&!F(I[q-1])&&!F(I[q+1])){self.tries++;if(!judge(L,I.slice(0,q).concat(I.slice(q+1))).bad)self.missed++;}
  out(r,g,j.over,L,I);}
 var e=s.errs;s.close();return{errs:e,self:self};};
var randomReplies=function(seed,N){function rnd(){seed=(seed*1103515245+12345)&0x7fffffff;return seed/0x7fffffff;}function P(a){return a[Math.floor(rnd()*a.length)];}var no=0,out=[];
 var words=["Give it with food","Never with alcohol","Stop if a rash comes","Max 4 doses in 24 h","Give 7.5 mL","1/2 tablet","wait 30 min","+","---","***","...","=","= 5 mL","=5*4","=15*12 mg","=ANS/3","=1/0","=SUM(1,2","=2+2 # sum","== 4","{result} mg","Give {ANS} mg, not {ANS2}","{resultat} mg","ANSWER: {{result}} mg","ANSWER: Give {result} mg. Clear?","MAKE TABLE: Doses\nkg | mL\n5 | 9\nEND","MAKE TABLE: A\nNever more\nEND","=15*12","=15*12\nANSWER: {result} mg","=180/3","{ result } mL?","{dose} mL","ANSWER: {result} mg","ANSWER: {result} mg, {result} mg?","ANSWER: {ANS1} or {ANS2}","**ANSWER**: 5","ANSWER: Is ? right","ANSWER: 5 mL","Answer: 6 mL","ANSWER","SOURCE: the box","QUOTE: \"give 5 mL\"","NEED: his age","LOOKUP: fever","LESSON: Fever","MODULES: health","MAKE TABLE: Doses\nkg | mL\n5 | 2\nEND","MAKE TABLE: Doses\nkg | mL\n5 | 2","MAKE TABLE: A\nbad\nEND","MAKE CARDS: Fever\nQ: hot?\nA: yes\nEND","MAKE DOC: Note\n# Note\nNever 5 at once\nEND","MAKE SURE: door shut","END","```\n=4*4\n5 mL\n```","```js\nx = {result}\n```","| a | b |\n|---|---|\n| 1 | 2 |","# Dose","> 5 mL","- 5 mL","2) 6 mL","\u26a0 Hot","5\u00a0mL \u2013 6\u202fmL","Some lines here are not mine\u2026","Lantern reads it again\u2026","The answer follows.","\u4e0d\u8981 5 mL","<b>5</b> mL","&lt;5 mL","PROPOSE MODULE","<think>\n9 mL\n</think>"];
 function rep(){var k=1+Math.floor(rnd()*7),o=[];while(k--){var t=P(words);if(rnd()<.5&&/[a-z]$/.test(t)&&!/\n/.test(t))t+=" "+(++no%90);o.push(t);}return o.join(P(["\n","\n","\n\n"]));}
 for(var i=0;i<N;i++){var r=[rep()];while(rnd()<.4)r.push(rep());out.push({id:"y"+(i+1),q:P(["15 mg per kg for 12 kg, 3 a day","how much syrup","make a table of doses","what is 5*4"]),r:r});}return out;};
(async function(){
 var a=await micRun(json("events.json").concat(randomOrders(1267,100)),(e,b)=>row(e.auto?"microphone, at random":"microphone, set "+e.set,"mic "+e.id+": "+e.name,b));
 var z=await readRun(json("replies.json"),(r,g)=>row("replies, set "+r.set,"reply "+r.id+(r.safety?" (safety)":""),g)),y=await readRun(randomReplies(612,300),(r,g)=>row("replies, at random","reply "+r.id,g));
 row("the judge itself","a line gone or one more is seen, "+(z.self.tries+y.self.tries>400?"over 400 tries":"too few tries"),z.self.missed+y.self.missed?["FALSE",JSON.stringify([z.self,y.self])]:null);
 var errs=a.concat(z.errs,y.errs);if(errs.length){fail++;console.log("FAIL errors on the page: "+errs.slice(0,3).join(" / "));}
 Object.keys(KNOWN).forEach(k=>{if(!seen[k]){fail++;console.log("FAIL known, and no such row: "+k);}});
 Object.keys(count).forEach(k=>console.log(k+": "+Object.keys(count[k]).sort().map(g=>g+" "+count[k][g]).join(", ")));if(FOUND)fs.writeFileSync(process.env.FOUND,JSON.stringify(FOUND,null,1)+"\n");
 console.log(n+" rows, "+known+" known, "+fail+" fail");if(!fail)console.log("ALL REVIEW6 VOICE CHAT 1267 CHECKS PASS");process.exit(fail?1:0);
})();
