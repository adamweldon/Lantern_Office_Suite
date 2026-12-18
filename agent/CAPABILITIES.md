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

- 2026-12-17, 1.24.61, the starter (sharing one computer's AI), for whoever runs the sharing computer: a front door with a real queue, `--share`. Each phone or tablet's questions are answered in turn, one device cannot hold the others up, a device with a question already waiting is told to wait, answers can be capped in length, new questions can be paused, and only a device with the join code reaches the AI. Built and tried by three reviewers with stand-ins; nothing starts it yet: it waits for Adam's try on his Mac. The AI: by hand only (nothing here is the AI's to do).
- 2026-12-17, 1.24.61, Chat and Assist (the AI's recipe cards): a question that asks what one or two appliances cost to run (watts, hours a day, a price per kWh, a number of days) is given the electricity-bill card with its own numbers, so a small model has the line to copy. Only when every word of the question is read and nothing is left over; otherwise as before. The AI reaches it by itself (the card comes with the question). No model has run on it yet.
- 2026-12-16, 1.24.60, the AI app (sharing one computer’s AI), on the sharing computer and on every phone or tablet that joins: a join code. Each start with `share` makes a new code of 8 letters and digits; only a device that has it can use the AI. On the sharing computer the AI app’s section "Share this computer’s AI" shows the address, the code, and a QR code that carries both: a phone that scans it is in. A device without the code is asked for it in a bar at the top, and told plainly when a code is wrong. The code is never put in a request’s address, a Backup or the browser’s offline cache. It keeps out passers-by on the Wi-Fi, not somebody listening on it (the card says so). The AI: by hand only (nothing here is the AI’s to do). Not yet tried on a real server, a phone, the Mac or Windows.
- 2026-12-15, 1.24.59, the offline library (Chat, Assist and the library’s search), on any device: the encyclopedia works with no Kiwix server. In the AI app, "Offline library on this device", a person chooses the .zim files (every browser: a tablet, a phone, a Mac, a PC) or adds the library folder once (desktop Chrome and Edge remember it), and Lantern reads the files itself, finding articles by their titles. The AI: its LOOKUP line and the passages it is handed, as with Kiwix; titles only, so a question that does not name its article is answered far less often (5 of a reviewer’s 50 against 35 with full text). Not yet tried on a real Wikipedia file or on a tablet.
- 2026-12-15, 1.24.59, the offline library, for a person: a source under an answer, or a search result, opens the article whole inside Lantern: its sections to jump to, its links to other articles followed in the same view, Back and Close; the article is shown inert (nothing in a library file can run or reach the network; pictures are not shown yet, their captions are). By hand only: the AI’s own line for this (ARTICLE:) was built, failed three reviews and was taken out.
- 2026-12-15, 1.24.59, Lantern itself (for other tiles to use): Lantern opens zstd and xz compressed data (`Lantern.zstd.decode`, `Lantern.xz.decode`; xz ported from XZ Embedded, 0BSD) and reads ZIM files of both formats in ranges, split files too (`Lantern.zim.open`, `Lantern.zimTitles`). The AI: not directly.
- 2026-12-14, 1.24.58, AI (one strong computer for many; the kit's start scripts): started with the word share, the computer answers two questions at once (four for the 35B with 36 GB or more of memory), each with room for 8,192 tokens, lets more wait their turn, stays awake while it serves (a Mac by caffeinate, Linux by systemd-inhibit; on Windows it says the person must see to it), prints a Mac's .local name beside its addresses, and hands Lantern's page the address phones should open. Without the word share nothing changed. By hand only. Tested with stand-ins: no real Mac, Windows PC or phone has run it.
- 2026-12-14, 1.24.58, AI tile, a new section "Share this computer’s AI": on the sharing computer it shows the address other devices open, in large type and as a QR code a phone can scan, with a plain warning that anyone on the Wi-Fi can use it and that questions cross the network unencrypted; it shows the address only after confirming that this computer is sharing and that the address answers as this Lantern. On a device that opened another computer's Lantern it says so; elsewhere it says how to start sharing. By hand only. How it looks is Adam's to judge.
- 2026-12-14, 1.24.58, every tile that asks the AI, on a shared Lantern: a person whose question waits sees a line at the top, from the sharing computer's own counts: "The shared computer is answering 2 questions now, and 3 more are waiting their turn. Yours may be one of those waiting.", and is told plainly when the shared computer does not answer or the phone's screen went off while it waited. Nothing is asked or shown on a Lantern nobody shares. By hand only (the AI is not told). No real server or phone has run it.
- 2026-12-14, 1.24.58, Lantern itself (for other tiles to use): Lantern draws QR codes with its own encoder (up to 213 characters), checked square for square against a reference encoder and read back by two decoders. The AI: not yet (`Lantern.qr.matrix`; a MAKE kind for a code is owed).
- 2026-12-13, 1.24.57, the offline library (Chat and Assist): a question answered from the encyclopedia waits less on the Kiwix server when the stick is cold: Lantern sends the next few requests ahead, up to four at once, and never asks the same address twice in a lookup; a slow stick is asked one at a time as before. The passages found are the same. With a stand-in server 40 lookups took 19 s in place of 58; not yet timed on a real stick. The AI: nothing to write, its LOOKUP is answered sooner.
- 2026-12-13, 1.24.57, Music by the AI: a question that asks for a tune of 8, 12 or 16 bars is shown an example that long, with "write N bars in the chords line and N in the melody line" above it, in place of a 4-bar example that the 4B copied bar for bar under 8 bars of chords. The AI: the MAKE MUSIC guide it is shown. No model has answered it yet.
- 2026-12-13, 1.24.57, AI (the built-in engine and the server alike): every question's instructions now share one fixed start, up to the end of the function list, so the engine reads that part once and keeps it (before, about one question in six made it read the whole list again). By the model lab's measure about 4 percent of a run's time. The AI: the same lines, one example moved lower.
- 2026-12-12, 1.24.56, Chat and Assist: when the AI uses a number that is not in the question, Lantern now asks it "How do we know it is right? Work it out with Lantern's functions if you can" in place of telling it to ask the person; in the model lab's test the old words turned 46 of 48 right answers into a question back to the person, and these words 32 of 48, with every made-up number still caught. The AI: the message it is sent (`Lantern.aiQuestionSay`). Not yet run on a model as built.
- 2026-12-12, 1.24.56, Video with the AI: when the AI names the wrong clip for a blend between two clips, Lantern's message now says what the line names and which clips can be named, and no longer ends by offering "fade in", which the 9B and the 4B then wrote. The AI: the message it is sent for `dissolve`. Not yet run on a model as built.
- 2026-12-11, 1.24.55, AI (the built-in engine): a question asked after one that took the AI two or three tries no longer makes the engine read its whole instructions again: it keeps the place where every question's instructions part. Replayed on Adam's two runs of the 9B: about three quarters fewer shared tokens read again (a projection of about four minutes saved in a 27-minute set; not yet timed on a card). No answer changes. By itself, for every model.
- 2026-12-11, 1.24.55, Video, Sheets and PDF with the AI: the block the AI is asked to write now begins with the name of what is open ("MAKE PDF EDIT: Pump manual.pdf"), so a small model no longer writes its first change on that line, where it was lost without a word (two rows of the 9B, the 2B and the 0.8B). The AI: the line is in what Lantern shows it.
- 2026-12-11, 1.24.55, Sheets with the AI: the sort line is shown with both ways in plain words ("smallest first or largest first") and a new row as "what each cell holds", in place of the lone word "down" and "its cells", which the 9B copied wrongly. The AI: the lines Lantern shows it.
- 2026-12-11, 1.24.55, Chat and Assist: a number written as 2e30, 6.0E24, 1.5e-3 or 6 x 10^24 in a question is read as one number: Lantern shows it so to the AI and no longer sends a right answer back for using it. The AI: "The question gives these numbers: ...; 2e30 kg."
- 2026-12-10, 1.24.54, Chat and Assist: "How many minutes does it take to cycle 10 miles at 20 km/h?" and plain questions like it (one distance in km, miles or metres, one speed in km/h, mph or m/s, how long it takes) come with a recipe card whose line gives the time in the unit asked, with only the two numbers to put in. The AI: the card with the question (`travel-time-...`, twelve shapes of line; for that question `=CONVERT({distance},"mile","km")/{speed}*60`).
- 2026-12-10, 1.24.54, Chat and Assist: "How fast does a satellite travel in a circular orbit 400 km above the Earth?" comes with a card for exactly that (Earth's radius already in its line) and no longer with a card for a transfer between two orbits. The AI: the card `orbit-speed`, `=ORBITV(CONVERT({alt_km}+6371,"km","m"))`.
- 2026-12-10, 1.24.54, for whoever builds Lantern and for the model lab: a bench run says, for every call to the model, how many tokens the prompt was, how many of them the engine reused, the milliseconds reading it and the milliseconds writing the reply, and keeps each distinct prompt once as it was sent; a fact row's reply is kept whole. Any module can read the last call's figures (`Lantern.ai.lastTimings`).
- 2026-12-10, 1.24.53, Chat and Assist: a plain question about a chemical element ("What is the chemical symbol for iron?", "What is the atomic number of gold?", "Which element has the symbol Na?") is answered from Lantern's own periodic table, with the library or without one. The AI: the table's sentence is handed to it as the first passage to quote.
- 2026-12-10, 1.24.53, Chat and Assist: "How many amps does a 2000 W kettle draw on a 230 V supply?" and plain questions like it come with a recipe card, watts divided by volts. The AI: the card `={watts}/{volts}` with the question.
- 2026-12-10, 1.24.53, Draw (schematics by the AI): when the AI's parallel circuit does not close, Lantern tells it the wire lines that put each part across the battery, for that circuit. The AI: in the sentence sent back once.
- 2026-12-10, 1.24.53, Draw (formula wheels by the AI): an Ohm's law wheel whose parts are named Power, Voltage, Current and Resistance is checked formula by formula like one named P, V, I and R, and a wrong formula is said first.
- 2026-12-10, 1.24.53, Calc lines in Chat: CONVERT of a unit into itself, and a planet's radius converted "from km" when Lantern already gives metres, are read as meant and Lantern says so. (Earth's escape velocity came out 354 m/s that way; it is 11,186.)
- 2026-12-09, 1.24.52, AI: unloading the built-in engine (and so setting the AI aside for Video) now destroys everything it put on the graphics card, the device included, and the engine says how much it still holds. Not yet seen on a real card: Task Manager has to show it. By hand, and by Lantern when a tile needs the card.
- 2026-12-09, 1.24.52, AI and Video: while the AI is set aside, one short line in the top bar says so, with "Bring the AI back" and an x that closes it; nothing lies over the tile any more, and it says the model is off the card only when the engine reports that. By hand only.
- 2026-12-09, 1.24.52, AI: the starter tells the page which model fits the card, and the page loads it at open when the browser still allows the models folder to be read; otherwise one tap on a card shown at once ("Load the AI: ... (the starter chose it)"), not a walk into the AI tile. By hand only.
- 2026-12-09, 1.24.52, AI: a reply being written when the AI is unloaded now stops with a plain sentence, never a garbled answer, and a model is never read onto the card twice.
- 2026-12-09, 1.24.52, for whoever builds Lantern: a bench run says where each encyclopedia question's time went (the library's lookups, searches and articles against each wait for the model), the first step toward Lantern reading the library's files itself.
- 2026-12-09, 1.24.51, AI: Start Lantern on Windows finds Chrome or Edge wherever it is registered or installed (it found neither on any computer before), starts it by the file found, and says what it found and where; with neither it lists the places it looked in. Read line by line by a reviewer; never yet run on Windows. By hand only.
- 2026-12-09, 1.24.51, Video: every file imported shows in the Project panel after a video has played (before, nothing imported after about ten seconds of playing could be seen), and the timeline keeps its thumbnails. By hand only.
- 2026-12-09, 1.24.51, Video: the Program Monitor's "dropped" count is the frames passed over in this play, each once (it read 103,183 after 2,600 frames). By hand only.
- 2026-12-09, 1.24.51, Video: a long video is no longer frozen by Lantern holding the decoder's pictures, a decoder still taking pictures in is left to work, and the status line says only what Lantern knows ("the browser's video decoder gave no picture..."), never the graphics card. Tested with stand-in decoders only. The AI: no line of its own yet.
- 2026-12-08, 1.24.50, Video: a video whose decoder gives no picture for 4 seconds (as when the AI's model fills the graphics card) is no longer an empty, silent viewer: Lantern closes that decoder, tries the processor's, then the browser's own video player, and says which in the status line, naming the file. A slow stick, a slow but working decoder and a laptop waking from sleep are left alone. Tested with stand-in decoders only, not on a real card. The AI: no line of its own yet (`Lantern.video.dec.said` holds the sentence for a door to read).
- 2026-12-08, 1.24.50, for whoever builds Lantern: the split has begun. The five modules the AI work lives in gave 41 small ones (AI_CODE and the Sheets door are wholly under 2,500 tokens), so more orders can work beside each other and each reads less; nothing a person or a model sees changed (Chat replayed over 1,021 kept conversations, identical).
- 2026-12-08, 1.24.49, Video and AI: when Video is opened while the AI's model holds the graphics card, a small card says so and offers one tap: "Set the AI aside while I use this". The AI comes back when Video is left, or on "Bring the AI back". Shown only when the arrangement is wrong for the tile. The AI: no line of its own yet (owed); `Lantern.resources` for modules.
- 2026-12-08, 1.24.49, AI: a section "This computer and the AI" in the AI tile: what the AI holds, what the browser tells of the computer, and each tile that needs the graphics card with whether it has it now. By hand only.
- 2026-12-08, 1.24.49, AI: choose which graphics chip the built-in engine asks for, the fast card or the power-saving chip, with what the browser offers for each shown (a laptop with two chips can leave the fast one to Video). By hand only.
- 2026-12-08, 1.24.48, AI: one Start Lantern file. Double-clicked, it looks at the computer and starts the best it can run: the built-in engine when an NVIDIA card can hold a model and Chrome or Edge is there (Windows), else the kit's server with the larger model; and the offline library either way. By hand only (a page cannot start a program).
- 2026-12-08, 1.24.48, AI: a section "Switch engines" in the AI tile: it says what runs now and what opened Lantern, and two buttons switch between the built-in engine and the kit's server. When a program has to be started or stopped it offers Start Lantern (Windows).bat to download, with numbered steps (on a Mac or Linux, the steps in words). By hand only.
- 2026-12-08, 1.24.48, AI: never two models loaded at once. While the kit's server serves the page, or after the built-in engine was set aside in a tab, the built-in engine is refused with one plain sentence that says what to do; the starter stops the kit's own server (by its path, never another program of the same name) before the built-in engine opens. The AI: nothing to call; every AI feature is routed to the one engine that runs (`Lantern.engineOne`).
- 2026-12-08, 1.24.48, AI: the starter can be told which engine: `start-lantern auto`, `builtin` or `server` (Windows, Mac, Linux), beside the words it had (9b, share and the rest). By hand only.
- 2026-12-08, 1.24.48, AI: a page with no model that fits the graphics chip, or a browser with no WebGPU, says so and offers the kit's server without being asked. By hand only.
- 2026-12-07, 1.24.47, AI: Lantern answers with no server and no program to install: point the AI tile at a folder of Qwen3.5 model files (GGUF), or pick the files, and the page runs the model on the computer's GPU, also when the page is opened as a file (Chrome or Edge). The AI: every AI feature can use it, as the engine "Built-in (GPU)" (`Lantern.ai` "webgpu", `Lantern.llm`).
- 2026-12-07, 1.24.47, AI: a section "Built-in engine (this page, GPU)" in the AI tile: add a models folder, check the computer and load the best model that fits, choose another, set how much it remembers (the context), load now, unload to free the GPU; and a fourth choice of engine, "Built-in (GPU)". By hand only.
- 2026-12-07, 1.24.47, AI and Chat: a model loaded with its image reader (mmproj file) reads pictures in the page, with no server. The AI: the same route as any picture given to Chat.
- 2026-12-07, 1.24.47, the library: a page opened as a file offers a small Windows starter ("Start Lantern.bat") that starts the offline library and opens Lantern, and looks for the library only when asked or once it has answered. By hand only.
- 2026-12-07, 1.24.47, for whoever builds Lantern: `npm test` now runs the page in a browser with a tiny model on a software GPU and holds 111 facts of the engine, the AI tile and the starter (`tests/foreman_probe.js`).

(Starts with 1.24.47. Everything before it is in `CHANGELOG.md`; bringing
that history here, one line a capability from 1.24.0 on, is a job for a
worker: the queue, item 5. A first draft, 52 lines, is in
`agent/drafts/capabilities_history_draft.md`: its writer skimmed the older
entries, so no line of it is here until a checker has held each against
its changelog entry.)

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
