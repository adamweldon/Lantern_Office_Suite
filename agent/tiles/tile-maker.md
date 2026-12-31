# Tile Maker: the sheet

**Never weighed.** Written 2026-12-28 from the code of 1.24.70 and its reviews; the keyboard and the voice brought up to 1.24.71. No commercial program is its direct rival. The nearest are a browser's own "save as page", and small app makers, some of them with an AI. Whatever is said of them here is **from memory, not read**.

**What it is made of:** fourteen modules. MADE_TILE_READ (reads a tile, says what is surely wrong), _PAGE, _GUARD and _FRAME (the closed frame), _KEYS (leaving it by the keyboard), _KEEP (kept tiles, the file), _APP (the screen), GUIDE_MADE_TILE (the help); AI_MADE_TILE, _CHAT, _ASK, _NAMED, _LOOK and _MENDS (the AI's side). `Lantern.madeTile` is the one place. FORGE_LOOK and FORGE_STAGE_ASK, beside them, are Forge's.

**What is stored.** `madetiles.docs` (kept tiles) and `madetiles.trying` (the tile that was running, to name it after a freeze).

**The warning.** When the computer is online, a made tile can send out what is typed into it, hidden in the name of a website it looks up. It is told, not closed.

Status key: has it / partly / does not.

| Feature | Lantern | How the AI reaches it | Owed |
|---|---|---|---|
| A tile made from words | has it: Make it, and in Chat | MAKE TILE in Chat | no real model has tried; Assist does not offer it |
| A tile written or pasted by hand | has it: a web page or a MAKE TILE block | | |
| What is surely wrong, said before it runs | has it, with the line | sent back to it once | |
| Tried in a closed frame | has it: no request to the network, none of Lantern's documents, no storage; an endless loop or a flood of messages is ended and said. A right tile that rewrites its page and closes it is taken away | `TRY TILE: <name>`, only when the person asks for a test | the tile that rewrites its page, first; Firefox, Safari, a phone not tried |
| Stopped when the person goes back to Lantern | has it: any click, or typing in a box, outside the tile; from 1.24.71 by the keyboard too: the caret's return from the tile to Lantern ends it, and so does Esc twice within a second. Not surely: a tile that rewrites its page late drops the Esc listener, and a hostile one can keep Esc unheard by throwing the caret to the top window or into an object or embed | | those three; the scrollbar; a touch-scroll |
| A voice in a tile | does not, on purpose, from 1.24.71: no voice and no listening, for some browsers speak through a server | it is told to write the words into the page, where the missing voice is surely the fault | the help page and the AI's prompt do not say so yet |
| Kept by name, one version back | has it; more than one version back it does not | `LOOK: made tiles`, `LOOK: made tile <name>` | two of one title are not told apart |
| Changed | has it: Change it, or by asking in Chat | a whole new MAKE TILE block | a long tile cannot be changed in one reply |
| Saved to give away | has it: a .txt file; the other person opens it in their own Tile Maker. As a page that runs by itself, as a browser saves one (from memory, not read), it does not | | |
| Its own data kept between runs | does not: what is typed is gone when it stops | | |
| A file saved out of a tile | does not: refused, and said | | |
| The library and reference documents read in a tile | does not | | designed (`agent/orders/2026-12-27-sandbox/SPEC.md`, section 10) |
| Put on Home for everyone | does not, on purpose: only the people who publish Lantern do | | |

Known faults are in `agent/QUEUE.md`, "Done in 1.24.71", (1), and "Done in 1.24.70", (1).
