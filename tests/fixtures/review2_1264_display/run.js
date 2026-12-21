// run.js -- what the reviewed source and 1.24.63 show for every input of gen.py: node run.js IN.json OLD_INNER.html OUT.json (the reviewed source is src/lantern.inner.html)
var fs=require("fs");
function grab(file){var s=fs.readFileSync(file,"utf8");var m=s.match(/\nLantern\.fmtNum = (function \(v\) \{[\s\S]*?\n\});/);return eval("("+m[1]+")");}
var NEW=grab(require("path").join(__dirname,"..","..","..","src","lantern.inner.html")),OLD=grab(process.argv[3]);
var d=JSON.parse(fs.readFileSync(process.argv[2],"utf8"));
var out=d.rows.map(function(r){var v=Number(r[1]);if(r[1]==="-0.0")v=-0;return [NEW(v),OLD(v)];});
fs.writeFileSync(process.argv[4],JSON.stringify(out));
