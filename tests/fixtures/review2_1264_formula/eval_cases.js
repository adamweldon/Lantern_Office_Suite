// eval_cases.js -- node eval_cases.js <inner.html> <raw.json> <out.json>: each generated case evaluated on one source, with its plain IEEE value (js)
var fs=require("fs"); var T=require(require("path").join(__dirname, "..", "..", "cards_boot.js"));
var w=T.boot(process.argv[2]); var C=JSON.parse(fs.readFileSync(process.argv[3],"utf8"));
setTimeout(function(){ var L=w.Lantern,F=L.formula, out=[], t0=Date.now();
 function enc(v){ return typeof v==="number" ? (isFinite(v)? (Object.is(v,-0)?0:v) : String(v)) : v; }
 C.forEach(function(c){ var got;
  if(c.context==="sheet"){ var inp={}; for(var k in c.cells) inp[k]=c.cells[k]; inp.Z1=c.input; try{got=L.sheetDocs.compute(inp).Z1}catch(e){got="ERR "+e.message} }
  else { try{got=F.evaluate(c.input,{})}catch(e){got="ERR "+e.message} }
  var ie=null; if(c.js){ try{ ie=eval(c.js) }catch(e){ ie="JSERR" } }
  out.push({got:enc(got), ieee:enc(ie)}); });
 fs.writeFileSync(process.argv[4], JSON.stringify(out)); console.log("ms", Date.now()-t0); process.exit(0); },300);
