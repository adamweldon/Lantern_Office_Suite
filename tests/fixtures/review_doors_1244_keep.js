// The inputs of the doors' reviews (1.24.44) where Lantern does not do what the reviewer wanted, each with why.
// tests/review_doors_1244.js replays the reviews and reads this.
"use strict";
var AS_SHOWN = "every time, clip, row and page in a block means the thing as Lantern showed it, so the same line written twice asks for the same part twice: the second is said to be done already (the reviewer worked the block out as if the second line meant what was left)";
var NO_COLON = "MAKE SHEET EDIT without its colon is no block to AI_ACTIONS (its reader is not the doors\u2019): Chat\u2019s own turn for a reply with no block asks for the block once (Lantern.chatNoBlock), as for every MAKE kind";
module.exports = {
  asked: {},
  blocks: {
    "school | MAKE VIDEO EDIT: shorter\ntrim start 5\ntrim start 5\nEND": AS_SHOWN,
    "marks | MAKE SHEET EDIT: two fewer\ndelete row 5\ndelete row 5\nEND": AS_SHOWN,
    "groceries | MAKE SHEET EDIT\ntotal D2:D5 in D6\nEND": NO_COLON,
    "manual | MAKE PDF EDIT\ndelete pages 3\nEND": NO_COLON,
    "contacts | MAKE SHEET EDIT: by town\nsort A1:B5 by B\nEND": "a top row of words over rows of words cannot be told from a row like the others (the reviewer\u2019s own sheet \u201ctowns\u201d has no headings, and a rule that took the top row as headings spoiled it). Lantern sorts what the line names, as Sheets would, and says that row 1 went with the rest and the line that leaves it on top; with the heading\u2019s own word (sort A1:B5 by Town) it is known and stays"
  },
  bench: {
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
