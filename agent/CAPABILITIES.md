# What Lantern can do, and what it is weighed against

Adam, 2026-11-17: "Anything that is available on commercial software should be
available on Lantern as much as possible plus more while being easier to use
where possible." And 2026-12-07: "we need to continue building lantern's
capability out for all tiles/modules through time ... by checking what is
available in every compatible tile (ex: writer should be weighed against word
and google docs functionality with options added to keep it as competitive as
is feasible within an html running program with ai) When I check in with it
there should be a listing of all improved capability functionalities".

This file is that listing. The lead keeps it (`LANTERN_LEAD.md`, "The standing
work"); a tile's own sheet, feature by feature, is `agent/tiles/<tile>.md`.
Adam's phone does not show this file: he gets it as a PDF (ask any Lantern
chat "send me the capability list").

## What was added, newest first

One line each: the date, the version, the tile, what a person can do now, and
how the AI reaches it ("by hand only" when it cannot yet).

(Starts with 1.24.47. Everything before it is in `CHANGELOG.md`; bringing
that history here, one line a capability from 1.24.0 on, is a job for a
worker: the queue.)

## Every tile, and what it is weighed against

"Weighed" is the version at which the tile's sheet was last written or read
again. The rotation takes the tile weighed longest ago; a tile never weighed
comes first, in the order below. The lead may add a product to weigh
against, and says so in the tile's sheet.

| Tile | Weighed against | Weighed | Where its list is |
|---|---|---|---|
| Writer | Word, Google Docs, LibreOffice Writer | never | |
| Sheets | Excel, Google Sheets | 1.24.24 to 1.24.28 (functions, editing, Excel files) | the queue, "what commercial office software does" |
| Slides | PowerPoint, Google Slides | never (PowerPoint files open and save since 1.24.29) | |
| Draw | Visio, draw.io; for schematics, an electrical CAD's symbol and wire rules | never | |
| PDF | Acrobat | 1.24.39 to 1.24.41 | the queue, the PDF track |
| Photo | Photoshop, GIMP | 1.24.42 | the queue, the Photo track |
| Video | Premiere, DaVinci Resolve | 1.24.43 | the queue, the Video track |
| Code Lab, Turtle Code | the Arduino IDE, VS Code, Scratch | never | |
| Music, Compose | a notation program and a simple multitrack recorder (MuseScore, GarageBand); a grammar and style checker | never | |
| Planner, Clock | a calendar with reminders (Outlook, Google Calendar); a task board | never | |
| Ledger, Invoice | small-business bookkeeping (QuickBooks, Wave) | never | |
| Flashcards, Typing, Math Drill | Anki; a typing tutor; a drill program | never | |
| Calculator, Convert | a scientific and graphing calculator; a unit converter | never | |
| Text Reader, Search, the library | an e-book reader; Kiwix | never | |
| Chat, AI, Assist, Forge | a chat assistant with files, pictures and tools | never (the bench measures its answers) | |
| Backup, About, Charter, Deckplate, RF Bench | a backup tool; a drawing register; a Smith chart and RF calculator | never | |
| Learn to Read, Learn Math, Physics, Chemistry, Biology, Sky, Earth, Weather, Clear Thinking, Connections | a school course of the same subject, by what it teaches at each level | never | |
| Health, Food, Farming, Animals, Repair, Engineering, Community | the handbooks of the field (the coverage list of 2026-11-30) | Repair and Farming audited in 1.24.45 and 1.24.46 | the queue, "Tiles" |

## Not feasible in a page

What a product does that an offline page cannot, with the reason and the
nearest thing Lantern does instead. (Filled in as tiles are weighed.)
