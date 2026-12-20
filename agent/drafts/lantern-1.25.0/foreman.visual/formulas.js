(function() {
  var L=window.Lantern, fail=[], count=0;
  function check(what,out,want) {
    count++;
    if (out===want || typeof out==='number' && typeof want==='number' && Math.abs(out-want)<=Math.abs(want)*1e-15) return;
    fail.push([what,out,want]);
  }
  function run(expr, want, ctx) {
    try { check(expr, L.formula.evaluate(expr, ctx || {}), want); }
    catch(e) { check(expr, e.code || e.message, want); }
  }
  var cases=[
   ["FLOOR(100000000000000.984375)",100000000000000], ["CEILING(100000000000000.015625)",100000000000001],
   ["MOD(100000000000000.015625,1)",0.015625], ["QUOTIENT(100000000000000.984375,1)",100000000000000],
   ["ROUNDUP(100000000000000.1)",100000000000001], ["ROUNDDOWN(100000000000000.9)",100000000000000],
   ["FLOOR(100000000000000.5,0.1)",100000000000000.5], ["CEILING(100000000000000.5,0.1)",100000000000000.5],
   ["IFERROR(1E308*2,11)",11], ["IFERROR((-1)^0.5,5)",5], ["IFERROR(0^(-1),6)",6], ["MOD(1e20,3)",1],
   ["1000000000001-1000000000000",1], ["1-0.9999999999999",1-0.9999999999999],["1000000000000+(-999999999999.5)",.5],
   ["0.1*3-0.3",0],["0.1+0.2-0.3",0], ["FLOOR(1000000000.75)",1000000000],["CEIL(1000000000.25)",1000000001],
   ["FLOOR(-1e-12)",-1], ["CEIL(1e-12)",1],["FLOOR(0.3,0.1)",.3],["CEIL(0.3,0.1)",.3],["CEILING(0.3,0.1)",.3],
   ["MOD(0.3,0.1)",0],["MOD(-0.3,-0.1)",0],["MOD(0.6,0.2)",0],["MOD(1.2,0.5)",.2],["MOD(-7,3)",2],["MOD(7,-3)",-2],
   ["QUOTIENT(0.3,0.1)",3], ["QUOTIENT(-0.3,0.1)",-3], ["QUOTIENT(7.99,2)",3],
   ["SUM(1e16,1,-1e16)",1], ["AVERAGE(1e16,3,-1e16)",1],["AVERAGE(1e308,1e308)",1e308],
   ["SUM(5,6,-9)",2],["AVERAGE(1,3,5)",3],["VAR(10000000000000000,10000000000000002)",2],["COMBIN(2000,1999)",2000],["COMBIN(2000,2000)",1],["COMBIN(10,7)",120], ["PERMUT(6,3)",120],
   ["ROUND(1.005,2)",1.01],["ROUND(-2.5)",-3],["ROUND(1e308,2)",1e308],["ROUND(1234,-310)",0],["ROUNDUP(1e308,2)",1e308], ["ROUNDDOWN(1234,-310)",0],
   ["ROUND(1e-310,311)",1e-310],["ROUNDUP(1.01e-310,310)",2e-310],
   ["IFERROR(7%0,12)",12],["IFERROR(SQRT(-1),7)",7],["IFERROR(1/0,5)",5],
   ["IF(1,5,1/0)",5], ["17%5",2],["200*5%",10],["-2^2",-4],["2^3^2",512]
  ];
  cases.forEach(function(c){run(c[0],c[1]);});
  run("SIN(180)",0,{deg:true}); run("COS(90)",0,{deg:true});
  var inputs={A1:"1e16",A2:"1",A3:"-1e16",B1:"1",B2:"1",B3:"1",C1:"3",C2:"=1/0",C3:"5"};
  var sheets=[
   ["SUM(A1:A3)",1], ["AVERAGE(A1:A3)",1/3], ["SUMPRODUCT(A1:A3,B1:B3)",1],["SUMIF(B1:B3,1,A1:A3)",1], ["SUMIFS(A1:A3,B1:B3,1)",1],
   ["AVERAGEIF(B1:B3,1,A1:A3)",1/3],["AVERAGEIFS(A1:A3,B1:B3,1)",1/3],["SUBTOTAL(9,A1:A3)",1],
   ["SUM(IF({1,1},7,1/0))",14],["SUM(IF({0,0},1/0,7))",14],["SUM(IF({1,0},7,1/0))","#DIV/0!"],
   ["SUM(IFERROR({1,2},1/0))",3],["SUM(IFERROR(C1:C3,0))",8],["SUM(IFERROR(C1:C3,1/0))","#DIV/0!"],
   ["SUM(C1:C3)","#DIV/0!"],["COUNT(C1:C3)",2],["IFERROR(SQRT(-1),8)",8],["COUNT({1,2,3})",3],
   ["SUM(1,2,3)",6], ["AVERAGE(7,8,9)",8], ["-2^2",4], ["2^3^2",64], ["IFERROR(7%0,12)",12],
   ["MOD(7,0)","#DIV/0!"], ["0.1+0.2=0.3",1], ["1000000000001-1000000000000",1],
   ["QUOTIENT(0.3,0.1)",3], ["FLOOR(1000000000.75)",1000000000],["CEIL(1000000000.25)",1000000001],
   ["SUM(IF({1;0;1},A1:A3,0))",0],["SUM(IF({1;0;1},C1:C3,0))",8]
  ];
  sheets.forEach(function(c,i){ inputs["D"+(i+1)]="="+c[0]; });
  var results=L.sheetDocs.compute(inputs);
  sheets.forEach(function(c,i){ check("="+c[0],results["D"+(i+1)],c[1]); });
  return {checks:count,failures:fail.length,__fail:fail};
})()
