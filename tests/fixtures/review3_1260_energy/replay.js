// replay.js [repo] -- energy3's review of energy-cost / energy-cost-two against inputs.json; base = base.inner.html (1.24.59)
"use strict";
var path=require("path"),fs=require("fs");
var repo=path.resolve(process.argv[2]||".");
var B=require(path.join(repo,"tests","cards_boot_1259.js"));
var IN=JSON.parse(fs.readFileSync(path.join(__dirname,"inputs.json"),"utf8"));
var wc=B.boot(path.join(repo,"src","lantern.inner.html"));
var wb=B.boot(path.join(__dirname,"base.inner.html"));
setTimeout(function(){
  var L=wc.Lantern,LB=wb.Lantern,EC=/^energy-cost(-two)?$/,wrong=0,miss={},stat={shown:0,fairOk:0,trapShown:0,baseDiff:0,inc:0};
  IN.forEach(function(it){
    var c=B.cards(L,it.q),ids=c.map(function(x){return x.id;}),e=ids.filter(function(x){return EC.test(x);});
    var p=null;try{p=L.aiEnergyCost.parse(it.q);}catch(err){p={err:err.message};}
    if(e.length){
      stat.shown++;
      if(!it.fair){wrong++;stat.trapShown++;
        var card=c.filter(function(x){return EC.test(x.id);})[0],line=card.compose;
        if(p&&p.values)Object.keys(p.values).forEach(function(k){line=line.split("{"+k+"}").join(String(p.values[k]));});
        console.log("WRONG [harmful, "+it.kind+": "+it.why+"] "+it.q+" -> "+ids.join(",")+" "+line);return;}
      var card2=c.filter(function(x){return EC.test(x.id);})[0],line2=card2.compose;
      if(!p||!p.values){wrong++;console.log("WRONG [card shown but parse null] "+it.q);return;}
      Object.keys(p.values).forEach(function(k){line2=line2.split("{"+k+"}").join(String(p.values[k]));});
      var v;try{v=L.assist.run(line2).value;}catch(err){v="THROW "+err.message;}
      var okv=typeof v==="number"&&Math.abs(v-it.answer)<=1e-9*Math.max(1,Math.abs(it.answer));
      var okpos=ids[0]===card2.id&&ids.indexOf("total-cost")<0&&e.length===1;
      if(!okv||!okpos){wrong++;console.log("WRONG [fair, wrong result or place] "+it.q+" -> "+ids.join(",")+" "+line2+" = "+v+" want "+it.answer);return;}
      stat.fairOk++;return;
    }
    if(p){wrong++;stat.inc++;console.log("WRONG [parse fits but no card shown] "+it.q+" -> "+ids.join(","));return;}
    var cb=B.cards(LB,it.q);
    if(JSON.stringify(cb)!==JSON.stringify(c)){wrong++;stat.baseDiff++;console.log("WRONG [cards differ from 1.24.59] "+it.q+" was "+JSON.stringify(cb)+" is "+JSON.stringify(c));return;}
    if(it.fair)miss[it.kind]=(miss[it.kind]||0)+1;
  });
  console.log("inputs "+IN.length+" ("+IN.filter(function(i){return !i.fair;}).length+" traps); energy card shown "+stat.shown+"; fair and right "+stat.fairOk+"; traps shown "+stat.trapShown+"; cards differ from 1.24.59 "+stat.baseDiff+"; safe misses "+JSON.stringify(miss)+"; wrong "+wrong);
  if(!wrong)console.log("ALL ENERGY3 REVIEW CHECKS PASS");
  process.exit(wrong?1:0);
},400);
