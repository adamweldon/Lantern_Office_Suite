var H=require("./h.js");
H.then(async function(X){
  var L=X.L, A=L.assist;
  var q=process.argv[2], replies=JSON.parse(process.argv[3]), opts=process.argv[4]?JSON.parse(process.argv[4]):{};
  var asked=[], i=0;
  var call=function(msgs){ asked.push(msgs); var r=replies[Math.min(i,replies.length-1)]; i++; return Promise.resolve(r); };
  opts.call=call;
  var r=await A.solve(q, opts);
  asked.forEach(function(m,k){ console.log("=== CALL",k); m.forEach(function(x){ console.log("--["+x.role+"]--\n"+x.content); }); });
  console.log("=== RESULT", JSON.stringify({value:r.run&&r.run.value, answer:r.answer, text:r.text, keys:Object.keys(r)}).slice(0,2000));
  process.exit(0);
});
