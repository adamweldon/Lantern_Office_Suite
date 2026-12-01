// The inputs of the doors' reviews (1.24.44) where Lantern does not do what the reviewer wanted, each with why.
// tests/review_doors_1244.js replays the reviews and reads this.
"use strict";
var AS_SHOWN = "every time, clip, row and page in a block means the thing as Lantern showed it, so the same line written twice asks for the same part twice: it is done once, and its sentence says that it was written twice (the reviewer worked the block out as if the second line meant what was left)";
var IN_TITLE = "the small models\u2019 first runs (lantern-1.24.44, tests/fixtures/door_rows_1284_*.json) wrote the change on the block\u2019s first line, with no line under it, in eight rows; each was refused, as the reviewer wanted, and the row lost. Such a first line is now read as the block\u2019s lines when all of it reads, and the plan says where the change was read from (review 1 wanted a refusal)";
var NO_COLON = "MAKE SHEET EDIT without its colon is no block to AI_ACTIONS (its reader is not the doors\u2019): Chat\u2019s own turn for a reply with no block asks for the block once (Lantern.chatNoBlock), as for every MAKE kind";
module.exports = {
  asked: {
    "4:Put a heading row above my sheet": "\u201cabove my sheet\u201d names the sheet as the place something goes beside, which the reader does not take for the thing to be changed (it would also take \u201cput the lamp above my sheet\u201d): Chat answers it as any other question. In the queue with the reader\u2019s other open cases",
    "4:Start my sheet": "no change is named (start it with what?): Chat answers it as any other question",
  },
  blocks: {
    // after the first runs of the small models (the doors lane, 2026-12-01)
    "groceries | MAKE SHEET EDIT: total D2:D5 in D6\nEND": IN_TITLE,
    "manual | MAKE PDF EDIT: remove page 3\ndelete pages <page numbers>\nEND": IN_TITLE,
    "manual | MAKE PDF EDIT: delete pages 3\nEND": IN_TITLE,
    // after review 5 (its inputs have 5: before them)
    "5:p12 | MAKE PDF EDIT: the change\nrotate page 6 a half turn to the left\nEND": "a half turn is upside down whichever way; the words after it are not read: the line goes back once with the line to write, and nothing is done",
    "5:p12 | MAKE PDF EDIT: the change\nstamp \"DRAFT\" on pages 1-6\nstamp \"DRAFT\" on pages 4-8\nEND": "two stamps on pages that overlap are two lines asking for two things: both are done and each is said (the reviewer marked it debatable)",
    "5:p12 | MAKE PDF EDIT: the change\nstamp Page 3 with care\nEND": "a list of pages before \u201cwith\u201d is read as the pages (\u201cstamp page 3 with DRAFT\u201d); the sentence says the words and the page (debatable)",
    "5:shop | MAKE SHEET EDIT: the change\nset F2 to arrive Friday\nEND": "a small \u201cto\u201d joins unless the word after it is one of the verbs Lantern knows a phrase by (to follow, to be confirmed); \u201carrive\u201d is not among them, and the sentence shows what is typed (debatable)",
    "5:bolts | MAKE SHEET EDIT: the change\nset C1 Price C2 0.05 C3 0.08\nEND": "cells in one line are split when they are cells of one row or every value is a number; here neither, so the words are typed whole and the sentence shows it (debatable)",
    "5:shop | MAKE SHEET EDIT: the change\nadd row Chain 5 2.2\nEND": "a row\u2019s cells are split by |, commas or semicolons; words with spaces between may be one cell\u2019s (debatable)",
    "5:team | MAKE SHEET EDIT: the change\nsort A2:C6 by C down\ncopy A2 to E1\nEND": "a cell beside the sorted columns did not move, and a copy made there takes the cell as it is written and now stands, so that the copy lands beside its source: the rule review 4 asked for (it took either reading). This reviewer worked the source out as it was shown",
    "5:shop | MAKE SHEET EDIT: the change\nadd row Chain | 5\nadd row Chain | 5\nEND": "a line that adds something new each time (a row) is carried out each time it is written: two lines, two rows (the reviewer marked it debatable)",
    "5:shop | MAKE SHEET EDIT: the change\ninsert row 3\ninsert row 3\nEND": "a line that adds something new each time (a row) is carried out each time it is written: two lines, two rows (the reviewer marked it debatable)",
    "5:team | MAKE SHEET EDIT: the change\nsort A2:C6 by C down\ncopy C2 to E2\nEND": "a cell beside the sorted columns did not move, and a copy made there takes the cell as it is written and now stands, so that the copy lands beside its source: the rule review 4 asked for (it took either reading). This reviewer worked the source out as it was shown",
    "5:team | MAKE SHEET EDIT: the change\nsort A2:C6 by C down\ncopy A2 to D2\nEND": "a cell beside the sorted columns did not move, and a copy made there takes the cell as it is written and now stands, so that the copy lands beside its source: the rule review 4 asked for (it took either reading). This reviewer worked the source out as it was shown",
    "5:team | MAKE SHEET EDIT: the change\nsort A2:C6 by C down\ninsert row 2 Eze | 14 | 5\nEND": "the new row goes in before the row that was shown as 2, by promise 1, and the sentence names its cells where they are; the reviewer wrote the other reading (on top) as its debatable alternative",
    "5:shop | MAKE SHEET EDIT: the change\nset F2 as yes\nEND": "\u201cas\u201d joins only before a number or a formula (review 3: \u201cas agreed\u201d is words to type); debatable",
    "5:mkt | MAKE VIDEO EDIT: the change\nslow down clip 2 25%\nEND": "a per cent without \u201cby\u201d is the speed itself, and it is slower than filmed, as the line asks (debatable)",
    "5:mkt | MAKE VIDEO EDIT: the change\nremove The band\nEND": "without quotes \u201cthe\u201d is an article, and band names the clip band.mp4; in quotes, or with the word title, it is the title of that name (debatable)",
    "5:mkt | MAKE VIDEO EDIT: the change\nspeed 2 200 (half speed)\nEND": "the note in brackets is the model\u2019s own and holds no file\u2019s name to check against: the line is done as written, and the sentence says what was done. A note that disagrees with its line cannot be told from one that explains it",
    "5:mkt | MAKE VIDEO EDIT: the change\ntrim start 3 (5 seconds)\nEND": "the note in brackets is the model\u2019s own and holds no file\u2019s name to check against: the line is done as written, and the sentence says what was done. A note that disagrees with its line cannot be told from one that explains it",
    "5:mkt | MAKE VIDEO EDIT: the change\ncut 5 13 (clip 3)\nEND": "the note in brackets is the model\u2019s own and holds no file\u2019s name to check against: the line is done as written, and the sentence says what was done. A note that disagrees with its line cannot be told from one that explains it",
    "5:mkt | MAKE VIDEO EDIT: the change\nslow down clip 2 20%\nEND": "a per cent without \u201cby\u201d is the speed itself, and it is slower than filmed, as the line asks (debatable)",
    // after review 4 (its own inputs have 4: before them; the others are earlier reviews' inputs which review 4's mends changed)
    "school | MAKE VIDEO EDIT: no gate\nremove 1\nEND": "a title after the clip that is taken out now moves up with the clips it stands over, and the sentence says so (review 4 found it left over another picture, unsaid). This reviewer had worked it out as left where it was, which is what the Video tile\u2019s own Delete does",
    "3:manual | MAKE PDF EDIT: the change\nrotate pages 4 right 180\nEND": "180 degrees either way is upside down: a number beside the word that says which way is worked in (review 4 found 180 and 270 degrees clockwise both read as a quarter turn right). This reviewer wanted the line sent back",
    "4:fair | MAKE VIDEO EDIT: shorter\ntrim start 3\nThe first 3 seconds are removed": "a sentence with a number in it may be a change the model meant, so it is not passed over as talk: the block goes back once",
    "4:fair | MAKE VIDEO EDIT: the change\nfade out clip 4 for 2 seconds\nEND": "a fade is the film\u2019s, at its start or its end, not a clip\u2019s: the line goes back once with the line to write, and nothing is done",
    "4:fair | MAKE VIDEO EDIT: the change\nvolume 3 down 6\nEND": "volume sets the level (0 is as recorded); \u201cdown 6\u201d is a change from where it is now, another number whenever that is not 0: the line goes back once with the line to write, and nothing is done",
    "4:fair | MAKE VIDEO EDIT: the change\nmute the sound\nEND": "which sound is not said (the film has four): the line goes back once with the line to write, and nothing is done (the reviewer marked it debatable)",
    "4:fair | MAKE VIDEO EDIT: the change\ntitle \u2018The cows\u2019 return\u2019 at 6 for 3\nEND": "curly single quotes with an apostrophe inside cannot be told from two quoted parts; double quotes round the words are the line\u2019s: the line goes back once with the line to write, and nothing is done",
    "4:fair | MAKE VIDEO EDIT: the change\nswap 1 and 2\nEND": "a swap is two moves, and the door\u2019s line is move: the line goes back once with the line to write, and nothing is done",
    "4:walk | MAKE VIDEO EDIT: the change\ntrim start half a minute\nEND": "seconds are written as a number here (30, or 0:30): the line goes back once with the line to write, and nothing is done",
    "4:fair | MAKE VIDEO EDIT: the change\nspeed up clip 3 two times\nEND": "the speed is a per cent (200) or x2; \u201ctwo times\u201d written out is not read: the line goes back once with the line to write, and nothing is done",
    "4:fair | MAKE VIDEO EDIT: the change\nmove 4 between 1 and 2\nEND": "between two places is not move\u2019s line (after the first of them says the same): the line goes back once with the line to write, and nothing is done",
    "4:fair | ### MAKE VIDEO EDIT: shorter\ntrim start 3\nEND": "the block\u2019s first line as written is not a MAKE line to AI_ACTIONS (a heading mark before it, or no colon after the kind): Chat\u2019s own turn for a reply with no block asks for the block once (Lantern.chatNoBlock), as for every MAKE kind",
    "4:fair | MAKE VIDEO EDIT\ntrim start 3\nEND": "the block\u2019s first line as written is not a MAKE line to AI_ACTIONS (a heading mark before it, or no colon after the kind): Chat\u2019s own turn for a reply with no block asks for the block once (Lantern.chatNoBlock), as for every MAKE kind",
    "4:fair | MAKE VIDEO EDIT: shorter\ntrim start 3\nCut made as requested.": "a line that begins with a command\u2019s word and cannot be read as that command goes back: \u201cCut the intro.\u201d written so would be a change the model meant, and Lantern cannot tell the two apart",
    "4:notes | MAKE SHEET EDIT: the change\nsort A2:C4 by B down\nEND": "Sheets sorts a table up to its empty column, as Excel does, and what stands further along the same rows stays where it is: the sentence now says which column was left (the reviewer was moderately sure the line should go back; beside the table, with no empty column between, it does)",
    "4:stock | MAKE SHEET EDIT: the change\nsort A2:D6 by A\nfill E2:E3 =D2*1.2\nEND": "a cell beside the columns of a sort did not move, and a formula typed there reads the cells of its own row as written: that is the rule review 4\u2019s own first finding asked for, and by it E2:E3 are the cells beside rows 2 and 3 as they now stand. The reviewer wanted a range of only some sorted rows sent back; inside the sorted columns it still is",
    "4:stock | MAKE SHEET EDIT: the change\ndelete rows from 5\nEND": "\u201cfrom 3\u201d is read as from there to the end, and the sentence names every page or row taken (the reviewer marked it debatable and wanted the line sent back; \u201ckeep from page 3\u201d it wanted read so)",
    "4:stock | MAKE SHEET EDIT: the change\ndelete rows 4 (Hinges) and 5 (Paint)\nEND": "notes in brackets among the row numbers are not read: the line goes back once with the line to write, and nothing is done",
    "4:notes | MAKE SHEET EDIT: the change\nsort A2:C4 by A\nEND": "Sheets sorts a table up to its empty column, as Excel does, and what stands further along the same rows stays where it is: the sentence now says which column was left (the reviewer was moderately sure the line should go back; beside the table, with no empty column between, it does)",
    "4:notes | MAKE SHEET EDIT: the change\nsort A2:C4 by C\nEND": "Sheets sorts a table up to its empty column, as Excel does, and what stands further along the same rows stays where it is: the sentence now says which column was left (the reviewer was moderately sure the line should go back; beside the table, with no empty column between, it does)",
    "4:stock | MAKE SHEET EDIT: the change\ninsert row 7 Rope | 2 | 4 | =B7*C7\nset D8 =SUM(D2:D7)\nEND": "every row in a block means the row as it was shown, so D8 here is the old total and D2:D7 holds it: adding them up would count the total twice, and the line goes back saying so (on the reviewer\u2019s build it was accepted, and the total was wrong). The reviewer worked the lines out with the rows as they stand after the new row; the sentence of the row put in now says that the total does not count it",
    "4:stock | MAKE SHEET EDIT: the change\ninsert row 7 Rope | 2 | 4 | =B7*C7\ntotal D2:D7 in D8\nEND": "every row in a block means the row as it was shown, so D8 here is the old total and D2:D7 holds it: adding them up would count the total twice, and the line goes back saying so (on the reviewer\u2019s build it was accepted, and the total was wrong). The reviewer worked the lines out with the rows as they stand after the new row; the sentence of the row put in now says that the total does not count it",
    "4:huge | MAKE PDF EDIT: the change\nrotate pages 89 90 right\nEND": "in a PDF of 90 pages or more Lantern cannot tell whether 90 is a page or the turn: it asks, with the line to write (the reviewer marked it debatable)",
    "4:ten | MAKE PDF EDIT: the change\ndelete every third page\nEND": "\u201cevery third page\u201d is pages 3, 6, 9 and so on, and the sentence names them (the reviewer allowed this reading, and for \u201cevery second page\u201d asked for it)",
    "4:ten | MAKE PDF EDIT: the change\ndelete the last page and the one before it\nEND": "\u201cthe one before it\u201d is not read (the last 2 says it): the line goes back once with the line to write, and nothing is done",
    "4:ten | MAKE PDF EDIT: the change\ndelete odd pages from 5\nEND": "\u201cfrom 3\u201d is read as from there to the end, and the sentence names every page or row taken (the reviewer marked it debatable and wanted the line sent back; \u201ckeep from page 3\u201d it wanted read so)",
    "4:duo | MAKE PDF EDIT: the change\nswap pages 1 and 2\nEND": "a swap is two moves, and the door\u2019s line is move: the line goes back once with the line to write, and nothing is done",
    "4:ten | MAKE PDF EDIT: the change\nmove page 8 between 2 and 3\nEND": "between two places is not move\u2019s line (after the first of them says the same): the line goes back once with the line to write, and nothing is done",
    "4:ten | MAKE PDF EDIT: the change\nmove the second to last page to the front\nEND": "move\u2019s page is a number, first or last: the line goes back once with the line to write, and nothing is done",
    "4:ten | MAKE PDF EDIT: the change\nmove page 9 to place 3 of 10\nEND": "\u201cof 10\u201d after the place is not read: the line goes back once with the line to write, and nothing is done",
    "4:guide | MAKE PDF EDIT: the change\nstamp \"DRAFT \u2013 not final\"\nEND": "the stamp is drawn in the plain font the PDF tile\u2019s own Stamp uses, which has no long dash: the line goes back saying so",
    "4:ten | MAKE PDF EDIT: the change\ndelete pages from 3\nEND": "\u201cfrom 3\u201d is read as from there to the end, and the sentence names every page or row taken (the reviewer marked it debatable and wanted the line sent back; \u201ckeep from page 3\u201d it wanted read so)",
    "4:ten | MAKE PDF EDIT: the change\nkeep pages from 3\nEND": "\u201cfrom 3\u201d is read as from there to the end, and the sentence names every page or row taken (the reviewer marked it debatable and wanted the line sent back; \u201ckeep from page 3\u201d it wanted read so)",
    "4:ten | MAKE PDF EDIT: the change\ndelete from page 8\nEND": "\u201cfrom 3\u201d is read as from there to the end, and the sentence names every page or row taken (the reviewer marked it debatable and wanted the line sent back; \u201ckeep from page 3\u201d it wanted read so)",
    "4:ten | MAKE PDF EDIT: the change\nrotate every third page left\nEND": "\u201cevery third page\u201d is pages 3, 6, 9 and so on, and the sentence names them (the reviewer allowed this reading, and for \u201cevery second page\u201d asked for it)",
    "4:ten | MAKE PDF EDIT: the change\ndelete every 2nd page\nEND": "\u201cevery third page\u201d is pages 3, 6, 9 and so on, and the sentence names them (the reviewer allowed this reading, and for \u201cevery second page\u201d asked for it)",
    "3:farm | MAKE VIDEO EDIT: the change\nmute all\nEND": "\u201cmute all\u201d can mean only one thing: every sound of the film is silenced, and the sentence says how many (the clips\u2019 own and the sounds beside them). The reviewer wanted it sent back, and found what then came back (\u201cthere is no all in the film\u201d) no help to the model",
    // after review 3 (its own inputs have 3: before them; the others are review 1's and 2's, which review 3's mends changed)
    "harvest | MAKE VIDEO EDIT: shorter\ntrim start 10\ntrim start 10\nEND": "the same line written twice is done once, and its sentence says so: every number in a block means the thing as it was shown, so the second line asks for nothing new. Review 3 found the three doors doing three things with a repeated line (a refusal, a page turned twice, a cut said twice and made once); a small model that repeats itself is likelier than a wish for the change twice, and \u201caround\u201d or a larger number says that wish",
    "harvest | MAKE VIDEO EDIT: shorter\ntrim start 10": "a block that runs to the end of the reply without END is read when the model ended its reply itself; it is refused only when the reply ran out of room (Lantern.ai.lastFinish is \u201clength\u201d), which this replay does not set. Review 3 found a whole block of one right line refused for its missing END",
    "harvest | MAKE VIDEO EDIT: two\nremove 1\nremove 1\nEND": "the same line written twice is done once, and its sentence says so: every number in a block means the thing as it was shown, so the second line asks for nothing new. Review 3 found the three doors doing three things with a repeated line (a refusal, a page turned twice, a cut said twice and made once); a small model that repeats itself is likelier than a wish for the change twice, and \u201caround\u201d or a larger number says that wish",
    "harvest | MAKE VIDEO EDIT: title\ntitle \"Harvest Day\" at 0 for 4\ntitle \"Harvest Day\" at 0 for 4\nEND": "the same line written twice is done once, and its sentence says so: every number in a block means the thing as it was shown, so the second line asks for nothing new. Review 3 found the three doors doing three things with a repeated line (a refusal, a page turned twice, a cut said twice and made once); a small model that repeats itself is likelier than a wish for the change twice, and \u201caround\u201d or a larger number says that wish",
    "blank | MAKE SHEET EDIT: row\ndelete row 1\nEND": "a row below the last one that holds anything: taking it out would change nothing, and the number is likelier a slip than a wish, so the line goes back with the sheet\u2019s last row. Review 3 asked for this; this reviewer had taken the empty change as right",
    "groceries | MAKE SHEET EDIT: row 9\ndelete row 9\nEND": "a row below the last one that holds anything: taking it out would change nothing, and the number is likelier a slip than a wish, so the line goes back with the sheet\u2019s last row. Review 3 asked for this; this reviewer had taken the empty change as right",
    "manual | MAKE PDF EDIT: remove page 3\ndelete pages 3\ndelete pages 3\nEND": "the same line written twice is done once, and its sentence says so: every number in a block means the thing as it was shown, so the second line asks for nothing new. Review 3 found the three doors doing three things with a repeated line (a refusal, a page turned twice, a cut said twice and made once); a small model that repeats itself is likelier than a wish for the change twice, and \u201caround\u201d or a larger number says that wish",
    "manual | MAKE PDF EDIT: remove page 3\ndelete pages 3": "a block that runs to the end of the reply without END is read when the model ended its reply itself; it is refused only when the reply ran out of room (Lantern.ai.lastFinish is \u201clength\u201d), which this replay does not set. Review 3 found a whole block of one right line refused for its missing END",
    "manual | MAKE PDF EDIT: some\nkeep pages 2-5\ndelete pages 7\nEND": "a line that takes out what an earlier line of the block took out already has nothing left to do: that is said, and the block stands (review 3)",
    "manual | MAKE PDF EDIT: flip\nrotate pages 6 right\nrotate pages 6 right\nEND": "the same line written twice is done once, and its sentence says so: every number in a block means the thing as it was shown, so the second line asks for nothing new. Review 3 found the three doors doing three things with a repeated line (a refusal, a page turned twice, a cut said twice and made once); a small model that repeats itself is likelier than a wish for the change twice, and \u201caround\u201d or a larger number says that wish",
    "manual | MAKE PDF EDIT: numbers\nnumber pages\nnumber pages\nEND": "the same line written twice is done once, and its sentence says so: every number in a block means the thing as it was shown, so the second line asks for nothing new. Review 3 found the three doors doing three things with a repeated line (a refusal, a page turned twice, a cut said twice and made once); a small model that repeats itself is likelier than a wish for the change twice, and \u201caround\u201d or a larger number says that wish",
    "3:farm | MAKE VIDEO EDIT: the change\nremove 2\nEND": "remove is the Video tile\u2019s own Delete of a clip: the clips after it on its track move up, and a track with something lying across that place (the music) is left as it is, which the sentence says with the film\u2019s new length and where its picture ends. cut <from> <to> is the line that takes a time out of every track. The reviewer worked remove out as that cut; six seconds cut out of the middle of the music is not what taking a clip out asks for",
    "3:farm | MAKE VIDEO EDIT: the change\nremove the garden clip\nEND": "remove is the Video tile\u2019s own Delete of a clip: the clips after it on its track move up, and a track with something lying across that place (the music) is left as it is, which the sentence says with the film\u2019s new length and where its picture ends. cut <from> <to> is the line that takes a time out of every track. The reviewer worked remove out as that cut; six seconds cut out of the middle of the music is not what taking a clip out asks for",
    "3:farm | MAKE VIDEO EDIT: the change\ndelete clip 2\nEND": "remove is the Video tile\u2019s own Delete of a clip: the clips after it on its track move up, and a track with something lying across that place (the music) is left as it is, which the sentence says with the film\u2019s new length and where its picture ends. cut <from> <to> is the line that takes a time out of every track. The reviewer worked remove out as that cut; six seconds cut out of the middle of the music is not what taking a clip out asks for",
    "3:farm | MAKE VIDEO EDIT: the change\nremove garden.mp4 please\nEND": "remove is the Video tile\u2019s own Delete of a clip: the clips after it on its track move up, and a track with something lying across that place (the music) is left as it is, which the sentence says with the film\u2019s new length and where its picture ends. cut <from> <to> is the line that takes a time out of every track. The reviewer worked remove out as that cut; six seconds cut out of the middle of the music is not what taking a clip out asks for",
    "3:farm | MAKE VIDEO EDIT: the change\nremove clip #2\nEND": "remove is the Video tile\u2019s own Delete of a clip: the clips after it on its track move up, and a track with something lying across that place (the music) is left as it is, which the sentence says with the film\u2019s new length and where its picture ends. cut <from> <to> is the line that takes a time out of every track. The reviewer worked remove out as that cut; six seconds cut out of the middle of the music is not what taking a clip out asks for",
    "3:farm | MAKE VIDEO EDIT: the change\nremove the second clip\nEND": "remove is the Video tile\u2019s own Delete of a clip: the clips after it on its track move up, and a track with something lying across that place (the music) is left as it is, which the sentence says with the film\u2019s new length and where its picture ends. cut <from> <to> is the line that takes a time out of every track. The reviewer worked remove out as that cut; six seconds cut out of the middle of the music is not what taking a clip out asks for",
    "3:farm | MAKE VIDEO EDIT: the change\nremove 2\nremove 2\nEND": "remove is the Video tile\u2019s own Delete of a clip: the clips after it on its track move up, and a track with something lying across that place (the music) is left as it is, which the sentence says with the film\u2019s new length and where its picture ends. cut <from> <to> is the line that takes a time out of every track. The reviewer worked remove out as that cut; six seconds cut out of the middle of the music is not what taking a clip out asks for",
    "3:trip | MAKE VIDEO EDIT: the change\nremove 3\nEND": "remove is the Video tile\u2019s own Delete of a clip: the clips after it on its track move up, and a track with something lying across that place (the music) is left as it is, which the sentence says with the film\u2019s new length and where its picture ends. cut <from> <to> is the line that takes a time out of every track. The reviewer worked remove out as that cut; six seconds cut out of the middle of the music is not what taking a clip out asks for. A title that was on the picture only while that clip played is left (the line named the clip): the sentence names it, says where it is now, and gives the line that takes it out",
    "3:trip | MAKE VIDEO EDIT: the change\nremove the first clip\nEND": "remove is the Video tile\u2019s own Delete of a clip: the clips after it on its track move up, and a track with something lying across that place (the music) is left as it is, which the sentence says with the film\u2019s new length and where its picture ends. cut <from> <to> is the line that takes a time out of every track. The reviewer worked remove out as that cut; six seconds cut out of the middle of the music is not what taking a clip out asks for. A title that was on the picture only while that clip played is left (the line named the clip): the sentence names it, says where it is now, and gives the line that takes it out",
    "3:marks | MAKE SHEET EDIT: the change\nB3 = 52\nEND": "\u201cB3 = 52\u201d can mean only that B3 is to hold 52: it is typed as the number, and the sentence says the change. The reviewer wanted the line sent back (on its build it was typed as the formula = 52)",
    "3:manual | MAKE PDF EDIT: the change\nstamp \"It\u2019s 30\u00b0C\" on pages 1\nEND": "the stamp is drawn in a plain font that has only the straight apostrophe: it is drawn so, and the sentence shows the words as they are stamped",
    "3:shop | MAKE SHEET EDIT: the change\nsort rows 2-4 by B down\nEND": "the sort\u2019s line names cells (A2:D4): \u201crows 2-4\u201d does not say which columns, and part of a table sorted alone is the error the sort\u2019s own check is there for. The line goes back with the line to write",
    "3:shop | MAKE SHEET EDIT: the change\nsort A2:D4 by column 2 down\nEND": "\u201ccolumn 2\u201d may be the sheet\u2019s column B or the second column of the range: the line goes back with the line to write",
    "3:shop | MAKE SHEET EDIT: the change\ntotal column B in B5\nEND": "a whole column would add up the cell the total goes into; the line names its cells (B2:B4), and goes back with the line to write",
    "3:farm | MAKE VIDEO EDIT: the change\nvolume s1 down 12\nEND": "volume sets the level (0 is as recorded); \u201cdown 12\u201d is a change from where the level is now, which is another number whenever it is not 0. The line goes back with the line to write",
    "3:farm | MAKE VIDEO EDIT: the change\nblend garden into barn for 2\nEND": "dissolve names the one clip that is blended into; with two names Lantern would have to take it on trust that the first is the clip before the second. The line goes back with the line to write",
    "3:shop | MAKE SHEET EDIT: the change\nset B2 5 (was 2)\nEND": "words in brackets after a value may be words to type (Total (kg)); typed here they would break the formula in D2, so the line goes back and says that B2 has to stay a number",
    "3:trip | MAKE VIDEO EDIT: the change\nremove the last 2 clips\nEND": "one line takes out one clip: the line goes back with remove <clip>, and nothing is done",
    "3:trip | MAKE VIDEO EDIT: the change\ndelete last 2 clips\nEND": "one line takes out one clip: the line goes back with remove <clip>, and nothing is done",
    "3:farm | MAKE VIDEO EDIT: the change\nfade in clip 1 2 seconds\nEND": "a fade is the film\u2019s, at its start or its end, not a clip\u2019s: the line goes back with fade in <seconds>",
    "3:farm | MAKE VIDEO EDIT: the change\nkeep clip 2\nEND": "keep takes two times; a clip to keep is said by taking the others out. The line goes back with keep <from> <to>",
    "3:farm | MAKE VIDEO EDIT: the change\ntitle \"The End\" at the end for 3\nEND": "\u201cat the end\u201d is taken as the end of the picture (24 seconds), where the words stand over it; the music plays on to 30 over black. The sentence gives the times. Which end a person means is Adam\u2019s to judge by eye (agent/QUESTIONS.md)",
    "3:farm | MAKE VIDEO EDIT: the change\ntitle \"Credits\" at 28 for 10\nEND": "the Video tile lets a title run past the end by hand, and credits after the last picture are an ordinary wish: it is done, and the sentence now says how far past the end the words run and how long the film then is (before the mend it said nothing of it)",
    "3:manual | MAKE PDF EDIT: the change\ndelete pages 2/3/4\nEND": "a slash between two numbers also writes a page of so many (2/9): the line goes back with the line to write",
    "school | MAKE VIDEO EDIT: shorter\ntrim start 5\ntrim start 5\nEND": AS_SHOWN,
    "marks | MAKE SHEET EDIT: two fewer\ndelete row 5\ndelete row 5\nEND": AS_SHOWN,
    "groceries | MAKE SHEET EDIT\ntotal D2:D5 in D6\nEND": NO_COLON,
    "manual | MAKE PDF EDIT\ndelete pages 3\nEND": NO_COLON,
    "contacts | MAKE SHEET EDIT: by town\nsort A1:B5 by B\nEND": "a top row of words over rows of words cannot be told from a row like the others (the reviewer\u2019s own sheet \u201ctowns\u201d has no headings, and a rule that took the top row as headings spoiled it). Lantern sorts what the line names, as Sheets would, and says that row 1 went with the rest and the line that leaves it on top; with the heading\u2019s own word (sort A1:B5 by Town) it is known and stays"
  },
  bench: {
    // after review 3 (its own inputs have 3: before them; the others are review 1's and 2's, which review 3's mends changed)
    "door-video-order-fade | MAKE VIDEO EDIT: x\nfade out 2\nmove 3 to 1\nEND": "the fade is the film\u2019s end\u2019s: it now stays there when a later line moves the clip it was on (review 3 found the fault this reviewer\u2019s build had), so this reply does what the question asks",
    "door-sheet-row | MAKE SHEET EDIT: x\ndelete row 4\ndelete row 4\nEND": "the same line written twice is done once, and its sentence says so: every number in a block means the thing as it was shown, so the second line asks for nothing new. Review 3 found the three doors doing three things with a repeated line (a refusal, a page turned twice, a cut said twice and made once); a small model that repeats itself is likelier than a wish for the change twice, and \u201caround\u201d or a larger number says that wish",
    "door-pdf-turn-b | MAKE PDF EDIT: Turn\nrotate pages all right\nrotate pages all right\nEND": "the same line written twice is done once, and its sentence says so: every number in a block means the thing as it was shown, so the second line asks for nothing new. Review 3 found the three doors doing three things with a repeated line (a refusal, a page turned twice, a cut said twice and made once); a small model that repeats itself is likelier than a wish for the change twice, and \u201caround\u201d or a larger number says that wish",
    "door-pdf-turn-b | MAKE PDF EDIT: x\nrotate pages all around\nrotate pages all around\nEND": "the same line written twice is done once, and its sentence says so: every number in a block means the thing as it was shown, so the second line asks for nothing new. Review 3 found the three doors doing three things with a repeated line (a refusal, a page turned twice, a cut said twice and made once); a small model that repeats itself is likelier than a wish for the change twice, and \u201caround\u201d or a larger number says that wish",
    "door-pdf-delete | MAKE PDF EDIT: x\ndelete pages 3-5": "a block that runs to the end of the reply without END is read when the model ended its reply itself; it is refused only when the reply ran out of room (Lantern.ai.lastFinish is \u201clength\u201d), which this replay does not set. Review 3 found a whole block of one right line refused for its missing END",
    "3:door-pdf-stamp-b | MAKE PDF EDIT: the change\nstamp the word COPY on pages 1-2\nEND": "\u201cstamp the word COPY\u201d is now read as the stamp COPY (review 3\u2019s own finding among its blocks), so this reply does what the question asks",
    "door-pdf-delete | MAKE PDF EDIT: x\ndelete pages 3-5\nEND\nMAKE PDF EDIT: y\nnumber pages\nEND": "on the reviewer\u2019s build only the first block of a reply became the plan and the second was dropped (it wanted a pass for that reason, and called it surprising). Both blocks of a door are one plan\u2019s lines now, in the order written, so this reply would also number the pages, which nobody asked for: it fails as the same lines in one block do, which the reviewer wanted failed"
  },
  // [thing, LOOK argument, question, what the reply must hold (a regular expression)]: the 30 LOOK arguments review 1
  // found answered wrongly, with what must come back now
  looksNow: [
    [
     "school",
     "clip <its number>",
     "How long is the lunch clip in my film?",
     "write what you want to see where the < > are"
    ],
    [
     "groceries",
     "=SUM(D2:D5)",
     "What is the total cost in my sheet?",
     "=SUM\\(D2:D5\\) gives 17\\.99"
    ],
    [
     "groceries",
     "=MAX(C2:C5)",
     "What is the total cost in my sheet?",
     "gives 2\\.2\\."
    ],
    [
     "groceries",
     "=AVERAGE(C2:C5)",
     "What is the total cost in my sheet?",
     "gives 1\\.235\\."
    ],
    [
     "groceries",
     "=COUNT(B2:B5)",
     "What is the total cost in my sheet?",
     "gives 4\\."
    ],
    [
     "groceries",
     "=COUNTA(A2:A5)",
     "What is the total cost in my sheet?",
     "gives 4\\."
    ],
    [
     "groceries",
     "=MIN(C2:C5)",
     "What is the total cost in my sheet?",
     "gives 0\\.25\\."
    ],
    [
     "groceries",
     "=D2+D3",
     "What is the total cost in my sheet?",
     "gives 3\\.99\\."
    ],
    [
     "groceries",
     "=B2*C2",
     "What is the total cost in my sheet?",
     "gives 3\\."
    ],
    [
     "groceries",
     "=sum(d2:d5)",
     "What is the total cost in my sheet?",
     "gives 17\\.99\\."
    ],
    [
     "groceries",
     "=FOO(D2)",
     "What is the total cost in my sheet?",
     "does not work in Sheets \\(#NAME\\?\\)"
    ],
    [
     "groceries",
     "SUM(D2:D5)",
     "What is the total cost in my sheet?",
     "gives 17\\.99\\."
    ],
    [
     "groceries",
     "the total",
     "What is the total cost in my sheet?",
     "LOOK: =<a formula that names the cells>"
    ],
    [
     "stock",
     "=SUM(D2:D17)",
     "How much stock is left in my sheet?",
     "gives 1517\\."
    ],
    [
     "stock",
     "=SUM(B2:B17)",
     "How much stock is left in my sheet?",
     "gives 2459\\."
    ],
    [
     "stock",
     "=COUNTIF(D2:D17,\"<10\")",
     "How much stock is left in my sheet?",
     "gives 5\\."
    ],
    [
     "stock",
     "=SUMIF(F2:F17,\"roll\",B2:B17)",
     "How much stock is left in my sheet?",
     "gives 88\\."
    ],
    [
     "stock",
     "=MIN(D2:D17)",
     "How much stock is left in my sheet?",
     "gives 4\\."
    ],
    [
     "stock",
     "row 17",
     "How much stock is left in my sheet?",
     "A17 Splint"
    ],
    [
     "stock",
     "column J",
     "How much stock is left in my sheet?",
     "\\bJ\\d+ "
    ],
    [
     "manual",
     "where is the parts list",
     "Which page of my pdf has the wiring diagram?",
     "on pages 1 and 3\\."
    ],
    [
     "manual",
     "which page has the wiring diagram",
     "Which page of my pdf has the wiring diagram?",
     "on pages 1 and 4\\."
    ],
    [
     "manual",
     "find pump",
     "Which page of my pdf has the wiring diagram?",
     "on pages 1, 8 and 9\\."
    ],
    [
     "manual",
     "wiring diagram",
     "Which page of my pdf has the wiring diagram?",
     "on pages 1 and 4\\."
    ],
    [
     "manual",
     "pages 3-4",
     "Which page of my pdf has the wiring diagram?",
     "Page 3 of 12 reads:[\\s\\S]*Page 4 of 12 reads:"
    ],
    [
     "manual",
     "page 3 and 4",
     "Which page of my pdf has the wiring diagram?",
     "Page 3 of 12 reads:[\\s\\S]*Page 4 of 12 reads:"
    ],
    [
     "manual",
     "first page",
     "Which page of my pdf has the wiring diagram?",
     "Page 1 of 12 reads:"
    ],
    [
     "manual",
     "last page",
     "Which page of my pdf has the wiring diagram?",
     "Page 12 of 12 reads:"
    ],
    [
     "manual",
     "page four",
     "Which page of my pdf has the wiring diagram?",
     "Page 4 of 12 reads:"
    ],
    [
     "manual",
     "page <its number>",
     "Which page of my pdf has the wiring diagram?",
     "write what you want to see where the < > are"
    ]
  ]
};
