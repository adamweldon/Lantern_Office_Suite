// gen.js -- the reviewer's 144,000 numbers for Lantern.fmtNum (seed 20261220). node gen.js <1.24.63 inner html: git show 4cacfe6:src/lantern.inner.html> <new inner html> all.tsv; then python3 -I ref.py all.tsv differing_inputs.json
"use strict";
var fs=require("fs");
function grab(file){var s=fs.readFileSync(file,"utf8");var m=s.match(/\nLantern\.fmtNum = (function \(v\) \{[\s\S]*?\n\});/);return (0,eval)("("+m[1]+")");}
var OLD=grab(process.argv[2]), NEW=grab(process.argv[3]);
var SEED=20261220;
function mulberry32(a){return function(){a|=0;a=a+0x6D2B79F5|0;var t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
var R=mulberry32(SEED);
function ri(n){return Math.floor(R()*n);}
function logu(lo,hi){return Math.exp(Math.log(lo)+R()*(Math.log(hi)-Math.log(lo)));}
var V=[];function add(kind,v){V.push([kind,v]);}
var i,j;
for(i=0;i<20000;i++){var e=R()*21;add("int",Math.floor(Math.pow(10,e)));}
for(i=0;i<20000;i++){var dp=1+ri(4),k=Math.floor(logu(1,1e12));add("money"+dp,k/Math.pow(10,dp));}
for(i=0;i<15000;i++){var n=2+ri(9),s=0;for(j=0;j<n;j++)s+=Math.floor(logu(1,1e8))/100;add("sum",s);}
for(i=0;i<3000;i++){add("ledger",[0.1+0.2,0.1+0.7,1.1+2.2,0.3-0.1][i%4]*Math.pow(10,ri(12)));}
for(i=0;i<3000;i++){add("tiny",logu(1e-12,1e-7));}
for(i=0;i<1000;i++){add("near1e-6",1e-6*(1+(R()-0.5)*1e-3));}
for(i=0;i<1000;i++){add("near1e15",1e15*(1+(R()-0.5)*1e-3));}
for(i=0;i<6000;i++){var b=Math.floor(logu(1,1e5)),jj=ri(1e10);add("half10",b+(jj+0.5)/1e10+(R()-0.5)*1e-15*b);}
for(i=0;i<2000;i++){var m=2*ri(1<<20)+1;add("dyadic11",Math.floor(logu(1,1e6))+((m%2048)|1)/2048);}
for(i=0;i<15000;i++){var sd=11+ri(7);var x=Number((R()*9+1).toPrecision(sd))*Math.pow(10,ri(30)-12);add("sig"+sd,x);}
for(i=0;i<10000;i++){add("ratio",(1+ri(10000))/(1+ri(999)));}
var L0=V.length;
for(i=0;i<L0;i+=2)add("neg-"+V[i][0],-V[i][1]);
var specials=[NaN,Infinity,-Infinity,-0,0,"abc","-0","1e5","",null,undefined,true,false,{},[1,2],new Number(5)];
var buf=new ArrayBuffer(8),dv=new DataView(buf);function bits(v){dv.setFloat64(0,v);return dv.getBigUint64(0).toString(16).padStart(16,"0");}
var out=[],diff=[];
V.forEach(function(p){var v=p[1],o=OLD(v),nw=NEW(v);out.push(p[0]+"\t"+bits(v)+"\t"+o+"\t"+nw);});
fs.writeFileSync(process.argv[4],out.join("\n")+"\n");
var sp=specials.map(function(v){return [String(v)+"/"+typeof v,OLD(v),NEW(v)];});
console.log("numbers",V.length,"specials",JSON.stringify(sp));
// speed
var xs=V.slice(0,100000).map(function(p){return p[1];});
[["old",OLD],["new",NEW],["old",OLD],["new",NEW]].forEach(function(q){var t=Date.now(),z=0;for(var r=0;r<10;r++)for(var k2=0;k2<100000;k2++)z+=q[1](xs[k2]).length;console.log(q[0],"1e6 calls",Date.now()-t,"ms");});
