// review2_restore_join_1266.js -- a second review of what counts as "here already" when a backup is joined
// (RESTORE_JOIN), after its mend, by a reviewer who wrote neither. By hand: tests/fixtures/review2_1266_restore_join/
// pairs.json (want: added, copied, here already). By chance: 2 to 4 computers that edit, rename, delete, duplicate and
// join each other's backups (new and old ones) for 12 rounds, in each joinable group; after every Join nothing here has
// changed, every document of the file stands here (first id, content, name less its endings), the counts add up, the
// same file again adds nothing; and with nobody editing the lists stop growing. See FINDINGS.md there.
// Usage: node tests/review2_restore_join_1266.js [inner source]
"use strict";
var fs = require("fs"), path = require("path"), vm = require("vm");
var src = fs.readFileSync(process.argv[2] || path.join(__dirname, "..", "src", "lantern.inner.html"), "utf8");
function mod(n) { return src.slice(src.indexOf("// MODULE: " + n + " - START\n"), src.indexOf("// MODULE: " + n + " - END\n")); }
var w = { Lantern: {} }; w.window = w; vm.createContext(w); vm.runInContext(mod("RESTORE_GROUPS") + mod("RESTORE_JOIN"), w);
var plan = w.Lantern.backupJoin.plan, whole = w.Lantern.backupGroups.whole, pass = 0, fail = 0, known = 0, Q = " (copy from backup)";
var KNOWN = ["history of a copy that is here under its first id"];
function row(name, good, why) {
  var k = KNOWN.indexOf(name) >= 0;
  if (good) { pass++; if (k) console.log("KNOWN NOW RIGHT " + name); }
  else if (k) { known++; console.log("known " + name + "  " + why); }
  else { fail++; console.log("FAIL " + name + "  " + String(why).slice(0, 1500)); }
}
function cp(o) { return JSON.parse(JSON.stringify(o)); }
JSON.parse(fs.readFileSync(path.join(__dirname, "fixtures", "review2_1266_restore_join", "pairs.json"), "utf8")).forEach(function (q) {
  var r = plan(q.key, cp(q.here), cp(q.file)), got = [r.add, r.copy, r.same].join();
  row(q.name, (q.want === null || got === q.want.join()) && Object.keys(q.here).every(function (i) { return JSON.stringify(q.here[i]) === JSON.stringify(r.value[i]); }), "got " + got + ", right " + q.want);
});
// B kept only the copy it made of A's letter, and has snapshots of it; A has the letter itself. The copy is "here
// already", its snapshots are added under an id no document here has: History drops them when it is next opened
(function () {
  var docs = plan("writer.docs", { p: { id: "p", title: "Plan", html: "X", updated: 1 } }, { pbk1: { id: "pbk1", title: "Plan" + Q, html: "X", updated: 1 } });
  var s = plan("writer.snaps", {}, { s1: { id: "s1", docId: "pbk1", label: "Manual", html: "an older try", taken: 3 } });
  row(KNOWN[0], Object.keys(s.value).every(function (k) { return !!docs.value[s.value[k].docId]; }), "a snapshot added for no document");
})();

// the swapping: seed, group, computers, rounds, {few: few values, so that contents meet again; stale: old backups too;
// sim: all export first, then all join}
var F={"writer.docs":["title","html"],"cards.decks":["title","cards"],"invoice.docs":["customer","items"],"draw.kept":["title","shapes"],"sheet.docs":["title","cells"],"writer.snaps":["label","html"],"slides.docs":["title","slides"]};
function can(v){return Array.isArray(v)?"["+v.map(can).join()+"]":v&&typeof v==="object"?"{"+Object.keys(v).sort().map(k=>k+":"+can(v[k])).join()+"}":JSON.stringify(v);}
function stem(id){for(var m;(m=/^(.*)bk[1-9]\d*$/.exec(id));)id=m[1];return id;}
function nm(t){for(var m;(m=/^(.*?) ?\(copy from backup( \d+)?\)$/.exec(t));)t=m[1];return t==="Untitled"?"":t;}
function body(d,f){var o=cp(d);delete o.id;delete o.updated;delete o[f];return can(o);}
var simulate = function (seed,key,n,rounds,opt){var s=seed*7919+17;function r(k){s=(s*1103515245+12345)%2147483648;return Math.floor(s/2147483648*k);}function pk(a){return a[r(a.length)];}
 var f=F[key][0],c=F[key][1],pcs=[],bad=[],t=1,uid=0,i;
 var L=key==="draw.kept",long="A long name of a drawing that a person gave to it so as to find it again next year";
 var names=["Plan","Roof","","Plan","Roof (copy from backup)","Untitled","plan","Notes (copy from backup) old"].concat(L?[long.slice(0,80),long.slice(0,70)+" 2",long.slice(0,61)+"\ud83d\ude00\ud83d\ude00 x"]:[]);
 function val(){var x=opt.few?r(4):r(1000);return c==="html"?"text "+x:c==="cells"?{A1:""+x}:c==="items"?[{d:"x",q:1,p:x}]:c==="cards"?[{f:"a",b:"b",box:x%3,due:x}]:[{t:"line",x:x}];}
 function mk(){var id=pk(["m","q","z"])+(++uid)+pk(["","","","bk1","bk2","7"]),o={id:id};o[f]=pk(names);o[c]=val();o.updated=t++;if(key==="invoice.docs"){o.num=uid;}if(key==="writer.snaps")o.docId="d"+r(3);return o;}
 function putk(g,o){if(L){for(var k in g)if(k!==o.id&&g[k].title.toLowerCase()===o.title.toLowerCase())return;}g[o.id]=o;}
 var base={};for(i=0;i<3;i++){var o=mk();putk(base,o);}
 for(i=0;i<n;i++)pcs.push(cp(base));
 function edit(g){var ks=Object.keys(g),k=ks.length&&pk(ks),x;switch(r(8)){case 0:putk(g,mk());break;case 1:if(k&&ks.length>2)delete g[k];break;case 2:case 3:case 4:if(k){g[k][c]=val();g[k].updated=t++;}break;case 5:case 6:if(k){x=cp(g[k]);x[f]=pk(names.concat([nm(x[f])||"Barn"]));x.updated=t++;putk(g,x);}break;case 7:if(k){x=cp(g[k]);x.id="u"+(++uid);if(L)x.title="dup "+uid;g[x.id]=x;}}}
 function join(h,file,w){var a=can(h),b=can(file),p=plan(key,h,file),v=p.value,k;function B(m){if(bad.length<3)bad.push(m+" "+w+" key="+key+" seed="+seed+" here="+JSON.stringify(h).slice(0,900)+" file="+JSON.stringify(file).slice(0,900));}
  if(a!==can(h)||b!==can(file))B("INPUT CHANGED");
  for(k in h)if(can(h[k])!==can(v[k]))B("HERE CHANGED "+k);
  if(p.add+p.copy+p.same!==Object.keys(file).length)B("COUNTS");
  if(Object.keys(v).length!==Object.keys(h).length+p.add+p.copy)B("COUNTS2");
  if(!whole(key,v))B("NOT WHOLE");
  for(k in file){var bo=body(file[k],f),no=nm(file[k][f]),st=stem(k);if(!Object.keys(v).some(function(i){var nn=nm(v[i][f]);return stem(i)===st&&body(v[i],f)===bo&&(nn===no||(L&&nn.length>=50&&(no.indexOf(nn.trim())===0||nn.indexOf(no.trim())===0)));}))B("LOST "+k);}
  if(L){var sn={};for(k in v){var q=v[k].title.toLowerCase();if(sn[q]&&!Object.keys(h).some(i=>0))B("NAME TWICE "+q);sn[q]=1;if(v[k].title.length>80)B("LONG");if(/[\ud800-\udbff](?![\udc00-\udfff])/.test(v[k].title))B("HALF CHAR");}}
  var p2=plan(key,v,file);if(p2.add+p2.copy)B("AGAIN ADDS "+p2.add+","+p2.copy);
  return cp(v);}
 var old=[];
 for(i=0;i<rounds;i++){var e=r(4);while(e--)edit(pk(pcs));var to=r(n),fr=(to+1+r(n-1))%n,file=opt.stale&&old.length&&r(4)===0?pk(old):cp(pcs[fr]);old.push(cp(pcs[fr]));pcs[to]=join(pcs[to],file,"round "+i);}
 // nobody edits
 var sizes=[],q,sim=opt.sim;for(q=0;q<8;q++){var snap=cp(pcs);for(i=0;i<n;i++)for(var j=0;j<n;j++)if(i!==j)pcs[i]=join(pcs[i],cp(sim?snap[j]:pcs[j]),"quiet "+q);sizes.push(pcs.map(g=>Object.keys(g).length).join("/"));}
 var settled=sizes.indexOf(sizes[7]);
 return{bad:bad,sizes:sizes,settled:settled};};
var GROUPS = Object.keys(F);
GROUPS.forEach(function (k) {
  for (var s = 1; s <= 60; s++) {
    var x = simulate(s, k, 2 + s % 3, 12, { few: s % 2 === 0, stale: s % 3 === 0, sim: s % 5 < 2 });
    row("swaps " + k + " " + s, !x.bad.length && x.settled < 3, x.bad[0] || "still growing: " + x.sizes.join(" "));
  }
});
console.log(pass + " right, " + known + " known, " + fail + " fail");
if (fail) { console.log("REVIEW2 RESTORE_JOIN 1266: " + fail + " FAILED"); process.exit(1); }
console.log("ALL REVIEW2 RESTORE_JOIN 1266 CHECKS PASS (" + (pass + known) + ")");
