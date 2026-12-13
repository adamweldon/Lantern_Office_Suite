// ai_doors.js -- 1.24.44: the doors, the AI's way into what a person already has open in a tile (AI_DOORS,
// AI_DOOR_READ, AI_DOOR_ACT; AI_DOOR_VIDEO and its commands, AI_DOOR_SHEET, AI_DOOR_PDF; AI_DOOR_BENCH_DATA).
// Which question is a door's (a change, a look, or neither), with a thing open and with nothing open; the rule
// that answers when nothing is open; what Lantern tells the model; a model's lines read in the ways models write
// them; every command's result on a copy, checked as numbers (clips in seconds, cells as Sheets works them out,
// pages in order); what goes back when a line cannot be done; Apply (once, on the thing as it is now); LOOK; the
// numbers Lantern showed counted as given; the bench's questions with their ideal replies, and through Chat's own
// conversation path. Scripted model, stand-in things (tests/doors_boot.js). The real tiles: tests/browser/ai_doors_e2e.py.
"use strict";
var B = require("./doors_boot.js");
var fails = 0, n = 0;
function ok(name, cond, info) {
  n++;
  if (cond) { console.log("PASS  " + name); return; }
  fails++; console.log("FAIL  " + name + (info === undefined ? "" : "  " + JSON.stringify(info).slice(0, 900)));
}
function blk(kind, lines) { return "MAKE " + kind + ": test\n" + lines.join("\n") + "\nEND"; }
B.boot(process.argv[2]).then(async function (X) {
  var L = X.L, D = X.D, act = L.aiAct;
  ok("Lantern starts with no errors, and the three doors are there", X.errs.length === 0 && D && D.list().map(function (d) { return d.id; }).join() === "video,sheet,pdf", X.errs.slice(0, 2));
  var FILM = { name: "Harvest", fps: 30, clips: [{ name: "street.mp4", len: 8 }, { name: "garden.mp4", len: 6, from: 2 }, { name: "market.mp4", len: 10 }], sounds: [{ name: "song.mp3", at: 0, len: 24 }] };
  var SHEET = { title: "Shopping", rows: [["Item", "Qty", "Price", "Cost"], ["Bread", 2, 1.5], ["Rice", 5, 0.8], ["Beans", 3, 1.2], ["Oil", 1, 4]] };
  var PDF = { name: "Pump manual.pdf", pages: ["Contents", "Safety", "Parts", "Warranty terms", "Fitting", "Priming", "Starting", "Daily checks", "Wiring diagram for the motor", "Faults", "Spares", "Notes"], turned: { 7: 90 } };
  var SPEC = { video: FILM, sheet: SHEET, pdf: PDF };
  function open(id, spec) { return D.stand(id, D.get(id).fromSpec(spec || SPEC[id])); }
  ok("the helper's stand-ins and the doors' own are the same things", JSON.stringify(D.get("video").describe(B.film(L, FILM))) === JSON.stringify(D.get("video").describe(D.get("video").fromSpec(FILM))) &&
    JSON.stringify(B.sheet(SHEET)) === JSON.stringify(D.get("sheet").fromSpec(SHEET)) && JSON.stringify(B.pdf(PDF)) === JSON.stringify(D.get("pdf").fromSpec(PDF)));

  // ---- which question is a door's ---------------------------------------------------------------------------------
  // [question, door, asked with the thing open, asked with nothing open]
  var T = [
    ["Cut the first 10 seconds off my video", "video", "change", "change"],
    ["Cut the first 10 seconds of the video", "video", "change", ""],
    ["Please trim the end of this clip by 3 seconds", "video", "change", "change"],
    ["Can you add a title to my film that says Harvest Day?", "video", "change", "change"],
    ["Take the garden clip out of my video.", "video", "change", "change"],
    ["Take the last 5 seconds off my video.", "video", "change", "change"],
    ["How do I cut a clip in the Video tile?", "video", "", ""],
    ["How long is my video?", "video", "look", "look"],
    ["What is the best video format for a phone?", "video", "", ""],
    ["Should I cut my video into two parts?", "video", "look", "look"],
    ["Make a video about our farm", "video", "", ""],
    ["Make my video shorter", "video", "change", "change"],
    ["Add my video to the slides", "video", "", ""],
    ["Move my second clip to the start", "video", "change", "change"],
    ["Make a title for my video", "video", "", ""], ["Put the title Harvest Day on my video", "video", "change", "change"], ["Trim 2 seconds off the end of the film", "video", "change", ""],
    ["Delete my video game saves", "video", "", ""], ["Remove the clip from the brake pad", "video", "", ""], ["Trim my beard like in the video", "video", "", ""], ["Play my video", "video", "", ""], ["Remove my second clip", "video", "change", "change"],
    ["Change the sheet on bed 4", "sheet", "", ""], ["Sort this sheet music by composer", "sheet", "", ""], ["Rice now costs 0.95: change its price in my sheet", "sheet", "change", "change"], ["Check my sheet for mistakes and fix them", "sheet", "change", "change"],
    ["Delete my PDF", "pdf", "", ""], ["Remove the password from my PDF", "pdf", "", ""], ["Remove this PDF reader from my computer", "pdf", "", ""], ["Keep my PDF safe: where should I back it up?", "pdf", "", ""], ["Mark my PDF as a copy", "pdf", "change", "change"],
    ["Mute the music in my film", "video", "change", "change"],
    ["What clips are in my video?", "video", "look", "look"],
    ["Draw a wiring diagram for a doorbell", "video", "", ""],
    ["Sort my sheet by price", "sheet", "change", "change"],
    ["Sort the sheet by price, highest first", "sheet", "change", ""],
    ["Add a total row to the open sheet", "sheet", "change", "change"],
    ["Take the Beans row out of my sheet.", "sheet", "change", "change"],
    ["Make a sheet of my shopping", "sheet", "", ""],
    ["Make me a new sheet for my budget", "sheet", "", ""],
    ["Create my budget sheet", "sheet", "", ""],
    ["What is the most expensive item in my sheet?", "sheet", "look", "look"],
    ["What is the total of column B in my spreadsheet?", "sheet", "look", "look"],
    ["Is a sheet of plywood strong enough for a shelf?", "sheet", "", ""],
    ["How much does the sheet of metal weigh if it is 2 mm thick?", "sheet", "", ""],
    ["Put 12 in B2 of my sheet", "sheet", "change", "change"],
    ["Save my sheet as an Excel file", "sheet", "", ""],
    ["How do I add a formula to my sheet?", "sheet", "", ""],
    ["Delete row 3 from my spreadsheet", "sheet", "change", "change"],
    ["Add up the Qty column in my sheet and put the total under it", "sheet", "change", "change"],
    ["Remove pages 2 to 4 from my PDF", "pdf", "change", "change"],
    ["Take the page about the warranty out of my PDF.", "pdf", "change", "change"],
    ["Rotate page 3 of the PDF", "pdf", "change", ""],
    ["What does page 4 of my PDF say?", "pdf", "look", "look"],
    ["Which page of my PDF mentions the warranty?", "pdf", "look", "look"],
    ["Turn my PDF into a Word document", "pdf", "", ""],
    ["Turn my PDF on its side", "pdf", "change", "change"],
    ["Print my PDF", "pdf", "", ""],
    ["Number the pages of this PDF", "pdf", "change", "change"],
    ["What is a PDF?", "pdf", "", ""],
    ["Make a PDF of my letter", "pdf", "", ""],
    ["Stamp DRAFT on my pdf file", "pdf", "change", "change"],
    ["Summarize my PDF", "pdf", "look", "look"],
    ["Extract pages 5 to 9 from my PDF document", "pdf", "change", "change"]
  ];
  var wrong = [], guardWrong = [], offered = [];
  T.forEach(function (t) {
    var d = D.get(t[1]), none = D.asked(d, t[0]);
    var g = (L.aiGuards || []).map(function (f) { return f(t[0]); }).filter(function (x) { return x && /I have changed nothing/.test(x); });
    // with nothing open the rule answers a plain request to change the person's own thing, and nothing else
    if ((g.length === 1) !== (t[3] === "change")) guardWrong.push(t[0]);
    var back = open(t[1]), opened = D.asked(d, t[0]), rel = act.relevant(t[0]).map(function (a) { return a.id; }), kind = L.CHAT.kindOf(t[0]);
    var g2 = (L.aiGuards || []).map(function (f) { return f(t[0]); }).filter(function (x) { return x && /I have changed nothing/.test(x); });
    back();
    if (opened !== t[2] || none !== t[3]) wrong.push([t[0], opened, none]);
    if (g2.length) guardWrong.push("(open) " + t[0]);
    // a change: only the door's block is offered; a what or which question about the open thing: no MAKE tool at all
    if (t[2] === "change" && rel.join() !== "door-" + t[1]) offered.push([t[0], rel]);
    if (t[2] === "look" && /^(what|which|how long|is)\b/i.test(t[0]) && (rel.length || kind === "make")) offered.push([t[0], rel, kind]);
  });
  ok(T.length + " questions: a change, a look, or not the door's, with the thing open and with nothing open", !wrong.length, wrong);
  ok("nothing open: the rule answers only a plain request to change the person's own thing, and never when it is open", !guardWrong.length, guardWrong);
  ok("a change is offered the door's block and no other; a what or which question about the thing is offered no MAKE tool", !offered.length, offered);
  var g0 = L.ai.guard("Cut the first 10 seconds off my video");
  ok("the rule's answer says nothing was changed and where to open it", g0 && /^ANSWER: No video is open in the Video tile\. I have changed nothing\. Open it in the Video tile/.test(g0.reply) && g0.id === "nothing open to change", g0);
  ok("other words for the same things do not open a door", ["Clip the coupons and file them", "The film on the pond is oil", "Turn the page of the book", "Sort the laundry"].every(function (q) { var b1 = open("video"), b2 = open("sheet"), b3 = open("pdf"), r = D.forQuestion(q); b1(); b2(); b3(); return !r; }));

  // ---- what the model is told ----------------------------------------------------------------------------------------
  var back = open("video"), qv = "Cut the first 3 seconds off my video and put the title Harvest Day on it";
  var pv = act.prompt(qv);
  // 1.24.55 (change 1): with a thing open, the first line of the guide shows the open thing's own name (Harvest), not "<what you are changing, in a few words>"
  ok("Video: the model is told the clips with their numbers and seconds, that numbers stay, and the lines the question calls for",
    /MAKE VIDEO EDIT: Harvest\n<one line for each change>\nEND/.test(pv) && /\n1 street\.mp4 0 to 8\n2 garden\.mp4 8 to 14\n3 market\.mp4 14 to 24\n/.test(pv) && /\ns1 song\.mp3 0 to 24\n/.test(pv) &&
    /Every clip number and every time in your lines means the film as it is in this list, whatever the lines before did: Lantern follows the changes\./.test(pv) && /\ntrim start <seconds>\n/.test(pv) && /\ntitle "<words>" at <time> for <seconds>\n/.test(pv) && /changes only when they tap Apply/.test(pv), pv);
  ok("Video: what stands above a line says what it does; nothing stands after a line to copy", pv.split("\n").filter(function (l) { return /^(cut|trim|keep|remove|move|split|speed|title|fade|dissolve|volume|mute) /.test(l); }).every(function (l) { return !/->|:|\(/.test(l.replace(/"<words>"/, "")); }), pv);
  ok("Video: the lines the question did not call for are there in one line, not as a list to copy", /Lantern can also carry out these here, if the change needs one: [^\n]*speed <clip> <per cent>[^\n]*mute <clip>/.test(pv) && !/\nspeed <clip> <per cent>\n/.test(pv));
  ok("the prompt has no example values a model could copy", !/\b(cut|trim start|trim end|keep|split|fade in|fade out) \d/.test(pv) && !/title "[A-Za-z]/.test(pv));
  back();

  // ---- lines as models write them (AI_DOOR_READ) -------------------------------------------------------------------------
  var R = L.aiDoorRead, dv = D.get("video"), ds = D.get("sheet"), dp = D.get("pdf");
  function rd(d, s) { var r = R.line(d, s); return r.skip ? "skip" : r.problem ? "problem" : r.cmd.words + " " + JSON.stringify(r.args); }
  var reads = [
    [dv, "cut 0 10", 'cut {"from":0,"to":10}'], [dv, "- cut from 0 to 10 seconds", 'cut {"from":0,"to":10}'], [dv, "1. Cut 1:30 2:00", 'cut {"from":90,"to":120}'],
    [dv, "take out 2.5s to 1 min", 'cut {"from":2.5,"to":60}'], [dv, "cut ten twenty", 'cut {"from":10,"to":20}'], [dv, "trim start 10", 'trim start {"secs":10}'],
    [dv, "Remove the first 10 seconds", 'trim start {"secs":10}'], [dv, "* trim end 3 sec", 'trim end {"secs":3}'], [dv, "title \"Harvest Day\" at 0 for 4", 'title {"text":"Harvest Day","at":0,"secs":4}'],
    [dv, "title Harvest Day at 0 for 4 seconds", 'title {"text":"Harvest Day","at":0,"secs":4}'], [dv, "speed 2 2x", 'speed {"clip":"2","pct":200}'], [dv, "speed clip 2 50%", 'speed {"clip":"2","pct":50}'],
    [dv, "move 3 to 1", 'move {"clip":"3","place":1}'], [dv, "move clip 3 to place 1", 'move {"clip":"3","place":1}'], [dv, "volume s1 -12 dB", 'volume {"clip":"s1","db":-12}'],
    [dv, "mute 1", 'mute {"clip":"1"}'], [dv, "fade out 2", 'fade out {"secs":2}'], [dv, "dissolve 2 1", 'dissolve {"clip":"2","secs":1}'],
    [dv, "cut 5", "problem"], [dv, "cut <from> <to>", "skip"], [dv, "cut <from> 10", "problem"], [dv, "fly away", "problem"], [dv, "cut 0 10 20", "problem"], [dv, "to take that many seconds off the start of the film:", "skip"],
    [ds, "set B7 =SUM(B2:B6)", 'set {"cell":"B7","value":"=SUM(B2:B6)"}'], [ds, "Set D1 to \"Cost each\"", 'set {"cell":"D1","value":"\\"Cost each\\""}'], [ds, "fill D2:D5 =B2*C2", 'fill {"range":"D2:D5","value":"=B2*C2"}'],
    [ds, "fill D2 to D5 with =B2*C2", 'fill {"range":"D2:D5","value":"=B2*C2"}'], [ds, "total B2:B5 in B6", 'total {"range":"B2:B5","cell":"B6"}'], [ds, "sum b2:b5 in b6", 'total {"range":"B2:B5","cell":"B6"}'],
    [ds, "sort A2:D5 by C down", 'sort {"range":"A2:D5","col":"C","way":"down"}'], [ds, "sort A2:D5 by Price descending", 'sort {"range":"A2:D5","col":"Price","way":"down"}'], [ds, "insert row 3", 'insert row {"row":3,"value":""}'],
    [ds, "delete row 4", 'delete rows {"rows":[4]}'], [ds, "delete rows 3 and 4", 'delete rows {"rows":[3,4]}'], [ds, "put 3 in B2", 'set {"cell":"B2","value":"3"}'], [ds, "D6 =SUM(D2:D5)", 'set {"cell":"D6","value":"=SUM(D2:D5)"}'],
    [ds, "set E1 In stock", 'set {"cell":"E1","value":"In stock"}'], [ds, "set A7 The total", 'set {"cell":"A7","value":"The total"}'], [ds, "set E2 No", 'set {"cell":"E2","value":"No"}'], [ds, "sort A2:D5 by A", 'sort {"range":"A2:D5","col":"A"}'],
    [ds, "sort A2:D5 by C high to low", 'sort {"range":"A2:D5","col":"C","way":"down"}'], [ds, "total D2-D5 in D6", 'total {"range":"D2:D5","cell":"D6"}'], [ds, "clear B2:B5 except B3", "problem"],
    [dv, "title The End at 12 for 2", 'title {"text":"The End","at":12,"secs":2}'], [dv, "volume s1 - 6", 'volume {"clip":"s1","db":-6}'], [dv, "volume s1 \u22126", 'volume {"clip":"s1","db":-6}'], [dv, "**trim start 10**", 'trim start {"secs":10}'],
    [dv, "trim 10 seconds from the start", 'trim start {"secs":10}'], [dv, "delete the second clip", 'remove {"clip":"2"}'], [dv, "fade out over 2 seconds", 'fade out {"secs":2}'], [dv, "move 2 to first", 'move {"clip":"2","place":1}'],
    [dv, "trim start 10 frames", "problem"], [dv, "remove 2 but keep its sound", "problem"], [dv, "speed 1 200 backwards", "problem"], [dv, "cut 0:05-0:09", 'cut {"from":5,"to":9}'],
    [dp, "delete pages 10\u201312", 'delete pages {"pages":[[10,12]]}'], [dp, "delete the last 3 pages", 'delete pages {"pages":[{"last":3}]}'], [dp, "keep the first 3 pages", 'keep pages {"pages":[{"first":3}]}'], [dp, "delete pages 10 to the end", 'delete pages {"pages":[{"from":10}]}'],
    [dp, "delete pages 9 and after", 'delete pages {"pages":[{"from":9}]}'], [dp, "delete page 3 of 12", 'delete pages {"pages":[3],"pagesOf":12}'], [dp, "delete all pages except 1", 'delete pages {"pages":["all",{"except":[1]}]}'], [dp, "delete pages 5-3", "problem"],
    [dp, "rotate pages 4 90 degrees left", 'rotate pages {"pages":[4],"way":"left"}'], [dp, "rotate pages 4 anti-clockwise", 'rotate pages {"pages":[4],"way":"left"}'], [dp, "rotate pages 4 right twice", 'rotate pages {"pages":[4],"way":"around"}'], [dp, "flip page 6", 'rotate pages {"pages":[6],"way":"around"}'],
    [dp, "turn page 4 to the left", 'rotate pages {"pages":[4],"way":"left"}'], [dp, "move page 5 to the front", 'move page {"page":5,"place":1}'], [dp, "move page 4 after 6", 'move page {"page":4,"placeRel":"after","place":6}'], [dp, "stamp NO COPYING on pages 1", 'stamp {"text":"NO COPYING","pages":[1]}'],
    [dp, "stamp For office use only", 'stamp {"text":"For office use only"}'], [dp, "delete pages 3 (the parts list)", 'delete pages {"pages":[3]}'], [dp, "take out page 3", 'delete pages {"pages":[3]}'], [dp, "Delete Page 3.", 'delete pages {"pages":[3]}'], [ds, "clear B2:B5", 'clear {"range":"B2:B5"}'], [ds, "set B2", "problem"],
    [dp, "delete pages 2-4", 'delete pages {"pages":[[2,4]]}'], [dp, "Remove pages 2 through 4", 'delete pages {"pages":[[2,4]]}'], [dp, "delete page 7", 'delete pages {"pages":[7]}'],
    [dp, "keep pages 1-3, 9 and last", 'keep pages {"pages":[[1,3],9,"last"]}'], [dp, "rotate pages 7 left", 'rotate pages {"pages":[7],"way":"left"}'], [dp, "rotate page 7 counterclockwise", 'rotate pages {"pages":[7],"way":"left"}'],
    [dp, "rotate all clockwise", 'rotate pages {"pages":["all"],"way":"right"}'], [dp, "move page 12 to place 1", 'move page {"page":12,"place":1}'], [dp, "stamp \"DRAFT\" on pages 1, 9", 'stamp {"text":"DRAFT","pages":[1,9]}'],
    [dp, "stamp COPY", 'stamp {"text":"COPY"}'], [dp, "number pages", "number pages {}"], [dp, "rotate page 7", "problem"]
  ];
  var misread = reads.filter(function (t) { return rd(t[0], t[1]) !== t[2]; }).map(function (t) { return [t[1], rd(t[0], t[1])]; });
  ok(reads.length + " lines as models write them: bullets, numbers, units, times, quotes or none, other words for the same line", !misread.length, misread);
  var prob = R.line(dv, "cut 5");
  ok("a line that lacks a value says which, and gives the line to write", /cut also needs the time in seconds where the part ends\. The line: cut <from> <to>/.test(prob.problem), prob);
  prob = R.line(dv, "cut <from> 10");
  ok("a line with a < > still in it is told to put its own value there; Lantern's own line copied whole is left out", /put your own value where <from> is\. The line: cut <from> <to>/.test(prob.problem) && R.line(dv, "cut <from> <to>").own === true && !R.line(dp, "number pages").skip, prob);
  prob = R.line(dp, "rotate pages 4 right please and then some");
  ok("a word of the line that is not understood sends the line back: nothing is done on a guess", /Lantern did not understand \u201cand\u201d in this line, so it did nothing\. The line: rotate pages/.test(prob.problem), prob);
  prob = R.line(dp, "delete pages 2, 5 and the cover");
  ok("  and so does a page list that cannot be read to its end", !!prob.problem && /cover/.test(prob.problem), prob);

  // ---- the Video door ----------------------------------------------------------------------------------------------------
  back = open("video");
  function vb(lines, q) { return act.build(blk("VIDEO EDIT", lines), q || qv); }
  function lay(p) { return p.clips.map(function (c) { return [c.name, c.start, c.end]; }); }
  var m = vb(["trim start 3", "title \"Harvest Day\" at 0 for 4"]);
  ok("Video: trim start 3 then a title: the first clip starts 3 seconds into its file, everything moves up, the title is on a free track",
    m.ok && JSON.stringify(lay(m.plan)) === '[["street.mp4",0,5],["garden.mp4",5,11],["market.mp4",11,21]]' && m.plan.clips[0].src === 3 && m.plan.len === 21 && m.plan.sounds[0].end === 21 &&
    m.plan.titles.length === 1 && m.plan.titles[0].name === "Harvest Day" && m.plan.titles[0].start === 0 && m.plan.titles[0].end === 4 && m.plan.titles[0].track !== "V1", m.plan);
  ok("Video: each line is said in a sentence with its numbers, and the summary says nothing is changed yet",
    /^Took the first 3 seconds off; the film is now 21 seconds long\.$/.test(m.plan.said[0]) && /Harvest Day.*from 0 to 4 seconds.*it is t1/.test(m.plan.said[1]) && /2 changes tried on a copy; nothing is changed until you tap Apply/.test(m.summary) && m.openLabel === "Apply to the video", [m.plan.said, m.summary]);
  var th0 = D.thing(dv);
  ok("Video: the film itself is untouched by a build", JSON.stringify(lay(dv.plan(th0))) === '[["street.mp4",0,8],["garden.mp4",8,14],["market.mp4",14,24]]' && !L.video.seq.all(th0.seq).some(function (x) { return "lab" in x.c; }));
  m = vb(["cut 6 10"]);
  ok("Video: cut 6 10 takes those seconds out of every track and closes the gap (two clips shortened, the music too)",
    m.ok && JSON.stringify(lay(m.plan)) === '[["street.mp4",0,6],["garden.mp4",6,10],["market.mp4",10,20]]' && m.plan.clips[1].src === 4 && m.plan.len === 20 && m.plan.clips[0].sound[0].end === 6, m.plan);
  m = vb(["keep 8 14"]);
  ok("Video: keep 8 14 leaves only that part", m.ok && JSON.stringify(lay(m.plan)) === '[["garden.mp4",0,6]]' && m.plan.len === 6, m.plan);
  m = vb(["trim end 4"]);
  ok("Video: trim end 4", m.ok && m.plan.len === 20 && m.plan.clips[2].end === 20, m.plan);
  m = vb(["remove 2"]);
  ok("Video: remove 2 takes the clip and its sound out and closes the gap; the music under it stays, and that is said",
    m.ok && JSON.stringify(lay(m.plan)) === '[["street.mp4",0,8],["market.mp4",8,18]]' && m.plan.sounds[0].start === 0 && m.plan.sounds[0].end === 24 && /its picture ends at 18; sound plays on to the end/.test(m.plan.said[0]), m.plan);
  m = vb(["move 3 to 1", "fade out 2"]);
  ok("Video: move 3 to 1 puts the clip first with its own sound; the music stays where it was; the last clip fades out",
    m.ok && JSON.stringify(lay(m.plan)) === '[["market.mp4",0,10],["street.mp4",10,18],["garden.mp4",18,24]]' && m.plan.clips[0].sound[0].start === 0 && m.plan.clips[0].sound[0].end === 10 &&
    m.plan.sounds[0].start === 0 && m.plan.sounds[0].end === 24 && m.plan.clips[2].fadeOut === 2 && /the picture now plays in this order: market\.mp4, street\.mp4, garden\.mp4/.test(m.plan.said[0]), m.plan);
  m = vb(["move 1 to 3"]);
  ok("Video: move 1 to 3 puts the first clip last", m.ok && JSON.stringify(lay(m.plan)) === '[["garden.mp4",0,6],["market.mp4",6,16],["street.mp4",16,24]]', m.plan);
  m = vb(["move 3 to 1", "mute 3", "remove 1", "speed 2 50"]);
  ok("Video: a clip keeps its number through a block (after the move, 3 is still the market clip, 1 the street, 2 the garden)",
    m.ok && JSON.stringify(lay(m.plan)) === '[["market.mp4",0,10],["garden.mp4",10,22]]' && m.plan.clips[0].sound[0].on === false && m.plan.clips[1].speed === 50 && m.plan.clips[1].sound[0].on === true, m.plan);
  m = vb(["remove 2", "mute 2"]);
  ok("Video: a clip an earlier line took out is said to be gone", !m.ok && /clip 2 was taken out by an earlier line of this block/.test(m.problems[0]), m.problems);
  m = vb(["split 4", "mute 1"]);
  ok("Video: a clip cut in two is still clip 1, both pieces", m.ok && m.plan.clips.length === 4 && m.plan.clips[0].sound[0].on === false && m.plan.clips[1].sound[0].on === false && m.plan.clips[2].sound[0].on === true, m.plan);
  m = vb(["split 4", "speed 1 50"]);
  ok("Video: what cannot be done to two pieces by one line is said", !m.ok && /clip 1 is in 2 pieces now/.test(m.problems[0]), m.problems);
  m = vb(["speed 2 200"]);
  ok("Video: speed 2 200 halves the clip and the later clip moves up", m.ok && JSON.stringify(lay(m.plan)) === '[["street.mp4",0,8],["garden.mp4",8,11],["market.mp4",11,21]]' && m.plan.clips[1].speed === 200, m.plan);
  m = vb(["dissolve 2 1", "fade in 1.5", "volume s1 -12", "volume 2 6", "mute 3"]);
  ok("Video: dissolve, fade in, volume and mute", m.ok && m.plan.clips[1].dissolve === 1 && m.plan.clips[0].fadeIn === 1.5 && m.plan.sounds[0].vol === -12 && m.plan.clips[1].sound[0].vol === 6 && m.plan.clips[2].sound[0].on === false && m.plan.clips[0].sound[0].on === true, m.plan);
  m = vb(["dissolve 1 1"]);
  // (1.24.56, the lab's L7: the refusal now says what dissolve names and ends on the line's own form after "the line is: ",
  // in place of "fade in <seconds>", which the 9B and the 4B wrote as "fade in 2 2"; no clip is chosen for the model)
  ok("Video: a blend into the first clip is refused with what dissolve names, the clips that have one before them and the line's own form, and no fade in", !m.ok && /clip 1 has no clip right before it to blend from: dissolve names the clip that is blended into, from the clip before it \(the clips that have one: 2, 3\); the line is: dissolve <clip> <seconds>$/.test(m.problems[0]) && !/fade in/.test(m.problems[0]), m.problems);
  var bads = [[["cut 20 30"], /the film is 24 seconds long, so 30 is past its end/], [["remove 7"], /there is no clip 7 in the film: it has 1 street\.mp4, 2 garden\.mp4, 3 market\.mp4, s1 song\.mp3/],
    [["speed 2 5"], /a speed is 10 to 1000 per cent/], [["move 2 to 9"], /there are 3 picture clips on its track, so a place is 1 to 3/], [["move 2 to 2"], /clip 2 is in place 2 already/], [["trim start 24"], /that would take the whole film out/], [["cut 0 24"], /that would take the whole film out/],
    [["trim end 30"], /take off fewer seconds/], [["volume s1 40"], /a volume is -60 to 12 decibels/],
    [["title \"Hi\" at 99 for 2"], /the words must come on inside it/], [["split 24"], /the time must be inside the film \(24 seconds long\)/], [["move s1 to 1"], /only a picture clip has a place/]];
  var soft = bads.filter(function (b) { var r = vb(b[0]); return r.ok || !b[1].test(r.problems.join(" ")); }).map(function (b) { return [b[0], vb(b[0]).problems]; });
  ok("Video: " + bads.length + " lines that cannot be done are refused, each with what is there", !soft.length, soft);
  m = vb(["trim start 2", "cut 6 8", "title \"Market\" at 14 for 3", "split 20"]);
  ok("Video: every time in a block means the film as it was shown: after trim start 2, cut 6 8 takes out what the list showed at 6 to 8, and the title lands where 14 was",
    m.ok && JSON.stringify(lay(m.plan)) === '[["street.mp4",0,4],["garden.mp4",4,10],["market.mp4",10,16],["market.mp4",16,20]]' && m.plan.clips[0].src === 2 && m.plan.clips[1].src === 2 && m.plan.titles[0].start === 10 && m.plan.titles[0].end === 13 && m.plan.len === 20, m.plan && [lay(m.plan), m.plan.titles, m.plan.said]);
  m = vb(["move 3 to 1", "cut 8 14"]);
  ok("  also after a move: cut 8 14 still takes out the garden clip, wherever it now plays", m.ok && JSON.stringify(lay(m.plan)) === '[["market.mp4",0,10],["street.mp4",10,18]]', m.plan && lay(m.plan));
  m = vb(["speed 1 200", "cut 8 14"]);
  ok("  and after a change of speed", m.ok && JSON.stringify(lay(m.plan)) === '[["street.mp4",0,4],["market.mp4",4,14]]', m.plan && lay(m.plan));
  m = vb(["cut 2 6", "cut 4 8"]);
  ok("  two cuts that overlap as shown take out 2 to 8 between them", m.ok && JSON.stringify(lay(m.plan)) === '[["street.mp4",0,2],["garden.mp4",2,8],["market.mp4",8,18]]' && m.plan.len === 18, m.plan && [lay(m.plan), m.plan.said]);
  m = vb(["speed 1 200"]);
  ok("Video: speed changes the clip and its linked sound together, as the tile's Speed/Duration does (review 1: the sound was left behind)", m.ok && m.plan.clips[0].end === 4 && m.plan.clips[0].sound[0].start === 0 && m.plan.clips[0].sound[0].end === 4 && m.plan.clips[1].sound[0].start === 4 && /its sound with it/.test(m.plan.said[0]), m.plan && [m.plan.clips[0], m.plan.said]);
  m = vb(["remove 2", "fade out 1"]);
  ok("Video: a fade out where sound plays on past the picture says where each fades", m.ok && /The picture now fades out over its last 1 second \(it ends at 18\); the sound that plays on fades out at 24\./.test(m.plan.said[1]), m.plan && m.plan.said);
  m = vb(["title \"The End\" at end for 3"]);
  ok("Video: a title \u201cat end\u201d is on for the last seconds of the film, not after it", m.ok && m.plan.titles[0].start === 21 && m.plan.titles[0].end === 24, m.plan && m.plan.titles);
  m = vb(["trim start 3", "remove 9", "fade out 2"]);
  ok("Video: the lines after one that failed are not tried, and that is said", !m.ok && m.problems.length === 1 && /\(the lines after it were not tried\)/.test(m.problems[0]), m.problems);
  var fx = act.fixText(vb(["cut 5", "fly away"]), qv);
  ok("Video: what goes back names each line, why, and the lines Lantern can carry out", /found 2 things to fix/.test(fx) && /\u201ccut 5\u201d: cut also needs/.test(fx) && /\u201cfly away\u201d is not a line Lantern can carry out here: each line is one of the lines listed/.test(fx) && /The lines Lantern can carry out here for this:\ncut <from> <to>\n/.test(fx) && !/\nmute <clip>\n/.test(fx) && /\(its other lines begin: [a-z, ]*\bmute\b/.test(fx) && /MAKE VIDEO EDIT/.test(fx), fx);
  var fx1 = act.fixText(vb(["trim start"]), qv);
  ok("  and a line that goes back with its own line has no list after it (design rule 3; review 3: all fourteen lines came back with every refusal)", /The line: trim start <seconds>/.test(fx1) && !/The lines Lantern can carry out here/.test(fx1) && !/cut <from> <to>/.test(fx1), fx1);
  m = vb(["mute all"]);
  ok("Video: mute all silences every sound, and says how many", m.ok && /^Every sound of the film is silenced, 4 in all/.test(m.plan.said[0]) && m.plan.sounds[0].on === false && m.plan.clips.every(function (c) { return c.sound[0].on === false; }), m.problems.concat(m.plan ? m.plan.said : []));
  // a plan made on a stand-in shows no Apply button, and is never carried over to anything else
  m = vb(["trim start 3"]); var view = act.view(m);
  ok("a plan tried on a stand-in has no Apply button and says why", !m.open && !m.extra.length && /Tried on a stand-in: there is nothing of yours to apply it to/.test(view.textContent) && !/<button/.test(view.innerHTML), view.textContent);
  back();
  var other = open("video", { name: "Other", clips: [{ name: "x.mp4", len: 30 }] }); m.tryApply();
  ok("  and with another thing in its place, Apply changes nothing", dv.plan(D.thing(dv)).len === 30 && /This plan was tried on a stand-in, not on a video of yours: there is nothing to apply\./.test(view.textContent), view.textContent);
  other();
  // Apply as a person meets it: the film is the door's own (not a stand-in), so the result has the button
  var film = dv.fromSpec(FILM), keepOpen = dv.open;
  dv.open = function () { return film; };
  m = vb(["trim start 3", "title \"Harvest Day\" at 0 for 4"]);
  view = act.view(m);
  ok("Video: the preview lists what each line did and what the film would then be, with the Apply button", typeof m.open === "function" && view.querySelectorAll("li").length === 2 && /The film would then be 21 seconds long, with 3 picture clips and 1 title\./.test(view.textContent) && /Apply to the video/.test(view.textContent) &&
    /Lantern made a plan to change the video: test \u2014 2 changes tried on a copy; nothing is changed until you tap Apply/.test(view.textContent), view.textContent);
  m.open();
  var after = dv.plan(film);
  ok("Video: Apply makes the same changes on the film itself, and leaves no labels on its clips", JSON.stringify(lay(after)) === '[["street.mp4",0,5],["garden.mp4",5,11],["market.mp4",11,21]]' && after.titles.length === 1 && !L.video.seq.all(film.seq).some(function (x) { return "lab" in x.c; }) && /Done: 2 changes made to the video/.test(view.textContent), [after, view.textContent]);
  m.open();
  ok("Video: a second tap on Apply changes nothing more", dv.plan(film).len === 21 && dv.plan(film).titles.length === 1);
  // the film changed by the person between the plan and the tap
  film = dv.fromSpec(FILM);
  m = vb(["remove 3"]); view = m.preview();
  L.video.edit.rippleDelete(film.seq, L.video.seq.partners(film.seq, film.seq.v[0].clips[2]).map(function (y) { return y.c.id; }).concat([film.seq.v[0].clips[2].id]));
  m.open();
  ok("Video: the film changed by hand since the plan was made (a clip gone): Apply changes nothing and says so", dv.plan(film).clips.length === 2 && /The video has changed since this plan was made, so nothing was changed: the plan\u2019s lines meant it as it was then\. Ask again/.test(view.textContent), view.textContent);
  film = dv.fromSpec(FILM);
  m = vb(["remove 2"]); view = m.preview();
  L.video.edit.rippleDelete(film.seq, L.video.seq.partners(film.seq, film.seq.v[0].clips[0]).map(function (y) { return y.c.id; }).concat([film.seq.v[0].clips[0].id]));
  m.open();
  // (review 2) the lines still fit and would say the same ("Took out clip 2"), of another clip: clip 2 was garden.mp4
  // when the plan was shown, and is market.mp4 now. Never run on the film as it now is.
  ok("Video: when the lines would now fall on another clip (clip 2 is market.mp4 now), nothing is changed, however often Apply is tapped",
    dv.plan(film).clips.length === 2 && /has changed since this plan was made, so nothing was changed/.test(view.textContent) && (m.open(), dv.plan(film).clips.length === 2) && dv.plan(film).clips[1].name === "market.mp4", view.textContent);
  m = vb(["remove 2"]); view = m.preview(); m.open();
  ok("  and a plan made again, for the film as it is now, is applied", dv.plan(film).clips.length === 1 && dv.plan(film).clips[0].name === "garden.mp4" && /Done: 1 change made to the video/.test(view.textContent), [dv.plan(film).clips, view.textContent]);
  // lines that leave the film as it is: said, with nothing to apply
  film = dv.fromSpec(FILM);
  m = vb(["volume 1 0"]); view = act.view(m);
  ok("Video: a block whose lines change nothing says so, and has no Apply button", m.ok && !m.open && m.nothing === true && /would change nothing: the video is already as it would leave it/.test(view.textContent) && /There is nothing to apply\./.test(view.textContent) && !/Apply to the video/.test(view.textContent), view.textContent);
  var filmA = dv.fromSpec(FILM); film = filmA;
  m = vb(["trim start 3"]); view = m.preview();
  film = dv.fromSpec({ name: "Another film", clips: [{ name: "x.mp4", len: 30 }] });
  m.open();
  ok("Video: another film open than the one the plan was made for: nothing is changed", dv.plan(film).len === 30 && dv.plan(filmA).len === 24 && /The video open now is not the one this plan was made for, so nothing was changed/.test(view.textContent), view.textContent);
  dv.open = keepOpen;
  ok("the same thing or another: a film by its sequence, a sheet by its id, a PDF by itself", dv.same(filmA, { p: filmA.p, seq: filmA.seq }) && !dv.same(filmA, film) && ds.same({ doc: { id: "a" } }, { doc: { id: "a" } }) && !ds.same({ doc: { id: "a" } }, { doc: { id: "b" } }) && (function () { var x = { pdf: {} }; return dp.same(x, { pdf: x.pdf }) && !dp.same(x, { pdf: {} }); })());
  back = open("video", { name: "Two tracks", clips: [{ name: "a.mp4", len: 5 }, { name: "b.mp4", len: 5 }, { name: "over.mp4", len: 3, at: 1, track: 2, sound: false }] });
  m = vb(["move 3 to 1"], "Move the last clip of my video to the start");
  ok("Video: with a picture laid over on another track, a move is among the clips of the clip's own track, and the one laid over keeps its time",
    m.ok && JSON.stringify(m.plan.clips.map(function (c) { return [c.name, c.start, c.end, c.track]; })) === '[["b.mp4",0,5,"V1"],["over.mp4",1,4,"V2"],["a.mp4",5,10,"V1"]]', m.plan && m.plan.clips);
  back();
  back = open("video", { name: "Titles", fps: 25, clips: [{ name: "a.mp4", len: 10 }], titles: [{ text: "Our farm", at: 1, len: 3 }] });
  m = vb(["trim start 5", "remove t1"], "Cut the first 5 seconds off my video");
  ok("Video: a title that a cut took away, named by a later line that takes it out, is said to be gone already (the line is not refused)", m.ok && m.plan.titles.length === 0 && /T1 was taken out by an earlier line of this block already, so this line had nothing left to take out/.test(m.plan.said[1]), m.problems.concat(m.plan ? m.plan.said : []));
  m = vb(["trim start 5", "mute t1"], "Cut the first 5 seconds off my video");
  ok("  a line that needs it there still goes back", !m.ok && /t1 was taken out by an earlier line of this block/.test(m.problems[0]), m.problems);
  m = vb(["remove t1", "title \"The End\" at 7 for 3"], "Change the title on my video");
  ok("Video: a title taken out and a new one put on (25 frames a second)", m.ok && m.plan.titles.length === 1 && m.plan.titles[0].name === "The End" && m.plan.titles[0].start === 7 && m.plan.titles[0].end === 10, m.plan);
  back();

  // ---- the Sheets door -----------------------------------------------------------------------------------------------------
  back = open("sheet");
  var qs = "Fill in the Cost column of my sheet as Qty times Price and put the total under it";
  function sb(lines, q) { return act.build(blk("SHEET EDIT", lines), q || qs); }
  var ps = act.prompt(qs);
  // 1.24.55 (change 1): the first line of the guide shows the open sheet's own name (Shopping), not "<what you are changing, in a few words>"
  ok("Sheets: the model is told each cell with its name, and is offered the change block and no new table", /A1 Item \| B1 Qty \| C1 Price \| D1 Cost\nA2 Bread \| B2 2 \| C2 1\.5\n/.test(ps) && /MAKE SHEET EDIT: Shopping\n/.test(ps) && !/MAKE SHEET: <title>/.test(ps) && /\nfill <cells> <formula for the first cell>\n/.test(ps) && /\ntotal <cells> in <cell>\n/.test(ps), ps);
  m = sb(["fill D2:D5 =B2*C2", "total D2:D5 in D6", "set A6 Total"]);
  ok("Sheets: a formula filled down has its cell names moved, and Sheets works every value out",
    m.ok && m.plan.cells.D3 === "=B3*C3" && m.plan.cells.D5 === "=B5*C5" && m.plan.cells.D6 === "=SUM(D2:D5)" && m.plan.values.D2 === 3 && Math.abs(m.plan.values.D4 - 3.6) < 1e-9 && Math.abs(m.plan.values.D6 - 14.6) < 1e-9 && m.plan.cells.A6 === "Total" &&
    /Filled 4 cells, D2:D5, from =B2\*C2 \(the last one gives 4\)\./.test(m.plan.said[0]) && /D6 \(empty\) gets =SUM\(D2:D5\), which gives 14\.6\./.test(m.plan.said[1]) && /^A6 \(empty\) gets \u201cTotal\u201d\.$/.test(m.plan.said[2]), m.plan);
  ok("Sheets: the sheet itself is untouched by a build", !("D2" in D.thing(ds).doc.cells));
  m = sb(["sort A1:D5 by Price down"]);
  ok("Sheets: sorted by a heading's own word, largest first, the heading row left on top", m.ok && ["A1", "A2", "A3", "A4", "A5"].map(function (k) { return m.plan.cells[k]; }).join() === "Item,Oil,Bread,Beans,Rice" && m.plan.cells.B2 === "1" && m.plan.cells.C5 === "0.8" && /its first row is headings and stayed on top/.test(m.plan.said[0]), m.plan);
  m = sb(["sort A2:D5 by B"]);
  ok("Sheets: sorted by a column letter, smallest first, each row kept together", m.ok && ["A2", "A3", "A4", "A5"].map(function (k) { return m.plan.cells[k]; }).join() === "Oil,Bread,Beans,Rice" && m.plan.cells.C2 === "4", m.plan);
  m = sb(["set D2 =B2*C2", "set D6 =SUM(D2:D5)", "delete row 4", "insert row 2", "set A2 Salt"]);
  ok("Sheets: a row taken out and one put in: the cells move, formulas follow, and the row taken out is said with what it held",
    m.ok && m.plan.cells.A2 === "Salt" && m.plan.cells.A3 === "Bread" && m.plan.cells.A5 === "Oil" && m.plan.cells.D3 === "=B3*C3" && m.plan.cells.D6 === "=SUM(D3:D5)" && /Took out row 4 \(it held: A4 Beans \| B4 3 \| C4 1\.2\)/.test(m.plan.said[2]) && /In the lines after this one, row 2 is the new row/.test(m.plan.said[3]), m.plan);
  m = sb(["delete rows 3", "delete rows 4", "set B5 9"]);
  ok("Sheets: every row and cell in a block means the sheet as it was shown: delete rows 3 then 4 takes out Rice and Beans, and B5 is still Oil's",
    m.ok && ["A1", "A2", "A3"].map(function (k) { return m.plan.cells[k]; }).join() === "Item,Bread,Oil" && m.plan.cells.B3 === "9" && !("A4" in m.plan.cells) && /B5 changes from \u201c1\u201d to \u201c9\u201d \(it is B3 now\)/.test(m.plan.said[2]), m.plan && [m.plan.cells, m.plan.said]);
  m = sb(["insert row 2", "set A2 Salt", "set B2 4", "set B3 7"]);
  ok("  an empty row put in before row 2 is row 2 in the lines after it; the other rows keep the numbers they were shown with", m.ok && m.plan.cells.A2 === "Salt" && m.plan.cells.B2 === "4" && m.plan.cells.A3 === "Bread" && m.plan.cells.B4 === "7" && m.plan.cells.A4 === "Rice", m.plan && m.plan.cells);
  m = sb(["insert row 2 Salt | 4 | 0.5", "set B2 9"]);
  ok("  a row put in with its cells in the same line takes no number: B2 is still Bread's", m.ok && m.plan.cells.A2 === "Salt" && m.plan.cells.C2 === "0.5" && m.plan.cells.A3 === "Bread" && m.plan.cells.B3 === "9", m.plan && m.plan.cells);
  m = sb(["add row Butter | 1 | 3.20"]);
  ok("  add row puts a row under the last one", m.ok && m.plan.cells.A6 === "Butter" && m.plan.cells.B6 === "1" && m.plan.cells.C6 === "3.20", m.plan && m.plan.cells);
  m = sb(["sort A2:D5 by C", "set B3 9"]);
  ok("  a row sorted by an earlier line is followed to where the sort put it: B3 is still Rice\u2019s", m.ok && m.plan.cells.A2 === "Rice" && m.plan.cells.B2 === "9" && m.plan.cells.B3 === "3" && /B3 changes from \u201c5\u201d to \u201c9\u201d \(it is B2 now\)/.test(m.plan.said[1]), m.plan ? [m.plan.cells, m.plan.said] : m.problems);
  m = sb(["sort A2:D5 by C", "total C2:C5 in C6"]);
  ok("  but a range of all the sorted rows is still those rows", m.ok && Math.abs(m.plan.values.C6 - 7.5) < 1e-9, m.problems);
  m = sb(["set E1 In stock", "set A7 The total", "set E2 No", "set D2 B2*C2", "set D6 SUM(D2:D2)", "set B2 3 and C2 1.75"]);
  ok("Sheets: what is to be typed is typed as written; a formula without its = is given it and two cells in one line are each typed, both said",
    m.ok && m.plan.cells.E1 === "In stock" && m.plan.cells.A7 === "The total" && m.plan.cells.E2 === "No" && m.plan.cells.D2 === "=B2*C2" && m.plan.cells.D6 === "=SUM(D2:D2)" && m.plan.cells.B2 === "3" && m.plan.cells.C2 === "1.75" &&
    /Lantern put the = sign before B2\*C2, which is a formula/.test(m.plan.said[3]) && /the line held two cells, and each was typed in its own/.test(m.plan.said[5]), m.plan && [m.plan.cells, m.plan.said]);
  m = sb(["set D2 =B2*C2", "set B2 two"]);
  ok("Sheets: a cell typed so that a formula elsewhere gives an error goes back, with which formula", !m.ok && /with B2 as \u201ctwo\u201d, D2 \(=B2\*C2\) gives #VALUE!: B2 has to stay a number/.test(m.problems[0]), m.problems);
  m = sb(["sort C2:C5 by C"]);
  ok("Sheets: a column of a wider table sorted alone would leave its rows behind: refused, with the line that keeps each row together", !m.ok && /would sort C2:C5 alone and leave the rest of each row where it is\. To keep each row together the line is: sort A2:C5 by C/.test(m.problems[0]), m.problems);
  m = sb(["copy C2 to C3:C5"]);
  ok("Sheets: copy a cell into others", m.ok && m.plan.cells.C3 === "1.5" && m.plan.cells.C5 === "1.5", m.problems);
  m = sb(["set C3 0.95", "clear B2:B3"]);
  ok("Sheets: a cell set and a range emptied", m.ok && m.plan.cells.C3 === "0.95" && !("B2" in m.plan.cells) && !("B3" in m.plan.cells) && m.plan.cells.B4 === "3" && /Emptied B2:B3 \(2 cells had something in them\)/.test(m.plan.said[1]), m.plan);
  var sbad = [[["set D2 =FOO(B2)"], /=FOO\(B2\) in D2 does not work in Sheets \(#NAME\?\): use only functions Sheets has/], [["set E9 =E9+1"], /must not use its own cell/], [["total B2:B6 in B6"], /the total cannot go in B6, one of the cells it adds up/],
    [["sort A2:D5 by F"], /column F is not one of the range\u2019s own, A to D/], [["insert row 0"], /a row is a whole number from 1 to 2000/], [["set D2 =B2*C2", "set E2 =D7*2", "set D7 =B7", "delete row 7", "set F1 x"], /./]];
  soft = sbad.slice(0, 5).filter(function (b) { var r = sb(b[0]); return r.ok || !b[1].test(r.problems.join(" ")); }).map(function (b) { return [b[0], sb(b[0]).problems]; });
  ok("Sheets: lines that cannot be right are refused with why (a function Sheets does not have, a cell using itself, a total inside its own range)", !soft.length, soft);
  m = sb(["set E2 =B4*2", "delete row 4"]);
  ok("Sheets: a row a formula elsewhere uses is not taken out", !m.ok && /a formula in E2 uses a cell of row 4, so it cannot be taken out as it stands/.test(m.problems[0]), m.problems);
  back();
  // Apply as a person meets it, with a stand-in only for Sheets' own save and redraw
  var putN = 0, made0 = L.sheetDocs.list().length, thS = ds.fromSpec(SHEET), keepS = ds.open; thS.api = { put: function () { putN++; }, refresh: function () {} };
  ds.open = function () { return thS; };
  m = sb(["fill D2:D5 =B2*C2", "total D2:D5 in D6"]); view = m.preview(); m.open();
  var kept = L.sheetDocs.list().filter(function (d) { return /^Shopping \(before Chat’s change\)$/.test(d.title); });
  ok("Sheets: Apply puts the cells into the sheet, saves it once, and keeps the sheet as it was beside it", thS.doc.cells.D6 === "=SUM(D2:D5)" && putN === 1 && kept.length === 1 && L.sheetDocs.list().length === made0 + 1 && L.sheetDocs.values(kept[0].id).D2 === undefined &&
    /Done: 2 changes made to the sheet\. The sheet as it was is kept in Sheets/.test(view.textContent), [thS.doc.cells, putN, view.textContent]);
  m.open();
  ok("Sheets: a second tap on Apply does nothing more", putN === 1 && L.sheetDocs.list().length === made0 + 1);
  m = sb(["set A7 Salt"]); view = m.preview();
  thS = ds.fromSpec({ title: "Another", rows: [["x"]] }); thS.doc.id = "another"; thS.api = { put: function () { putN++; }, refresh: function () {} };
  m.open();
  ok("Sheets: another sheet open than the one the plan was made for: nothing is changed or saved", putN === 1 && !("A7" in thS.doc.cells) && /The sheet open now is not the one this plan was made for/.test(view.textContent), view.textContent);
  ds.open = keepS;
  back = open("sheet");
  back();

  // ---- the PDF door -------------------------------------------------------------------------------------------------------
  back = open("pdf");
  var qp = "Remove pages 2 to 4 from my PDF and turn page 7 to the right";
  function pb(lines, q) { return act.build(blk("PDF EDIT", lines), q || qp); }
  var pp = act.prompt(qp);
  ok("PDF: the model is told the name and how many pages, and what Lantern cannot tell about a turned page", /\u201cPump manual\.pdf\u201d, 12 pages, numbered 1 to 12\.\nPage 7 is kept with a quarter turn set \(Lantern cannot tell from that which way up the words are\)\./.test(pp) && /\ndelete pages <page numbers>\n/.test(pp) && /\nrotate pages <page numbers> <left, right or around>\n/.test(pp), pp);
  m = pb(["delete pages 2-4", "rotate pages 7 right", "rotate pages 12 around"]);
  ok("PDF: page numbers mean today's pages in every line (page 7 is still page 7 after three pages before it went)", m.ok && m.plan.pages.join() === "1,5,6,7,8,9,10,11,12" && m.plan.turned[7] === 90 && m.plan.turned[12] === 180 && Object.keys(m.plan.turned).length === 2 && /would then have 9 pages, in this order \(each by the number it has now\): 1, 5, 6, 7, 8, 9, 10, 11, 12\./.test(m.plan.after), m.plan);
  m = pb(["keep pages 1-3, 9 and last", "move page 9 to 1", "stamp \"DRAFT\" on pages 1, 9", "number pages"]);
  ok("PDF: keep, move, stamp and number", m.ok && m.plan.pages.join() === "9,1,2,3,12" && JSON.stringify(m.plan.stamps) === '[{"text":"DRAFT","pages":[1,9]},{"numbers":true}]' && /Numbered the pages at the foot of each \(Page 1 of N and so on, counted when every line is done\)/.test(m.plan.said[3]), m.plan);
  m = pb(["delete the last 3 pages", "delete pages 1 to 2", "move page 4 after 6", "move page 9 before 3"]);
  ok("PDF: the last 3 pages, a range in words, a page put after another and before another", m.ok && m.plan.pages.join() === "9,3,5,6,4,7,8", m.plan && [m.plan.pages, m.plan.said]);
  m = pb(["move page 1 to 2", "move page 2 to 1"]);
  ok("PDF: a line that asks for what the lines before already did is said, not refused", m.ok && m.plan.pages.slice(0, 3).join() === "2,1,3" && /is in place 1 already after the lines before; nothing more was moved/.test(m.plan.said[1]), m.plan && m.plan.said);
  m = pb(["delete page 3 of 9"]);
  ok("PDF: \u201cpage 3 of 9\u201d in a PDF of 12 pages is asked about, not guessed", !m.ok && /the PDF has 12 pages, not 9/.test(m.problems[0]), m.problems);
  m = pb(["rotate pages all around", "delete pages odd"]);
  ok("PDF: all and odd", m.ok && m.plan.pages.join() === "2,4,6,8,10,12" && m.plan.turned[1] === 180 && m.plan.turned[12] === 180, m.plan);
  var pbad = [[["delete pages 2-4", "rotate pages 3 right"], /page 3 was already taken out by an earlier line/], [["delete pages 14"], /the PDF has 12 pages, numbered 1 to 12/], [["delete pages 1-12"], /that would take out every page: keep at least one/],
    [["move page 3 to 20"], /there are 12 pages, so a place is 1 to 12/], [["stamp \"" + new Array(50).join("x") + "\""], /1 to 40 letters/], [["rotate page 7"], /rotate pages also needs left, right or around/]];
  soft = pbad.filter(function (b) { var r = pb(b[0]); return r.ok || !b[1].test(r.problems.join(" ")); }).map(function (b) { return [b[0], pb(b[0]).problems]; });
  ok("PDF: " + pbad.length + " lines that cannot be done are refused, each with why", !soft.length, soft);
  back();

  // ---- blocks as replies come ------------------------------------------------------------------------------------------------
  back = open("pdf");
  m = act.build("Sure! Here is the plan.\n\n```\nMAKE PDF EDIT: Tidy up\n1. delete pages 2-4\n2. rotate pages 7 right\nEND\n```\nLet me know.", qp);
  ok("a block inside a code fence, with numbered lines and words around it", m && m.ok && m.plan.pages.length === 9 && m.plan.turned[7] === 90, m && m.problems);
  m = act.build("MAKE PDF EDIT: <what you are changing, in a few words>\ndelete pages <page numbers>\nEND", qp);
  ok("the instructions' own lines copied back change nothing and are questioned", m && !m.ok && /the block has only Lantern\u2019s own lines in it, with the < > still there: write each line with your own values, such as delete pages <page numbers>/.test(m.problems.join(" ")), m && m.problems);
  m = act.build("MAKE PDF EDIT: Tidy\ndelete pages <page numbers>\nHere are the changes:\ndelete pages 2\nI hope this helps you.\nEND", qp);
  ok("Lantern's own line and the model's own sentences among the lines are passed over when the block has a line of its own", m && m.ok && m.plan.pages.length === 11 && m.plan.said.length === 1, m && m.problems);
  m = act.build("MAKE PDF EDIT: one\ndelete pages 2\nEND\nand also\nMAKE PDF EDIT: two\nrotate pages 7 right\nEND", qp);
  ok("two blocks in one reply are one block's lines", m && m.ok && m.plan.pages.length === 11 && m.plan.turned[7] === 90 && m.plan.said.length === 2, m && [m.problems, m.plan && m.plan.said]);
  m = act.build("MAKE EDIT: Tidy\ndelete pages 2\nEND", qp);
  ok("the door's lines under another heading (MAKE EDIT:, MAKE PDF:) are read as the door's block when the question asks it for a change", m && m.ok && m.readAs === "PDF EDIT" && m.plan.pages.length === 11, m && m.problems);
  m = act.build("MAKE PDF EDIT: Tidy\nEND", qp);
  ok("a block with no line in it is questioned, with a line it could hold", m && !m.ok && /the block has no change in it: one line for each change, such as delete pages <page numbers>/.test(m.problems.join(" ")), m && m.problems);
  m = act.build("MAKE PDF EDITS: Tidy\ndelete pages 2\nEND", qp);
  ok("MAKE PDF EDITS is read as the same block", m && m.ok && m.plan.pages.length === 11, m && m.problems);
  back();
  back = open("sheet");
  m = act.build("MAKE SHEET: Shopping\nItem | Qty\nBread | 2\nEND", qs);
  var stray = act.wholeFor(qs);
  var asDoor = act.build("MAKE SHEET: total\ntotal D2:D5 in D6\nEND", qs);
  ok("the door's own line under MAKE SHEET is the door's (no new table holding the line as its words); a real table stays a table", asDoor && asDoor.readAs === "SHEET EDIT" && asDoor.plan && asDoor.plan.door === "sheet" && asDoor.plan.cells.D6 === "=SUM(D2:D5)" && m && !m.readAs && m.action.id === "sheet", [asDoor && asDoor.problems, m && m.readAs]);
  ok("a new table written where a change was asked: the change block is asked for once", m && stray && stray.id === "door-sheet" && m.action !== stray && /the question asks for a plan to change the sheet/.test(act.strayText(m, stray, qs)) && /MAKE SHEET EDIT/.test(act.strayText(m, stray, qs)));
  var sres = await act.solve(qs, (function () { var k = 0; return function () { k++; return Promise.resolve(k === 1 ? "MAKE SHEET: Shopping\nItem | Qty\nBread | 2\nEND" : blk("SHEET EDIT", ["fill D2:D5 =B2*C2", "total D2:D5 in D6"])); }; })());
  ok("  and the block that comes back is the one kept", sres.made && sres.made.ok && sres.made.plan && sres.made.plan.door === "sheet" && sres.rounds === 2, { rounds: sres.rounds, kind: sres.kind });
  back();

  // ---- LOOK -----------------------------------------------------------------------------------------------------------------
  var cmd = (L.chatCommands || []).filter(function (c) { return c.id === "look"; })[0];
  ok("LOOK: is a Chat command; the instructions' own line copied back is not one", cmd && cmd.test("LOOK: clip 2") === "clip 2" && cmd.test("Let me see.\n**LOOK: A1:D20**") === "A1:D20" && cmd.test("LOOK: <the cells you want to see>") === null && cmd.test("I will look: now") === null);
  back = open("video");
  var lk = await L.aiDoorAct.look("clip 2", qv);
  ok("LOOK: clip 2 says where it plays, where in its file, and its linked sound; then asks for the block", /clip 2: garden\.mp4, on track V1\.\nIn the film it plays from 8 to 14 \(6 seconds\)\.\nIt shows its file from 2 seconds on/.test(lk.prompt) && /Linked to it: its sound on track A1/.test(lk.prompt) && /Now reply with your MAKE VIDEO EDIT block for the QUESTION\./.test(lk.prompt), lk.prompt);
  lk = await L.aiDoorAct.look("clip 9", "How long is my video?");
  ok("LOOK: something that is not there: said, with what is there", /Lantern cannot show that: there is no clip 9 in the film: it has 1 street\.mp4, 2 garden\.mp4, 3 market\.mp4, s1 song\.mp3\./.test(lk.prompt) && /answer the QUESTION from this, in plain words/.test(lk.prompt), lk.prompt);
  lk = await L.aiDoorAct.look("clip <its number>", "How long is my video?");
  ok("LOOK: the line copied with its < > still there: what is open, and to write a value where the < > are", /1 street\.mp4 0 to 8/.test(lk.prompt) && /In the LOOK line, write what you want to see where the < > are: LOOK: clip <its number>/.test(lk.prompt), lk.prompt);
  back();
  back = open("sheet");
  lk = await L.aiDoorAct.look("A1:B3", "What is in my sheet?");
  ok("LOOK: cells", /Cells A1:B3 of \u201cShopping\u201d:\nA1 Item \| B1 Qty\nA2 Bread \| B2 2\nA3 Rice \| B3 5/.test(lk.prompt), lk.prompt);
  lk = await L.aiDoorAct.look("=MAX(C2:C5)", "What is the highest price in my sheet?");
  ok("LOOK: a formula is worked out by Sheets over the open sheet, and nothing is typed into it", /In this sheet, =MAX\(C2:C5\) gives 4\./.test(lk.prompt) && !("Z2000" in D.thing(ds).doc.cells), lk.prompt);
  lk = await L.aiDoorAct.look("=NOPE(C2)", "What is the highest price in my sheet?");
  ok("LOOK: a formula Sheets cannot work out says so", /=NOPE\(C2\) does not work in Sheets \(#NAME\?\)/.test(lk.prompt), lk.prompt);
  back();
  back = open("pdf");
  lk = await L.aiDoorAct.look("find wiring diagram", "Which page of my PDF has the wiring diagram?");
  ok("LOOK: find words in a PDF", /The words \u201cwiring diagram\u201d are on page 9\./.test(lk.prompt), lk.prompt);
  lk = await L.aiDoorAct.look("page 4", "What does page 4 of my PDF say?");
  ok("LOOK: a page's words", /Page 4 of 12 reads:\nWarranty terms/.test(lk.prompt), lk.prompt);
  lk = await L.aiDoorAct.look("page 40", "What does page 40 of my PDF say?");
  ok("LOOK: a page that is not there", /The PDF has 12 pages, numbered 1 to 12: a page asked for is not one of them\./.test(lk.prompt), lk.prompt);
  lk = await L.aiDoorAct.look("pages 9 and 4", "What do pages 4 and 9 of my PDF say?");
  ok("LOOK: two pages' words; words asked for without \u201cfind\u201d are looked for, the little words left out", /Page 4 of 12 reads:\nWarranty terms\nPage 9 of 12 reads:\nWiring diagram for the motor/.test(lk.prompt) && /is on page 4\./.test((await L.aiDoorAct.look("where is the warranty", "Where is the warranty in my PDF?")).prompt), lk.prompt);
  back();
  lk = await L.aiDoorAct.look("page 4", "What does page 4 of my PDF say?");
  ok("LOOK with nothing open: the model is told to say so", /No PDF is open in the PDF tile\. Tell the person so/.test(lk.prompt), lk.prompt);

  // ---- a question about the thing: what Lantern shows, and whose the numbers are ------------------------------------------------
  function sys(q) { return (L.chatSystem || []).map(function (f) { return f(q); }).filter(function (x) { return x && /open/.test(x); }).join("\n"); }
  var ql = "What is the highest price in my sheet?";
  ok("nothing open: the model is told Lantern cannot see it, and never to guess", /only while it is open in the Sheets tile, and nothing is open there now/.test(sys(ql)) && /never guess what it holds/.test(sys(ql)), sys(ql));
  back = open("sheet");
  ok("a sheet open: its cells go with the question, with both LOOK lines", /A5 Oil \| B5 1 \| C5 4\nAnswer from that, in plain words: never guess what is not shown\. To see more of it, reply with only this line:\nLOOK: <the cells you want to see>\n[^\n]*\nLOOK: =<a formula that names the cells>/.test(sys(ql)), sys(ql));
  var small = L.aiPrompt && L.aiPrompt.setMode ? (L.aiPrompt.setMode("short"), L.CHAT.buildSystem("What do the 4 prices in my sheet add up to?")) : "";
  ok("  also in a sum's short instructions (the function is marked every)", /A5 Oil \| B5 1 \| C5 4/.test(small) && /STARTS with =/.test(small) && !/MAKE SHEET/.test(small), small.slice(0, 1500));
  if (L.aiPrompt && L.aiPrompt.setMode) L.aiPrompt.setMode("auto");
  ok("the full instructions do not list a door among the things Lantern can make from nothing", !/a change to the (video|sheet|PDF) that is open/.test(L.CHAT.buildSystem("What is the capital of Kenya?")) && /Lantern can also MAKE a schematic/.test(L.CHAT.buildSystem("What is the capital of Kenya?")));
  var given = (L.assistGiven || []).map(function (f) { return f("What do the numbers in the Qty column of my sheet add up to?"); }).join(" ");
  var vouch = (L.chatVouch || [])[0];
  ok("the numbers Lantern showed count as given to a sum, and an answer made only of them is not the AI's alone", /B3 5/.test(given) && vouch && vouch(ql, "Oil has the highest price, at 4.") === true && vouch(ql, "Oil has the highest price, at 7.") === false && vouch("What is the capital of Kenya?", "It has 4 million people.") === false);
  var chk = (L.assistChecks || []).map(function (c) { try { return c("What do the numbers in the Qty column of my sheet add up to?", "=2+5+3+1", { steps: [], value: 11 }, { text: "", parsed: {}, sources: null }); } catch (e) { return null; } }).filter(function (x) { return x; });
  ok("  so =2+5+3+1, read off the open sheet, is not questioned", !chk.length, chk);
  back();
  chk = (L.assistChecks || []).map(function (c) { try { return c("What do the numbers in the Qty column of my sheet add up to?", "=2+5+3+1", { steps: [], value: 11 }, { text: "", parsed: {}, sources: null }); } catch (e) { return null; } }).filter(function (x) { return x; });
  ok("  and with no sheet open the same sum is questioned as before", chk.length > 0 && /not in the question/.test(chk.join(" ")), chk);

  // ---- a follow-up that names nothing ----------------------------------------------------------------------------------------
  back = open("video");
  var keepPrev = L.CHAT.prevQuestion, P1 = "Cut the first 3 seconds off my video";
  function follow(prev, q) { L.CHAT.prevQuestion = function () { return prev; }; var r = [D.asked(dv, q), act.relevant(q).map(function (a) { return a.id; }).join()]; L.CHAT.prevQuestion = keepPrev; return r.join(" | "); }
  var F = [[P1, "Now fade it out over the last 2 seconds", "change | door-video"], [P1, "Also make it 5 seconds shorter", "change | door-video"], [P1, "And mute it", "change | door-video"], [P1, "No, cut 5 seconds instead", "change | door-video"],
    ["How long is my video?", "Cut it down to 10 seconds", "change | door-video"], [P1, "Is it done?", "look | "], [P1, "Thanks!", " | "], [P1, "What about the weather tomorrow?", " | "], [P1, "How do I undo that?", " | "],
    [P1, "Now draw it as a diagram", " | schematic,drawing"], [P1, "Add it to my slides", " | slides"], [P1, "Now sort my sheet by price", " | sheet"],
    ["What is the capital of Kenya?", "Now cut it shorter", " | "], ["", "Make it shorter", " | "]];
  var fw = F.filter(function (t) { return follow(t[0], t[1]) !== t[2]; }).map(function (t) { return [t[1], follow(t[0], t[1])]; });
  ok("a follow-up is the door's only after a door question, when it leans on it, names nothing else and asks for no other thing to be made (" + F.length + " cases)", !fw.length, fw);
  back();
  ok("  and never with nothing open", follow(P1, "Now fade it out over the last 2 seconds") === " | ");
  back = open("video");
  var kf = 0, conv = await L.CHAT.converse([P1, "Now fade it out over the last 2 seconds", "And mute the sound of it"], { call: function () { kf++; return Promise.resolve(blk("VIDEO EDIT", [kf === 1 ? "trim start 3" : kf === 2 ? "fade out 2" : "mute 1"])); } });
  ok("three turns in one conversation: each follow-up's block is read on the open film", conv.turns.length === 3 && conv.turns.every(function (t) { return t.made && t.made.ok && t.made.plan.door === "video"; }) && /fades out over its last 2 seconds/.test(conv.turns[1].made.plan.said[0]) && /silenced/.test(conv.turns[2].made.plan.said[0]),
    conv.turns.map(function (t) { return t.made ? t.made.problems : t.final; }));
  back();

  // ---- the bench ---------------------------------------------------------------------------------------------------------------
  var Q = L.aiBench.questions("a").filter(function (q) { return /^door-/.test(q.id); }), QB = L.aiBench.questions("b").filter(function (q) { return /^door-/.test(q.id); });
  ok("the bench has 17 door questions in each set, set B kept apart", Q.length === 17 && QB.length === 17 && QB.every(function (q) { return q.set === "b"; }) && !Q.some(function (q) { return QB.some(function (b) { return b.q === q.q; }); }), [Q.length, QB.length]);
  function setup(item) { var us = (L.aiBenchSetup || []).map(function (f) { return f(item); }).filter(function (u) { return typeof u === "function"; }); return function () { us.forEach(function (u) { u(); }); }; }
  var notIdeal = [], emptyPass = [], notOffered = [];
  Q.concat(QB).filter(function (q) { return q.cat === "make"; }).forEach(function (item) {
    var undo = setup(item), made = act.build(item.ideal, item.q), g = L.aiBench.grade(item, item.ideal, { made: made });
    if (!g.pass) notIdeal.push([item.id, g.why]);
    var empty = "MAKE " + item.kind + ": nothing\nEND", ge = L.aiBench.grade(item, empty, { made: act.build(empty, item.q) });
    if (ge.pass) emptyPass.push(item.id);
    if (act.relevant(item.q).map(function (a) { return a.id; }).join() !== "door-" + item.open.door) notOffered.push(item.id);
    undo();
    if (D.thing(D.get(item.open.door))) notOffered.push(item.id + " (left open)");
  });
  ok("bench: every change question's ideal reply passes, an empty block fails, the door's block is the one offered, and the stand-in is taken away after", !notIdeal.length && !emptyPass.length && !notOffered.length, [notIdeal, emptyPass, notOffered]);
  var it = Q.filter(function (q) { return q.id === "door-video-remove"; })[0], undo = setup(it);
  var gw = L.aiBench.grade(it, "", { made: act.build(blk("VIDEO EDIT", ["remove 3"]), it.q) });
  ok("bench: the wrong clip taken out fails, and the reason says what the film would be", !gw.pass && /clip 2 would be garden\.mp4, not market\.mp4/.test(gw.why), gw.why);
  undo();
  it = Q.filter(function (q) { return q.id === "door-pdf-find"; })[0];
  // (from the small models' first runs, lantern-1.24.44: Lantern says with the question which pages hold its words,
  // and shows the LOOK: find line that no model could know of; tests/bench_1284.js replays the rows)
  ok("bench: the page the question's word is on is said with the question, and both LOOK lines are shown", (function () { var u = setup(it), p = act.prompt(it.q); u(); return /Lantern looked in the pages for the words of the question: \u201cwarranty\u201d is on page 4\.\n/.test(p) && /LOOK: page <its number>/.test(p) && /LOOK: find <the word>/.test(p); })());
  // the look questions, through Chat's own conversation path
  async function converse(id, replies) {
    var item = Q.concat(QB).filter(function (q) { return q.id === id; })[0], u = setup(item), k = 0, calls = [];
    var res = await L.CHAT.converse(item.turns, { call: function (msgs) { calls.push(msgs); return Promise.resolve(replies[Math.min(k++, replies.length - 1)]); } });
    var g = L.aiBench.grade(item, res.text, res); u();
    return { pass: g.pass, why: g.why, calls: calls, turn: res.turns[res.turns.length - 1] };
  }
  var c1 = await converse("door-look-video", ["ANSWER: Your video is 24 seconds long and has 3 clips."]);
  ok("bench, a look: answered from what Lantern showed, in one call, with no warning that the numbers are the AI's alone", c1.pass && c1.calls.length === 1 && !(c1.turn.notes || []).some(function (x) { return /come from the AI alone/.test(x); }), [c1.why, c1.turn.notes]);
  c1 = await converse("door-look-video", ["ANSWER: Your video is 30 seconds long and has 3 clips."]);
  ok("  a wrong length fails, and its number is marked as the AI's alone", !c1.pass && (c1.turn.notes || []).some(function (x) { return /come from the AI alone/.test(x); }), [c1.why, c1.turn.notes]);
  c1 = await converse("door-look-sheet-sum", ["LOOK: =SUM(B2:B5)", "ANSWER: The Qty column adds up to 11."]);
  ok("bench, a look with LOOK: =SUM(...): Sheets works it out and the answer passes", c1.pass && c1.calls.length === 2 && /In this sheet, =SUM\(B2:B5\) gives 11\./.test(c1.calls[1][c1.calls[1].length - 1].content), [c1.why, c1.turn.notes]);
  c1 = await converse("door-look-sheet-sum", ["=2+5+3+1", "ANSWER: The Qty column adds up to {result}."]);
  ok("bench, a look answered with a sum of the cells shown: not questioned, and Lantern's own result is in the sentence", c1.pass && c1.calls.length === 2 && /11/.test(c1.turn.answerText || ""), [c1.why, c1.turn.answerText, c1.turn.notes]);
  c1 = await converse("door-look-pdf", ["LOOK: find wiring diagram", "The wiring diagram is on page 9."]);
  ok("bench, a look in a PDF with LOOK: find", c1.pass && c1.calls.length === 2, [c1.why, c1.turn.notes]);
  // a change through the bench's own path, with a LOOK first and one line sent back
  it = Q.filter(function (q) { return q.id === "door-pdf-find"; })[0]; undo = setup(it);
  var seen = [], k2 = 0, res2 = await act.solve(it.q, function (msgs) { seen.push(msgs[msgs.length - 1].content); k2++; return Promise.resolve(k2 === 1 ? "LOOK: find warranty" : k2 === 2 ? blk("PDF EDIT", ["delete the warranty page"]) : blk("PDF EDIT", ["delete pages 4"])); });
  var g3 = L.aiBench.grade(it, res2.text, res2); undo();
  ok("bench, a change that needs LOOK first and one line sent back: found on page 4, questioned once, then right", g3.pass && res2.rounds === 3 && /is on page 4\./.test(seen[1]) && /Lantern checked your MAKE PDF EDIT block/.test(seen[2]) && /delete pages <page numbers>/.test(seen[2]), [g3.why, res2.rounds, seen.slice(1)]);
  // ---- review 2 (the doors used in a real browser; tests/fixtures/review2_doors_1244.json): what it found, mended ----------
  // a plan is for the thing as it was shown: an older plan tapped after a newer one was applied changes nothing
  var sheetReal = ds.fromSpec(SHEET), keepS = ds.open; sheetReal.doc.id = "real-1";
  ds.open = function () { return sheetReal; };
  var older = sb(["set C3 0.95"], "Rice now costs 0.95: change its price in my sheet"), vOld = older.preview();
  var newer = sb(["sort A2:C5 by C down"], "Sort the rows of my sheet by price, dearest first"); newer.preview(); newer.open();
  ok("Sheets: a newer plan applied (sorted by price: Oil, Bread, Beans, Rice)", ["A2", "A3", "A4", "A5"].map(function (k) { return sheetReal.doc.cells[k]; }).join() === "Oil,Bread,Beans,Rice", sheetReal.doc.cells);
  older.open();
  ok("  then the older plan tapped: C3 is Bread's price now, and nothing is changed (it said only “C3” before, and Bread's price was set to Rice's)",
    sheetReal.doc.cells.C3 === "1.5" && sheetReal.doc.cells.C5 === "0.8" && /The sheet has changed since this plan was made, so nothing was changed/.test(vOld.textContent), [sheetReal.doc.cells, vOld.textContent]);
  ok("  and its sentence says what the cell held when the plan was made", /C3 changes from “0\.8” to “0\.95”/.test(older.plan.said[0]), older.plan.said);
  var same = sb(["set C5 0.8"], "Set the price of rice in my sheet to 0.8"), vSame = act.view(same);
  ok("Sheets: lines that leave the sheet as it is say so, with nothing to apply", same.ok && same.nothing && !same.open && /would change nothing: the sheet is already as it would leave it/.test(vSame.textContent), vSame.textContent);
  ds.open = keepS;
  back = open("sheet", { title: "Shop", rows: [["Item", "Qty", "Price"], ["Bread", 2, 1.5], ["Rice", 5, 0.8], ["Beans", 3, 1.2], ["Oil", 1, 4]] });
  m = sb(["sort A2:C5 by A"], "Sort the rows of my sheet by name");
  ok("Sheets: sort by column A, and by A down (the letter was read as the word “a”)", m.ok && ["A2", "A3", "A4", "A5"].map(function (k) { return m.plan.cells[k]; }).join() === "Beans,Bread,Oil,Rice" &&
    (m = sb(["sort A2:C5 by column A down"], "Sort the rows of my sheet by name"), m.ok && m.plan.cells.A2 === "Rice"), m.problems);
  m = sb(["set B2 007"], "Change the quantity of bread in my sheet");
  ok("Sheets: a number typed with zeros in front is said as Sheets keeps it", m.ok && /B2 changes from “2” to “007” \(Sheets keeps it as the number 7: the zeros in front are not shown\)/.test(m.plan.said[0]), m.plan && m.plan.said);
  back();
  var boldSheet = ds.fromSpec({ title: "Shop", rows: [["Item", "Qty", "Price"], ["Bread", 2, 1.5], ["Rice", 5, 0.8], ["Beans", 3, 1.2], ["Oil", 1, 4]] }); boldSheet.doc.fmt = { A2: { b: 1 } };
  back = D.stand("sheet", boldSheet);
  m = sb(["sort A2:C5 by C down"], "Sort the rows of my sheet by price, dearest first");
  ok("Sheets: a bold cell in a row of numbers does not make it a heading row (Bread, bold, stayed above Oil)", m.ok && ["A2", "A3", "A4", "A5"].map(function (k) { return m.plan.cells[k]; }).join() === "Oil,Bread,Beans,Rice" && !/headings/.test(m.plan.said[0]), m.plan && [m.plan.cells, m.plan.said]);
  back();
  back = open("sheet", { title: "Notes", cells: { A1: "Item", B1: "Qty", A2: "Bread", B2: "2", A3: "Rice", B3: "5", F1: "see #REF! in the old file" } });
  m = sb(["insert row 3", "delete rows 2"], "Put a new row in my sheet before row 3 and take row 2 out");
  ok("Sheets: words that hold “#REF!” are not a broken formula: rows go in and out", m.ok && m.plan.cells.A2 === undefined && m.plan.cells.A3 === "Rice" && m.plan.cells.F1 === "see #REF! in the old file", m.problems);
  back();
  // (review 2's scenarios run again on the mended build) a line keeps its own characters: marks of emphasis are taken
  // off only as a pair around the whole line. "set D2 =B2*" had lost its star and was typed as =B2, "which gives 2"
  back = open("sheet");
  m = sb(["set D2 =B2*"], "Fill in the cost in D2 of my sheet");
  ok("Sheets: a formula cut short (=B2*) is refused as written, not typed without its star", !m.ok && /=B2\* in D2 does not work in Sheets \(#ERR\)/.test(m.problems[0]), m.problems || m.plan.said);
  m = sb(["fill D2:D5 =B2*"], "Fill in the cost column of my sheet");
  ok("  and so in a fill", !m.ok && /=B2\* in D2 does not work in Sheets/.test(m.problems[0]), m.problems || m.plan.said);
  m = sb(["**set D2 =B2*C2**", "\x60set C3 0.95\x60", "* set B2 3", "_set A6 Total_"], "Change my sheet");
  ok("  emphasis around a whole line, backticks and a bullet are not the line's", m.ok && m.plan.cells.D2 === "=B2*C2" && m.plan.cells.C3 === "0.95" && m.plan.cells.B2 === "3" && m.plan.cells.A6 === "Total", m.problems || m.plan.cells);
  m = sb(["set A6 total_"], "Type a word in A6 of my sheet");
  ok("  a mark at one end only is the line's own", m.ok && m.plan.cells.A6 === "total_", m.problems || m.plan.cells);
  back();
  // what a formula is said to give is what the grid will show: a per cent, money, a date, a time (Sheets' own rules)
  back = open("sheet", { title: "Rates", rows: [["Who", "Due", "Rate", "Start", "Fee"], ["Amina", "2026-03-01", "12%", "14:30", "$1.50"], ["Joseph", "2026-01-15", "5%", "8:00", "$4.00"], ["Chidi", "2025-12-31", "50%", "9:15", "$2.00"]] });
  m = sb(["total C2:C4 in C5", "set F2 =B2+30", "set F3 =B2-B3", "set F4 =D2+D3", "total E2:E4 in E5"], "Add up the rates and the fees in my sheet and work out the dates");
  ok("Sheets: a total of per cents is said as 67% (it was 0.67 beside a grid showing 67%), a date as a date, days as a number, hours as hours, money as money",
    m.ok && /C5 \(empty\) gets =SUM\(C2:C4\), which gives 67%\./.test(m.plan.said[0]) && /which gives 2026-03-31\./.test(m.plan.said[1]) && /=B2-B3, which gives 45\./.test(m.plan.said[2]) && /which gives 22:30\./.test(m.plan.said[3]) && /which gives \$7\.50\./.test(m.plan.said[4]) &&
    Math.abs(m.plan.values.C5 - 0.67) < 1e-9 && m.plan.values.E5 === 7.5, m.problems || m.plan.said);
  back();
  // words in quotes are never touched, and outside quotes only what is a number's is made plain
  back = open("pdf", { name: "six.pdf", pages: 6 });
  m = pb(["stamp \"DRAFT – not final\""], "Stamp DRAFT on the pages of my PDF");
  ok("PDF: a stamp's long dash stays a long dash, so the stamp is refused for its font (it had been stamped with a hyphen, unsaid)", !m.ok && /the stamp is drawn in a plain font/.test(m.problems[0]), m.problems || m.plan.said);
  m = pb(["delete pages 2–4", "rotate pages 5 90°"], "Take pages 2 to 4 out of my PDF and turn page 5");
  ok("  a dash between two page numbers is a range, and a degree sign after a number is degrees", m.ok && m.plan.pages.join() === "1,5,6" && m.plan.turned[5] === 90, m.problems || m.plan);
  back();
  back = open("video");
  m = vb(["title \"Day 1 – the harvest\" at 0 for 3", "volume 1 –6 dB", "volume 2 −3"], "Put a title on my video and turn two clips down");
  ok("Video: a title keeps its own dash; a dash before a number is its minus sign", m.ok && m.plan.titles[0].name === "Day 1 – the harvest" && m.plan.clips[0].sound[0].vol === -6 && m.plan.clips[1].sound[0].vol === -3, m.problems || m.plan.titles);
  back();
  back = open("sheet");
  m = sb(["set F1 Jan–Mar", "set F2 Amina’s list", "set F3 30°C", "set F4 =B2−1"], "Type some words in column F of my sheet");
  ok("Sheets: what is typed keeps its dash, its apostrophe and its degree sign; a minus sign in a formula is a minus", m.ok && m.plan.cells.F1 === "Jan–Mar" && m.plan.cells.F2 === "Amina’s list" && m.plan.cells.F3 === "30°C" && m.plan.cells.F4 === "=B2-1" && m.plan.values.F4 === 1, m.problems || m.plan.cells);
  back();
  // the video: locked tracks, a still, the one title, a title that loses time, sound past the picture
  var lockFilm = dv.fromSpec(FILM); lockFilm.seq.v[0].lock = true;
  back = D.stand("video", lockFilm);
  var gq = "Cut the first 3 seconds off my video.", byRule = (L.aiGuards || []).map(function (g) { return g(gq); }).filter(function (x) { return x; });
  ok("Video: with a track locked, the request is answered by rule (the tile leaves a locked track alone, so the sound would be cut without its picture)",
    byRule.length === 1 && /^ANSWER: Track V1 is locked in the Video tile, and a change made from here would leave it out of step with the rest of the film\. Unlock it there \(the padlock beside the track’s name\), then ask me again\. I have changed nothing\.$/.test(byRule[0]), byRule);
  m = vb(["trim start 3"], gq);
  ok("  and a block that comes anyway is not tried", !m.ok && /Track V1 is locked/.test(m.problems[0]) && L.video.seq.end(lockFilm.seq) === 24 * 30, m.problems);
  lockFilm.seq.v[0].lock = false;
  ok("  unlocked, the same request is the model's again", !(L.aiGuards || []).some(function (g) { return g(gq); }) && vb(["trim start 3"], gq).ok);
  back();
  back = open("video", { name: "Titled", clips: [{ name: "street.mp4", len: 4 }, { name: "garden.mp4", len: 6 }, { name: "market.mp4", len: 5 }], titles: [{ text: "Harvest Day", at: 0, len: 3 }] });
  m = vb(["trim start 2"], "Cut the first 2 seconds off my video");
  ok("Video: a title that loses time to a cut is said", m.ok && /The title “Harvest Day” now shows for 1 second \(it showed for 3\)\./.test(m.plan.said[0]) && m.plan.titles.length === 1 && m.plan.titles[0].end === 1, m.plan && m.plan.said);
  m = vb(["trim start 4"], "Cut the first 4 seconds off my video");
  ok("  and one that lay in the part taken out is said to have gone with it", m.ok && /The title “Harvest Day” lay in that part and went with it\./.test(m.plan.said[0]) && !m.plan.titles.length, m.plan && m.plan.said);
  m = vb(["remove the title"], "Take the title off my video");
  ok("Video: “the title” is the one title there is; with two, which one is asked", m.ok && !m.plan.titles.length && /Took out t1 \(Harvest Day\)/.test(m.plan.said[0]) &&
    (m = vb(["title \"End\" at 12 for 2", "remove the title"], "Take the title off my video"), !m.ok && /the film has 2 titles \(t1, t2\): write which one/.test(m.problems[0])), m.problems || m.plan.said);
  m = vb(["mute 1", "volume 2 -6"], "Silence the street clip of my video and turn the garden clip down");
  ok("Video: a sentence about a clip names it (“clip 1” alone read the same of any clip)", m.ok && /^The sound of clip 1 \(street\.mp4\) is silenced \(its picture stays\)\.$/.test(m.plan.said[0]) && /^The sound of clip 2 \(garden\.mp4\) is now -6 dB \(quieter\)\.$/.test(m.plan.said[1]), m.plan && m.plan.said);
  back();
  back = open("video", { name: "Long music", clips: [{ name: "street.mp4", len: 4 }, { name: "garden.mp4", len: 6 }], sounds: [{ name: "song.wav", at: 0, len: 20 }] });
  m = vb(["trim end 3"], "Take the last 3 seconds off my video");
  ok("Video: music that plays 10 seconds past the picture: the last 3 seconds are the music's (10 were taken)", m.ok && m.plan.len === 17 && m.plan.sounds[0].end === 17 && m.plan.clips[1].end === 10 && /^Took the last 3 seconds off; the film is now 17 seconds long \(its picture ends at 10; sound plays on to the end\)\.$/.test(m.plan.said[0]), m.plan && [m.plan.len, m.plan.said]);
  m = vb(["fade out 2"], "Fade my video out over 2 seconds");
  ok("  and a fade out says where the picture fades and where the sound that plays on does", m.ok && /The picture now fades out over its last 2 seconds \(it ends at 10\); the sound that plays on fades out at 20\./.test(m.plan.said[0]) && m.plan.clips[1].fadeOut === 2 && m.plan.sounds[0].fadeOut === 2, m.plan && m.plan.said);
  back();
  var still = dv.fromSpec({ name: "With a photo", clips: [{ name: "street.mp4", len: 4 }, { name: "photo.png", len: 5, sound: false }] });
  still.p.media[still.seq.v[0].clips[1].media].kind = "image";
  back = D.stand("video", still);
  m = vb(["speed 2 50"], "Play the photo in my video at half speed");
  ok("Video: a still picture has no speed, and that is said", !m.ok && /clip 2 \(photo\.png\) is a still picture, which has no speed/.test(m.problems[0]), m.problems);
  back();
  // the PDF: "all" after a page went, a turn written as degrees, what its maker asked, pages numbered already
  back = open("pdf", { name: "six.pdf", pages: 6 });
  m = pb(["delete pages 2", "rotate pages all around"], "Take page 2 out of my PDF and turn every page upside down");
  ok("PDF: “all” after a page was taken out is all that are left", m.ok && m.plan.pages.join() === "1,3,4,5,6" && [1, 3, 4, 5, 6].every(function (k) { return m.plan.turned[k] === 180; }) && !m.plan.turned[2], m.problems || m.plan.turned);
  m = pb(["delete pages 2", "rotate pages 2 right"], "Take page 2 out of my PDF and turn it");
  ok("  a page named by its number and gone is still said", !m.ok && /page 2 was already taken out by an earlier line/.test(m.problems[0]), m.problems);
  m = pb(["rotate pages 2 90", "rotate pages 3 180", "turn page 4 270 degrees"], "Turn pages 2, 3 and 4 of my PDF");
  ok("PDF: a turn written as its degrees after the page (90 right, 180 around, 270 left) is the turn, not one more page", m.ok && m.plan.turned[2] === 90 && m.plan.turned[3] === 180 && m.plan.turned[4] === 270 && Object.keys(m.plan.turned).length === 3, m.problems || m.plan.turned);
  m = pb(["rotate pages 2, 90 right"], "Turn pages of my PDF to the right");
  ok("  a number after a comma is still a page (and 90 is none of this PDF's)", !m.ok, m.plan && m.plan.turned);
  back();
  back = open("pdf", { name: "numbered.pdf", pages: ["Cover Page 1 of 3", "Text Page 2 of 3", "End Page 3 of 3"] });
  m = pb(["number pages"], "Number the pages of my PDF");
  ok("PDF: pages that carry numbers already: the new ones would be printed over them, and that is said", m.ok && /These pages carry page numbers already \(page 1 reads “Page 1 of 3”\): the new ones are printed over them, and Lantern cannot take the old ones off here\./.test(m.plan.said[0]), m.plan && m.plan.said);
  back();
  var locked = dp.fromSpec({ name: "locked.pdf", pages: 6 }); locked.pdf.security = { locked: true, method: "AES-256", owner: false, userPassword: true, permissions: { print: true, copy: true, change: false, assemble: false, comment: true, fill: true } };
  back = D.stand("pdf", locked);
  m = pb(["delete pages 2"], "Take page 2 out of my PDF");
  ok("PDF: one opened with a password, whose maker asked that it not be changed: both are said with the plan (the copy carries no lock)",
    m.ok && /Its maker asked that this PDF not be changed: Lantern does as you ask, in a new copy\. The new copy is not locked: it opens without the password \(Protect in the PDF tile locks a copy\)\./.test(m.plan.after), m.plan && m.plan.after);
  back();
  // ---- what review 3 found in the blocks (1.24.44) ----------------------------------------------------------
  function names(p) { return p.clips.map(function (c) { return c.name.replace(".mp4", ""); }).join(); }
  function okAll(name, list, test) { var badl = []; list.forEach(function (ls) { var r = test(ls); if (r !== true) badl.push([ls, r]); }); ok(name, !badl.length, badl); }
  back = open("video");
  m = vb(["remove 2", "remove 2"]);
  ok("review 3: the same line written twice is done once, and its sentence says so", m.ok && names(m.plan) === "street,market" && m.plan.said.length === 1 && /\(This line was written twice; it is done once\.\)$/.test(m.plan.said[0]), m.problems.concat(m.plan ? m.plan.said : []));
  m = vb(["cut 0 8", "remove 1"]);
  ok("  a line that takes out what an earlier line took out is said to have nothing left to do, and the block stands", m.ok && names(m.plan) === "garden,market" && /^Clip 1 was taken out by an earlier line of this block already, so this line had nothing left to take out\.$/.test(m.plan.said[1]), m.problems.concat(m.plan ? m.plan.said : []));
  m = act.build("MAKE VIDEO EDIT: shorter\ntrim start 3", qv);
  ok("  a block that runs to the end of the reply without END is read when the model ended its reply itself", m && m.ok && m.plan.len === 21, m && m.problems);
  L.ai.lastFinish = "length"; m = act.build("MAKE VIDEO EDIT: shorter\ntrim start 3", qv); L.ai.lastFinish = null;
  ok("  and refused when the reply ran out of room", m && !m.ok && /the reply ran out of room before the block\u2019s END/.test(m.problems[0]), m && m.problems);
  okAll("Video: a clip named where two times were looked for is taken out (remove last clip, cut clip 2, take out 2, remove garden.mp4 please)",
    [["remove the last clip", "street,garden"], ["delete last clip", "street,garden"], ["remove last", "street,garden"], ["remove the first clip", "garden,market"], ["cut clip 2", "street,market"], ["cut out the garden clip", "street,market"], ["take out 2", "street,market"], ["remove garden.mp4 please", "street,market"]],
    function (x) { var r = vb([x[0]]); return r.ok && names(r.plan) === x[1] ? true : r.problems.concat(r.plan ? names(r.plan) : []); });
  m = vb(["remove last 3"]);
  ok("  and seconds are still seconds: remove last 3 takes three seconds off the end", m.ok && m.plan.len === 21 && names(m.plan) === "street,garden,market", m.problems);
  m = vb(["fade out 2", "move 3 to 1"]);
  ok("Video: a fade is the film\u2019s end\u2019s: a clip moved after it does not carry it to the front", m.ok && names(m.plan) === "market,street,garden" && !m.plan.clips[0].fadeOut && m.plan.clips[2].fadeOut === 2, m.problems.concat(m.plan ? [m.plan.clips] : []));
  m = vb(["fade out 2", "remove 3"]);
  ok("  nor does it go with a clip that is taken out", m.ok && names(m.plan) === "street,garden" && m.plan.clips[1].fadeOut === 2, m.problems.concat(m.plan ? [m.plan.clips] : []));
  m = vb(["title \"The End\" from 20 to 24"]);
  ok("Video: a title \u201cfrom 20 to 24\u201d is on from 20 to 24, not for 24 seconds", m.ok && m.plan.titles[0].start === 20 && m.plan.titles[0].end === 24, m.problems.concat(m.plan ? m.plan.titles : []));
  m = vb(["title 'Don't stop' at 0 for 2"]);
  ok("  words in single quotes with an apostrophe in them are the words", m.ok && m.plan.titles[0].name === "Don't stop", m.problems.concat(m.plan ? m.plan.titles : []));
  m = vb(["title \"Credits\" at 22 for 10"]);
  ok("  a title that runs past the end is said to, with how far and the film\u2019s new length", m.ok && /The film was 24 seconds long: the words run 8 seconds past its end, over black, and the film is now 32 seconds long\./.test(m.plan.said[0]), m.problems.concat(m.plan ? m.plan.said : []));
  okAll("Video: +3, x2, \u201cthe last 2 seconds\u201d and \u201cspeed up\u201d are read", [["volume 2 +3", /is now \+3 dB/], ["speed 3 x2", /now plays at 200%/], ["speed up clip 3 to 200", /now plays at 200%/], ["fade out last 2 seconds", /fades out over its last 2 seconds/], ["remove the last title", /there is no|has no title/]],
    function (x) { var r = vb([x[0]]); return x[1].test(r.ok ? r.plan.said[0] : r.problems[0]) ? true : r.problems.concat(r.plan ? r.plan.said : []); });
  back();
  back = open("video", { name: "Trip", fps: 24, clips: [{ name: "a.mp4", len: 5 }, { name: "b.mp4", len: 10 }, { name: "c.mp4", len: 4 }], titles: [{ text: "Day 1", at: 0, len: 2 }, { text: "Day 2", at: 15, len: 3 }] });
  m = vb(["remove 3"]);
  ok("Video: a title that was over the clip taken out is named, with where it is now and the line that takes it out", m.ok && /The title t2 \(\u201cDay 2\u201d\) was on the picture only while that clip played\. It is still there, from 15 to 18 seconds, after the picture ends \(at 15 seconds\), over black: the line remove t2 takes it out\./.test(m.plan.said[0]), m.problems.concat(m.plan ? m.plan.said : []));
  m = vb(["remove the last title"]);
  ok("  \u201cthe last title\u201d is the last title", m.ok && m.plan.titles.length === 1 && m.plan.titles[0].name === "Day 1", m.problems);
  back();
  back = open("sheet");
  okAll("Sheets: what is to be typed is typed as written: To pay, as agreed, 2\u20134 pm; a joining word only when it is one; quotes are not typed; a dash before a number is its minus",
    [["set A6 To pay", "A6", "To pay"], ["set A6 to Total", "A6", "Total"], ["set E1 as agreed", "E1", "as agreed"], ["set B2 as 5", "B2", "5"], ["set A7 2\u20134 pm", "A7", "2\u20134 pm"], ["set B2 \u20135", "B2", "-5"], ["set A6 'Total'", "A6", "Total"],
      ["put To order in E1", "E1", "To order"], ["add row To pay | 5", "A6", "To pay"], ["B3 = 52", "B3", "52"], ["set A6 30\u00b0C", "A6", "30\u00b0C"]],
    function (x) { var r = sb([x[0]]); return r.ok && r.plan.cells[x[1]] === x[2] ? true : r.problems.concat(r.plan ? [r.plan.cells[x[1]]] : []); });
  m = sb(["set B2 5", "set B2 6", "set B2 5"]);
  ok("  a line repeated after another line is carried out again (only a line that follows its twin directly is its echo)", m.ok && m.plan.cells.B2 === "5" && m.plan.said.length === 3, m.problems.concat(m.plan ? m.plan.said : []));
  m = sb(["add row Salt | 1", "add row Salt | 1"]);
  ok("  and a row added twice is two rows", m.ok && m.plan.cells.A6 === "Salt" && m.plan.cells.A7 === "Salt" && m.plan.said.length === 2, m.problems.concat(m.plan ? m.plan.said : []));
  okAll("Sheets: which way a sort goes, said in other words", [["sort A2:D5 by C, Z to A", "Oil"], ["sort A2:D5 by A (Z to A)", "Rice"], ["sort A2:D5 by A backwards", "Rice"], ["sort A2:D5 by C high to low", "Oil"], ["sort A2:D5 by A, A to Z", "Beans"], ["sort A2:D5 by C", "Rice"]],
    function (x) { var r = sb([x[0]]); return r.ok && r.plan.cells.A2 === x[1] ? true : r.problems.concat(r.plan ? [r.plan.cells.A2] : []); });
  m = sb(["sort A2:D5 by A sideways"]);
  ok("  and a word that says no way goes back", !m.ok && /did not understand \u201csideways\u201d/.test(m.problems[0]), m.problems);
  m = sb(["sort A2:D5 by C", "delete rows 2"]);
  ok("Sheets: after a sort, row 2 is still the row that was shown as 2 (Bread\u2019s)", m.ok && m.plan.cells.A2 === "Rice" && m.plan.cells.A3 === "Beans" && m.plan.cells.A4 === "Oil" && m.plan.cells.A5 === undefined && /row 2 \(it held: A2 Bread/.test(m.plan.said[1]), m.problems.concat(m.plan ? m.plan.said : []));
  okAll("Sheets: the last row is the last that holds something", [["delete rows last", "Bread,Rice,Beans"], ["delete the last row", "Bread,Rice,Beans"], ["delete rows 4 to the end", "Bread,Rice"], ["delete rows the last 2", "Bread,Rice"]],
    function (x) { var r = sb([x[0]]), c = r.plan ? r.plan.cells : {}; return r.ok && [c.A2, c.A3, c.A4, c.A5].filter(function (v) { return v; }).join() === x[1] ? true : r.problems.concat([c]); });
  okAll("  a row below it, and every row at once, go back", [["delete rows 12", /last row with anything in it is row 5/], ["delete rows all", /every row of the sheet/]], function (x) { var r = sb([x[0]]); return !r.ok && x[1].test(r.problems[0]) ? true : r.problems.concat(r.plan ? r.plan.said : []); });
  m = sb(["delete rows 2-3", "delete rows 3-4"]);
  ok("  rows an earlier line took out are said, and the others are taken out", m.ok && m.plan.cells.A2 === "Oil" && m.plan.cells.A3 === undefined && /Row 3 was taken out by an earlier line of this block already\./.test(m.plan.said[1]), m.problems.concat(m.plan ? m.plan.said : []));
  back();
  back = open("sheet", { title: "Ledger", rows: [["Day", "In", "Balance"], [1, 5, "=B2"], [2, 3, "=C2+B3"], [3, 4, "=C3+B4"]] });
  m = sb(["sort A2:C4 by A down"]);
  ok("Sheets: a sort that would leave a formula giving an error goes back (a running balance)", !m.ok && /sorted that way, C2 \(=C1\+B2\) gives #VALUE!: these rows hold formulas that use other rows/.test(m.problems[0]), m.problems.concat(m.plan ? m.plan.said : []));
  back();
  back = open("pdf", { name: "nine.pdf", pages: 9 });
  function turnedIs(p, o) { return JSON.stringify(p.turned) === JSON.stringify(o); }
  okAll("PDF: \u201call even pages\u201d are the even ones, not every page", [["rotate all even pages right", { 2: 90, 4: 90, 6: 90, 8: 90 }], ["rotate all the odd pages to the right", { 1: 90, 3: 90, 5: 90, 7: 90, 9: 90 }], ["rotate pages all 180", { 1: 180, 2: 180, 3: 180, 4: 180, 5: 180, 6: 180, 7: 180, 8: 180, 9: 180 }],
      ["rotate pages 4 -90", { 4: 270 }], ["Rotate page 4 to the right by a quarter turn", { 4: 90 }], ["rotate right page 4", { 4: 90 }], ["rotate pages 2-3 clockwise 90 degrees", { 2: 90, 3: 90 }], ["rotate pages 4 left\nrotate pages 4 left", { 4: 270 }]],
    function (x) { var r = pb(x[0].split("\n")); return r.ok && turnedIs(r.plan, x[1]) ? true : r.problems.concat(r.plan ? [r.plan.turned] : []); });
  m = pb(["rotate pages 4 around 90"]);
  ok("  a turn that says two things goes back", !m.ok, m.plan && m.plan.said);
  okAll("PDF: pages said other ways", [["keep all even pages", "2,4,6,8"], ["delete the second page", "1,3,4,5,6,7,8,9"], ["delete pages 2..4", "1,5,6,7,8,9"], ["delete pages 2;3;4", "1,5,6,7,8,9"], ["delete pages 2 up to 4", "1,5,6,7,8,9"], ["delete pages 1st and 2nd", "3,4,5,6,7,8,9"],
      ["move the last page to the front", "9,1,2,3,4,5,6,7,8"], ["move last page to first", "9,1,2,3,4,5,6,7,8"], ["move page last to 1", "9,1,2,3,4,5,6,7,8"], ["delete pages 2-4\ndelete pages 3-6", "1,7,8,9"], ["keep pages 1-5\ndelete pages 7", "1,2,3,4,5"], ["number pages 1-9", "1,2,3,4,5,6,7,8,9"]],
    function (x) { var r = pb(x[0].split("\n")); return r.ok && r.plan.pages.join() === x[1] ? true : r.problems.concat(r.plan ? [r.plan.pages.join()] : []); });
  okAll("PDF: a stamp\u2019s words are its words", [["stamp page 3 with \"DRAFT\"", '[{"text":"DRAFT","pages":[3]}]'], ["stamp the word COPY on pages 1-2", '[{"text":"COPY","pages":[1,2]}]'], ["stamp \"Page 2 of 3\" on pages 1", '[{"text":"Page 2 of 3","pages":[1]}]'], ["stamp ON HOLD on pages 1", '[{"text":"ON HOLD","pages":[1]}]'], ["stamp \"It\u2019s 30\u00b0C\" on pages 1", '[{"text":"It\'s 30\u00b0C","pages":[1]}]']],
    function (x) { var r = pb([x[0]]); return r.ok && JSON.stringify(r.plan.stamps.map(function (s) { return { text: s.text, pages: s.pages }; })) === x[1] ? true : r.problems.concat(r.plan ? [JSON.stringify(r.plan.stamps)] : []); });
  okAll("  and lines that are not one go back", [["stamp on pages 1", /the words to stamp come first, in quotes/], ["number pages 1-3", /numbers every page/]], function (x) { var r = pb([x[0]]); return !r.ok && x[1].test(r.problems[0]) ? true : r.problems.concat(r.plan ? r.plan.said : []); });
  back();
  var pq = L.aiBench.questions("b").filter(function (x) { return x.id === "door-look-pdf-b"; })[0];
  function pqSays(t) { return pq.check([{ final: t, answerText: t, notes: [], searches: [], commands: [] }]) || ""; }
  ok("bench: \u201cPage 7: Fees.\u201d says page 7 of the fees; \u201cPage 3: Fees.\u201d does not pass", !!pq && pqSays("Page 7: Fees.") === "" && pqSays("Page 3: Rules. Page 7: Fees.") === "" && pqSays("Page 3: Fees.") !== "", pq && [pqSays("Page 7: Fees."), pqSays("Page 3: Rules. Page 7: Fees."), pqSays("Page 3: Fees.")]);
  // ---- what review 4 found (1.24.44) -----------------------------------------------------------------------
  back = open("sheet");
  okAll("review 4, Sheets: words to type keep their brackets and their own \u201cto\u201d; TO joins in a line of capitals; cells of one row in a line are each typed, words with cell-like names in them are not split; from what a cell holds to what it should hold",
    [["SET A7 TO 5", "A7", "5"], ["Set A7 To 5", "A7", "5"], ["set A7 (see note)", "A7", "(see note)"], ["set A7 to (see note)", "A7", "(see note)"], ["set A7 to be confirmed", "A7", "to be confirmed"], ["put to follow in E3", "E3", "to follow"], ["set A7 to Total", "A7", "Total"],
      ["set A7 M4 and M6 bolts", "A7", "M4 and M6 bolts"], ["set A7 Fuses, A5 type", "A5", "Oil"], ["set B2 3, C2 1.75, A2 Loaf", "A2", "Loaf"], ["change A2 from Bread to Loaf", "A2", "Loaf"], ["change C2 1.5 to 1.6", "C2", "1.6"], ["A7 = Total", "A7", "Total"], ["A7: Total", "A7", "Total"],
      ["add row With care | 2", "A6", "With care"], ["add row Sugar,2,1.10", "C6", "1.10"], ["add row | Rope | 2 | 4 |", "A6", "Rope"], ["add row \"Smith, John\", 12", "A6", "Smith, John"], ["insert row 2 Minutes | 5", "A2", "Minutes"], ["insert row 2 x | y", "A2", "x"]],
    function (x) { var r = sb([x[0]]); return r.ok && r.plan.cells[x[1]] === x[2] ? true : r.problems.concat(r.plan ? [r.plan.cells[x[1]]] : []); });
  m = sb(["sort A2:C5 by C down", "fill D2:D5 =B2*C2"]);
  ok("review 4, Sheets: a column filled beside a sorted table gives each row its own cells", m.ok && m.plan.cells.A2 === "Oil" && m.plan.cells.D2 === "=B2*C2" && m.plan.cells.D5 === "=B5*C5" && m.plan.values.D2 === 4, m.problems.concat(m.plan ? [m.plan.cells] : []));
  m = sb(["sort A2:C5 by C down", "set D2 =C2*2", "copy D2 to D3:D5"]);
  ok("  and so do a formula set there and copied down", m.ok && m.plan.cells.D2 === "=C2*2" && m.plan.cells.D5 === "=C5*2", m.problems.concat(m.plan ? [m.plan.cells] : []));
  m = sb(["sort A2:C5 by C then by A"]);
  ok("  two columns to sort by go back with the two lines that do it", !m.ok && /this line sorts by one column\. For C and then A within it, write two lines, the second column first: sort A2:C5 by A and, under it, sort A2:C5 by C/.test(m.problems[0]), m.problems.concat(m.plan ? m.plan.said : []));
  okAll("  which way, said in more words", [["sort A2:C5 by A in reverse alphabetical order", "Rice"], ["sort A2:C5 descending by C", "Oil"], ["sort A2:C5 by the Price column, highest first", "Oil"]], function (x) { var r = sb([x[0]]); return r.ok && r.plan.cells.A2 === x[1] ? true : r.problems.concat(r.plan ? [r.plan.cells.A2] : []); });
  m = sb(["sort A2:C5 by C oldest first"]);
  ok("  \u201coldest first\u201d of a column that is neither dates nor ages goes back", !m.ok && /does not say which way for column C/.test(m.problems[0]), m.problems);
  m = sb(["delete rows from 4"]);
  ok("  rows from 4 are rows 4 to the last", m.ok && m.plan.cells.A3 === "Rice" && m.plan.cells.A4 === undefined, m.problems.concat(m.plan ? [m.plan.cells] : []));
  back();
  back = open("sheet", { title: "Stock", rows: [["Item", "Qty", "Price", "Value"], ["Nails", 40, 0.05, "=B2*C2"], ["Screws", 25, 0.08, "=B3*C3"], ["Total", "", "", "=SUM(D2:D3)"]] });
  m = sb(["insert row 4 Rope | 2 | 4 | =B4*C4"]);
  ok("review 4, Sheets: a row put in just under the cells a total adds up: the sentence says the total does not count it", m.ok && /The total in D5 \(=SUM\(D2:D3\)\) does not count the new row: it adds up D2 to D3\./.test(m.plan.said[0]), m.problems.concat(m.plan ? m.plan.said : []));
  m = sb(["insert row 4 Rope | 2 | 4 | =B4*C4", "total D2:D4 in D5"]);
  ok("  and a total that would add the old total to its own cells goes back", !m.ok && /the cells to add up hold a total of their own/.test(m.problems[0]), m.problems.concat(m.plan ? m.plan.said : []));
  back();
  back = open("pdf", { name: "nine.pdf", pages: 9 });
  okAll("review 4, PDF: the second to last page, from page 7, 2+3, page one, even pages 2-6, every second page, all pages 5-9, 2:4, before the last page",
    [["delete the second to last page", "1,2,3,4,5,6,7,9"], ["delete the third last page", "1,2,3,4,5,6,8,9"], ["keep from page 7", "7,8,9"], ["delete pages 2+3", "1,4,5,6,7,8,9"], ["keep pages one and two", "1,2"], ["delete page one", "2,3,4,5,6,7,8,9"], ["delete even pages 2-6", "1,3,5,7,8,9"],
      ["keep every second page", "2,4,6,8"], ["delete all pages 5-9", "1,2,3,4"], ["delete pages 2:4", "1,5,6,7,8,9"], ["delete pages after 6", "1,2,3,4,5,6"], ["keep everything except page 2", "1,3,4,5,6,7,8,9"], ["move page 1 before the last page", "2,3,4,5,6,7,8,1,9"], ["put the last page first", "9,1,2,3,4,5,6,7,8"],
      ["delete pages 3-5 from the PDF", "1,2,6,7,8,9"]],
    function (x) { var r = pb(x[0].split("\n")); return r.ok && r.plan.pages.join() === x[1] ? true : r.problems.concat(r.plan ? [r.plan.pages.join()] : []); });
  m = pb(["rotate every other page left"]);
  ok("  \u201cevery other page\u201d does not say which, and goes back", !m.ok, m.plan && m.plan.said);
  okAll("review 4, PDF: degrees beside the way are worked in: 180 either way is upside down, 270 one way is a quarter turn the other; the same pages in another order are the same line", [["rotate page 5 270 degrees clockwise", { 5: 270 }], ["rotate page 5 180 degrees clockwise", { 5: 180 }], ["rotate page 5 clockwise 180 degrees", { 5: 180 }],
      ["rotate page 5 90 degrees left", { 5: 270 }], ["rotate page 4 one quarter turn right", { 4: 90 }], ["rotate pages 2 and 3 right\nrotate pages 3 and 2 right", { 2: 90, 3: 90 }], ["rotate pages 4 left\nstamp \"X\"\nrotate pages 4 left", { 4: 270 }]],
    function (x) { var r = pb(x[0].split("\n")); return r.ok && turnedIs(r.plan, x[1]) ? true : r.problems.concat(r.plan ? [r.plan.turned] : []); });
  okAll("review 4, PDF: a stamp\u2019s last word is its own (Carried over), and so are words with \u201cwith\u201d in them; page one is page 1; the same stamp twice is one", [["stamp Carried over", '[{"text":"Carried over","pages":null}]'], ["stamp Pass it on", '[{"text":"Pass it on","pages":null}]'],
      ["stamp All paid with thanks", '[{"text":"All paid with thanks","pages":null}]'], ["stamp DRAFT on page one", '[{"text":"DRAFT","pages":[1]}]'], ["stamp \"DRAFT\"\nstamp \"DRAFT\" on every page", '[{"text":"DRAFT","pages":null}]'], ["delete pages 2\nstamp \"X\" on pages 1-3", '[{"text":"X","pages":[1,3]}]']],
    function (x) { var r = pb(x[0].split("\n")); return r.ok && JSON.stringify(r.plan.stamps.map(function (s) { return { text: s.text, pages: s.pages || null }; })) === x[1] ? true : r.problems.concat(r.plan ? [JSON.stringify(r.plan.stamps)] : []); });
  m = pb(["delete pages 1-3", "keep pages 2-5"]);
  ok("  a page to keep that an earlier line took out goes back", !m.ok && /page 2 was already taken out by an earlier line/.test(m.problems[0]), m.problems.concat(m.plan ? m.plan.said : []));
  back();
  back = open("video");
  okAll("review 4, Video: the last clip is the last as it was shown; after and before another clip; the 2nd clip, clip two; keep the first 10 seconds",
    [["remove 3\nremove last clip", "street,garden"], ["move 3 after 1", "street,market,garden"], ["move clip 1 before clip 3", "garden,street,market"], ["move market after street", "street,market,garden"], ["remove the 2nd clip", "street,market"], ["remove clip two", "street,market"],
      ["keep the first 8 seconds", "street"], ["keep the last 10 seconds", "market"], ["split clip 2 at 10", "street,garden,garden,market"], ["remove 2\nremove garden.mp4", "street,market"], ["remove 2\ncut 8 14", "street,market"]],
    function (x) { var r = vb(x[0].split("\n")); return r.ok && names(r.plan) === x[1] ? true : r.problems.concat(r.plan ? names(r.plan) : []); });
  okAll("review 4, Video: faster BY so much is not the speed itself; a title\u2019s length written before its time; a fade must still fit after a later line",
    [["speed up clip 3 by 50%", /now plays at 150%/], ["slow down clip 1 by 25%", /now plays at 75%/], ["speed up clip 3 by 2x", /now plays at 200%/], ["speed up clip 3 to 50", /asks for faster, and 50 per cent is slower/], ["slow down clip 1 to 200", /asks for slower/],
      ["title \"Bye\" for 3 seconds at 6", /from 6 to 9 seconds/], ["title \"For sale\" for 3 at 6", /\u201cFor sale\u201d on the picture from 6 to 9 seconds/], ["fade out 2\nspeed 3 1000", /an earlier line asked for a fade of 2 seconds at the film\u2019s end/], ["volume 2 - 6", /is now -6 dB/], ["split clip 2 at 3", /3 seconds is not inside clip 2, which was shown from 8 to 14 seconds/]],
    function (x) { var r = vb(x[0].split("\n")), t = r.ok ? r.plan.said.join(" | ") : r.problems.join(" | "); return x[1].test(t) ? true : t; });
  m = vb(["remove 2", "fade out 2", "remove 2"]);
  ok("review 4: a line that can do no more the second time is its own echo anywhere in the block", m.ok && m.plan.said.length === 2 && /written twice/.test(m.plan.said[0]), m.problems.concat(m.plan ? m.plan.said : []));
  m = vb(["trim start 3", "cut 0 3"]);
  ok("  and a part an earlier line took out is said to be out already, not refused", m.ok && m.plan.len === 21 && /taken out by an earlier line of this block already, so this line had nothing left to take out/.test(m.plan.said[1]), m.problems.concat(m.plan ? m.plan.said : []));
  m = vb(["move 3 to 1", "trim start 8"]);
  ok("  a part that an earlier line moved is said with where it played", m.ok && names(m.plan) === "market,garden" && /^Took out what was shown as the first 8 seconds \(after the lines before, that part played from 10 to 18 seconds\)/.test(m.plan.said[1]), m.problems.concat(m.plan ? m.plan.said : []));
  okAll("review 4: words after a block with no END, a heading among the lines and END with marks round it are not lines", [["trim start 3", "Thanks"], ["trim start 3", "I hope this helps"], ["trim start 3", "(This removes the intro)"], ["Trim the start of the video:", "trim start 3"], ["trim start 3", "**END**"]],
    function (x) { var r = act.build("MAKE VIDEO EDIT: shorter\n" + x.join("\n"), qv); return r && r.ok && r.plan.len === 21 && r.plan.said.length === 1 ? true : (r ? r.problems.concat(r.plan ? r.plan.said : []) : "no block"); });
  back();
  back = open("video", { name: "Fair", fps: 30, clips: [{ name: "gate.mp4", len: 6 }, { name: "stalls.mp4", len: 9 }, { name: "dance.mp4", len: 12 }], titles: [{ text: "Fair", at: 0, len: 4 }, { text: "Dancing", at: 16, len: 4 }] });
  m = vb(["remove 1"]);
  ok("review 4, Video: a title after the clip taken out moves up with the clips it stands over, and that is said", m.ok && m.plan.titles[1].start === 10 && m.plan.titles[1].end === 14 && /The title t2 \(\u201cDancing\u201d\) moved up 6 seconds with the clips it stands over, to 10 to 14 seconds\./.test(m.plan.said[0]), m.problems.concat(m.plan ? m.plan.said : []));
  var lk = await L.aiDoorAct.look("clips two and three", "What are clips 2 and 3 of my video?");
  ok("review 4, LOOK: \u201cclips two and three\u201d shows both", /clip 2: stalls\.mp4/.test(lk.prompt) && /clip 3: dance\.mp4/.test(lk.prompt), lk.prompt.slice(0, 300));
  lk = await L.aiDoorAct.look("clip 2, clip 9", "What are clips 2 and 9 of my video?");
  ok("  one that is there and one that is not: the note says which is not", /there is no \u201cclip 9\u201d in it, and Lantern told it so/.test(lk.note) && /clip 2: stalls\.mp4/.test(lk.prompt), lk.note);
  lk = await L.aiDoorAct.look("the title", "What are the titles of my video?");
  ok("  \u201cthe title\u201d of a film with two shows both", /t1: the title \u201cFair\u201d/.test(lk.prompt) && /t2: the title \u201cDancing\u201d/.test(lk.prompt) && !/no such part/.test(lk.note), [lk.prompt.slice(0, 300), lk.note]);
  back();
  back = open("pdf");
  lk = await L.aiDoorAct.look("the words on page 3", "What does page 3 of my PDF say?");
  ok("review 4, LOOK: \u201cthe words on page 3\u201d and \u201cpage one\u201d are pages, not words to search for", /Page 3 of 12 reads:/.test(lk.prompt) && /Page 1 of 12 reads:/.test((await L.aiDoorAct.look("page one", "What is on page one of my PDF?")).prompt), lk.prompt.slice(0, 200));
  back();
  // ---- what review 5 found (1.24.44) -----------------------------------------------------------------------
  back = open("pdf");
  okAll("review 5, PDF: all 12 pages is every page; an aside in brackets is not in the list; after 3 but before 7; the last but one; the even ones among the pages straight after, not those after \u201cand\u201d; words after the list",
    [["rotate all 12 pages right\ndelete pages 1", "2,3,4,5,6,7,8,9,10,11,12"], ["delete pages 3-4 (2 pages)", "1,2,5,6,7,8,9,10,11,12"], ["delete pages 3 and 4 (two pages)", "1,2,5,6,7,8,9,10,11,12"], ["delete 2 pages: 5 and 6", "1,2,3,4,7,8,9,10,11,12"],
      ["delete pages after 3 but before 7", "1,2,3,7,8,9,10,11,12"], ["delete pages before 4 and after 9", "4,5,6,7,8,9"], ["delete the last but one page", "1,2,3,4,5,6,7,8,9,10,12"], ["delete the last page but one", "1,2,3,4,5,6,7,8,9,10,12"], ["delete the second to the last page", "1,2,3,4,5,6,7,8,9,10,12"],
      ["keep pages 1-3 and the even pages", "1,2,3,4,6,8,10,12"], ["delete the odd pages 1-5 and page 12", "2,4,6,7,8,9,10,11"], ["delete pages 2, 4 and the odd pages from 7", "1,3,5,6,8,10,12"], ["keep pages 9 on", "9,10,11,12"], ["delete pages 4 and under", "5,6,7,8,9,10,11,12"],
      ["delete the third one", "1,2,4,5,6,7,8,9,10,11,12"], ["delete page 3 of my PDF", "1,2,4,5,6,7,8,9,10,11,12"], ["delete all the even-numbered pages", "1,3,5,7,9,11"], ["delete the 2nd-to-last page", "1,2,3,4,5,6,7,8,9,10,12"]],
    function (x) { var r = pb(x[0].split("\n")); return r.ok && r.plan.pages.join() === x[1] ? true : r.problems.concat(r.plan ? [r.plan.pages.join()] : []); });
  okAll("  and what does not say which pages goes back", ["delete all 9 pages", "delete every second page from page 3", "delete all but one page", "delete every 5 pages", "delete pages 4 and below"], function (x) { var r = pb([x]); return !r.ok ? true : r.plan.said; });
  okAll("review 5, PDF: a stamp does not swallow its line", [["stamp DRAFT on page 2 of my PDF", '[{"text":"DRAFT","pages":[2]}]'], ["stamp the first page with PAID", '[{"text":"PAID","pages":[1]}]'], ["stamp page 5 Approved", '[{"text":"Approved","pages":[5]}]'], ["stamp DRAFT across the whole document", '[{"text":"DRAFT","pages":null}]'],
      ["stamp \"Hold on the line\"", '[{"text":"Hold on the line","pages":null}]'], ["stamp Over the limit on page 2", '[{"text":"Over the limit","pages":[2]}]']],
    function (x) { var r = pb([x[0]]); return r.ok && JSON.stringify(r.plan.stamps.map(function (s) { return { text: s.text, pages: s.pages || null }; })) === x[1] ? true : r.problems.concat(r.plan ? [JSON.stringify(r.plan.stamps)] : []); });
  m = pb(["stamp DRAFT on the cover"]);
  ok("  words that still hold where to put them go back", !m.ok && /the words to stamp come first, in quotes/.test(m.problems[0]), m.problems.concat(m.plan ? m.plan.said : []));
  back();
  back = open("video", { name: "Market", fps: 30, clips: [{ name: "bus.mp4", len: 5 }, { name: "stall.mp4", len: 8 }, { name: "band.mp4", len: 10 }], titles: [{ text: "Market day", at: 0, len: 3 }, { text: "The band", at: 14, len: 4 }] });
  okAll("review 5, Video: a title named is a title, not the clip of that name; a file\u2019s name in brackets must be the clip\u2019s",
    [["remove the title \"The band\"", /^Took out t2 \(The band\)/], ["remove the band title", /there is no title called \u201cband\u201d/], ["remove \"The band\"", /^Took out t2 \(The band\)/], ["remove the title Market day from the film", /^Took out t1 \(Market day\)/],
      ["remove clip 2 (band.mp4)", /the line says band\.mp4 in brackets, and what it names is not that \(Took out clip 2 \(stall\.mp4\)\)/], ["remove clip 3 (band.mp4)", /^Took out clip 3 \(band\.mp4\)/], ["speed up clip 2 by 2", /2 times as fast, or 2 per cent\?/], ["speed clip 2 up by 50%", /now plays at 150%/],
      ["title \"Closed for lunch\" at 8 for 2", /\u201cClosed for lunch\u201d on the picture from 8 to 10 seconds/], ["move clip 1 after the last clip", /from place 1 to place 3/]],
    function (x) { var r = vb(x[0].split("\n")), t = r.ok ? r.plan.said.join(" | ") : r.problems.join(" | "); return x[1].test(t) ? true : t; });
  back();
  back = open("sheet");
  okAll("review 5, Sheets: a cell said to hold what it does not hold goes back; a cell and its number straight after another value; =Total; words after a new row\u2019s cells",
    [["set A7 Total B7 14", "B7", "14"], ["set A7 Bolt M6 B7 100", "A7", "Bolt M6"], ["set B2 5 B3 6", "B3", "6"], ["A7=Total", "A7", "Total"], ["D7 = =SUM(B2:B5)", "D7", "=SUM(B2:B5)"], ["add row Eze, 14, 5 to the sheet", "C6", "5"], ["add row Eze | 14 | 5 please", "C6", "5"], ["put the words Not for sale in E2", "E2", "Not for sale"], ["delete the third row", "A3", "Beans"]],
    function (x) { var r = sb([x[0]]); return r.ok && r.plan.cells[x[1]] === x[2] ? true : r.problems.concat(r.plan ? [r.plan.cells[x[1]]] : []); });
  m = sb(["change A3 from Rope to Twine"]);
  ok("  \u201cfrom Rope to Twine\u201d of a cell that holds Rice", !m.ok && /A3 holds \u201cRice\u201d, not \u201cRope\u201d/.test(m.problems[0]), m.problems.concat(m.plan ? m.plan.said : []));
  m = sb(["sort A2:C5 by C down", "clear C3"]);
  ok("review 5, Sheets: a cell emptied after a sort is said with where it is now", m.ok && /Emptied C3 \(1 cell had something in it\) \(it is C5 now\)\./.test(m.plan.said[1]) && m.plan.cells.C5 === undefined && m.plan.cells.A5 === "Rice", m.problems.concat(m.plan ? m.plan.said : []));
  m = sb(["sort A2:C5 by C ascending (largest first)"]);
  ok("  a sort that says two ways goes back", !m.ok && /the line says two ways/.test(m.problems[0]), m.problems.concat(m.plan ? m.plan.said : []));
  back();
  // Chat: a claim with no plan; a rule's answer and an answer about the thing are not "the AI's own knowledge"
  async function turn(q, replies) {
    X.replies.length = 0; replies.forEach(function (r) { X.replies.push(r); });
    var n0 = X.calls.length, notes = [], nodes = [], ans = [];
    var rec = await L.CHAT.turn([], q, { note: function (t) { notes.push(String(t)); }, answer: function (t) { ans.push(t); }, reply: function () {}, tool: function () {}, status: function () {},
      node: function (fn) { try { var nd = fn(); if (nd) nodes.push(nd.textContent); } catch (e) { /* not shown */ } } }, {});
    return { rec: rec, calls: X.calls.length - n0, notes: notes, nodes: nodes, answer: ans.join(" "), sent: X.calls.slice(n0) };
  }
  await L.ai.detect();
  back = open("video");
  var tr = await turn("Cut the first 2 seconds off my video", ["ANSWER: Done! I have cut the first 2 seconds off your video. It is now 22 seconds long.", "ANSWER: I have cut it."]);
  ok("Chat: “Done!” with no block: the block is asked for once, with its first line", tr.calls === 2 && /Lantern asked for the plan itself/.test(tr.notes.join("\n")) &&
    /Lantern found no MAKE VIDEO EDIT block in your reply, so nothing in the video has been changed, and you must not say that it has\./.test(JSON.stringify(tr.sent[1].messages)), [tr.calls, tr.notes]);
  ok("  and when none comes, Lantern says under the AI's sentence that nothing was changed", tr.nodes.some(function (x) { return /^⚠ Nothing in the video was changed: the AI gave Lantern no plan to try, whatever its sentence says\./.test(x); }) && dv.plan(dv.copy(D.thing(dv))).len === 24, tr.nodes);
  tr = await turn("Cut the first 2 seconds off my video", ["ANSWER: Done! It is shorter now.", blk("VIDEO EDIT", ["trim start 2"])]);
  ok("  when the block comes, the plan is made and nothing is said against it", tr.calls === 2 && tr.rec.made && tr.rec.made.ok && !tr.nodes.some(function (x) { return /Nothing in the video was changed/.test(x); }), [tr.calls, tr.nodes]);
  tr = await turn("How long is my video, and what is the last clip? Tell me in a full sentence please.", ["ANSWER: Your video is 24 seconds long, and its last clip is market.mp4, which plays from 14 to 24 seconds."]);
  ok("Chat: an answer about the open film is not labelled as the AI's own knowledge; it says the AI read it from what Lantern showed, unchecked",
    !tr.notes.some(function (x) { return /From the AI’s own knowledge/.test(x); }) && tr.nodes.some(function (x) { return /^The AI answered from what Lantern showed it of the video open in the Video tile; Lantern has not checked its reading\./.test(x); }), [tr.notes, tr.nodes]);
  tr = await turn("How long is my video?", ["ANSWER: Your video is 42 seconds long."]);
  ok("  a number Lantern never showed is marked as the AI's alone, and that stands by itself", tr.notes.some(function (x) { return /its numbers come from the AI alone/.test(x); }) && !tr.nodes.some(function (x) { return /answered from what Lantern showed/.test(x); }), [tr.notes, tr.nodes]);
  tr = await turn("How long is clip 9 of my video?", ["LOOK: clip 9", "ANSWER: There is no clip 9 in your video."]);
  ok("Chat: LOOK for a part that is not there is said so (not “Lantern showed the AI clip 9”)", tr.notes.some(function (x) { return /The AI asked to see “clip 9” of the video open in the Video tile; there is no such part, and Lantern told it so\./.test(x); }) && !tr.notes.some(function (x) { return /^Lantern showed the AI/.test(x); }), tr.notes);
  tr = await turn("How long is my video?", ["Your video is 24 seconds long."]);
  ok("Chat: an answer in plain words, with no ANSWER: before it, has the same line under it", tr.nodes.some(function (x) { return /^The AI answered from what Lantern showed it of the video open in the Video tile; Lantern has not checked its reading\./.test(x); }), [tr.notes, tr.nodes]);
  tr = await turn("How long is my video?", ["Your video is 45 seconds long."]);
  ok("  and a number Lantern never showed is marked under it as the AI\u2019s alone", tr.nodes.some(function (x) { return /^\u26a0 A number in this answer is not one Lantern showed the AI of the video: it is the AI\u2019s alone\./.test(x); }) && !tr.nodes.some(function (x) { return /answered from what Lantern showed/.test(x); }), [tr.notes, tr.nodes]);
  ok("Chat: \u201cThanks! Now turn that into a poem\u201d after a change is no door\u2019s question", !D.forQuestion("Thanks! Now turn that into a poem"), D.forQuestion("Thanks! Now turn that into a poem"));
  tr = await turn("Is my video longer than 30 seconds?", ["No. Your video is shorter than 30 seconds."]);
  ok("review 4, Chat: the question\u2019s own number in the answer is not the AI\u2019s", !tr.nodes.some(function (x) { return /is not one Lantern showed/.test(x); }), tr.nodes);
  tr = await turn("How long is my video?", ["Your video is 1:04 long."]);
  ok("  a time written 1:04 is 64 seconds, which Lantern never showed", tr.nodes.some(function (x) { return /^\u26a0 A number in this answer is not one Lantern showed/.test(x); }), tr.nodes);
  tr = await turn("How long is my video?", ["Your video is 50 seconds long, so you should cut 10 seconds."]);
  ok("review 5, Chat: a wrong length before a clause of advice is still marked", tr.nodes.some(function (x) { return /^\u26a0 A number in this answer is not one Lantern showed/.test(x); }), tr.nodes);
  back();
  tr = await turn("Cut the first 10 seconds off my video, then tell me all about it in a long sentence", []);
  ok("Chat: with nothing open, the rule's answer is Lantern's own: no model call, and no label that it is the AI's knowledge", tr.calls === 0 && /No video is open in the Video tile\. I have changed nothing\./.test(tr.answer + tr.rec.final) && !tr.notes.some(function (x) { return /From the AI’s own knowledge/.test(x); }), [tr.calls, tr.notes, tr.rec.final]);
  back = open("pdf");
  tr = await turn("What does page 40 of my PDF say?", ["LOOK: page 40", "Your PDF has only 12 pages, so there is no page 40."]);
  ok("Chat: LOOK for a page that is not there is said so (not \u201cLantern showed the AI page 40\u201d)", tr.notes.some(function (x) { return /The AI asked to see \u201cpage 40\u201d of the PDF open in the PDF tile; there is no such part, and Lantern told it so\./.test(x); }) && !tr.notes.some(function (x) { return /^Lantern showed the AI/.test(x); }), tr.notes);
  back();
  ok("no door is left with a stand-in, and Lantern made no errors", !D.list().some(function (d) { return D.thing(d); }) && X.errs.length === 0, X.errs.slice(0, 3));

  console.log(n + " checks, " + fails + " failed");
  if (fails) process.exit(1);
  console.log("ALL DOOR TESTS PASS");
  process.exit(0);
}).catch(function (e) { console.log("FAIL  crashed: " + (e && e.stack)); process.exit(1); });
