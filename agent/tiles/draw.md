# Draw: the sheet

Weighed against Visio and draw.io, and for schematics against an electrical CAD's symbol and wire rules. Written 2026-12-21 from the code of `src/lantern.inner.html` (1.24.64), module by module. Nothing is taken from a product: no text, icon or picture; a feature is an idea and only the idea is weighed.

**Where the products' claims come from.** One fetch each of support.microsoft.com (Visio) and drawio.com (its documentation) was tried and refused (the permission was not answered; not retried). So every claim in the last column is **from memory, not read**. It is used only to say which product has a feature. Lantern's column is from the code; the module in brackets is where it was seen. The table says what 1.24.64 has; what 1.24.65 adds is under "Chosen".

**What Draw is made of** (characters between the markers, 1.24.64):

| Module | Characters | What it is |
|---|---|---|
| DRAW_SHAPES | 8203 | `Lantern.drawShapes {render, hit, sample, dist, bbox, transform, turn}`: the geometry of a shape |
| DRAW | 22850 | the canvas, seven tools, Undo and Redo, Save PNG, the hooks (heavy) |
| DRAW_SYMBOLS | 2534 | `Lantern.drawSymbols`: line, box, arrow, zigzag, label, for stamps |
| DRAW_ELECTRICAL | 3281 | mode Electrical |
| DRAW_LADDER | 8101 | ladder symbols, added to Electrical |
| DRAW_HYDRAULIC, DRAW_HYDRAULIC_ISO | 2047, 11122 | mode Hydraulics |
| DRAW_PNEUMATIC, DRAW_PNEUMATIC_ISO | 2014, 11372 | mode Pneumatics |
| DRAW_MECHANICAL | 2754 | mode Mechanical |
| DRAW_ART | 3587 | the Palette button: 36 colours, brushes, opacity, filled |
| GUIDE_DRAW_PRO | 4152 | guide sections |
| AI_DRAW, AI_DRAW_CHECK | 22701, 5130 | MAKE DRAWING, and its check |
| AI_SCHEMATIC, _MORE, _CHECK, _TOTAL, _PARALLEL | 35834, 10248, 12081, 8537, 5869 | MAKE SCHEMATIC, and its checks |

**How a drawing is stored.** A list of shapes in the store's `draw.scene` (the one before it in `draw.scene.prev`): `{t, c, w, f?, o?, d?}` with `pts` (path, curve, tri), `x, y, rw, rh` (rect), `cx, cy, r` (circle), `x, y, s, fs` (text) or `shapes` (group). Saved after every change, under 400,000 characters.

**The hooks.** `Lantern.drawModes` (`{id, name, grid, hint, symbols: [{label, ask?, make(x, y, colour, size)}]}`: a mode in the pulldown, its symbols placed by a tap, each one step of Undo). `Lantern.drawTools` (`{label, title, run(api)}`: a button; api `{getStyle, setStyle, add(shape), scene(), persist, render, canvas}`). `Lantern.drawDocs.open(shapes, title)`. **What was missing:** only `add` goes into Undo. A tool that moves, turns or deletes a shape had no way to do it that Undo could take back.

**An AI door for Draw today: none.** The AI makes new drawings (nine MAKE kinds) and cannot read or change the open one.

Status key: has it / partly / does not / cannot (in a page).


## Drawing and symbols

| Feature | Products | Lantern | How the AI reaches it | Where the claim comes from |
|---|---|---|---|---|
| Freehand pen | both | has it: Pen, any width 1 to 40, opacity and 36 colours [DRAW, DRAW_ART] | MAKE DRAWING has no freehand; `curve` and `line` [AI_DRAW] | from memory, not read |
| Line, box, circle, triangle, curve | both | has it: dragged; outline or filled [DRAW, DRAW_ART] | MAKE DRAWING: rect, circle, tri, line, curve | from memory, not read |
| Ellipse, rounded box, polygon, star | both | partly: MAKE DRAWING takes an oval (`oval`); by hand only a true circle, and a many-sided shape line by line [DRAW, AI_DRAW] | MAKE DRAWING: oval | from memory, not read |
| Arrows and lines with heads | both | partly: a stamped arrow of one length in the schematic modes (Flow, Force); no head on a drawn line [DRAW_SYMBOLS] | MAKE DRAWING: none; the schematics draw their own | from memory, not read |
| Words on the drawing | both | partly: Label, in a schematic mode only, one size; none in Freehand; words cannot be changed afterwards [DRAW_SYMBOLS] | MAKE DRAWING: text, with size | from memory, not read |
| Words inside a box, wrapped to fit | both | does not: a Label over a Rect, by eye | by hand only | from memory, not read |
| Flow chart boxes (start, step, decision, input, document) | both | does not: Rect and Triangle only | none (no MAKE kind for a flow chart: owed) | from memory, not read |
| Connectors that stay joined when a box is moved | both | does not: a line is a line; nothing knows what it joins | MAKE SCHEMATIC joins parts when it draws them, not after | from memory, not read |
| Organisation chart, family tree, mind map laid out by itself | both | does not: by hand | by hand only | from memory, not read |
| Swimlanes, containers | both | does not: a Rect | by hand only | from memory, not read |
| Pictures placed in the drawing | both | does not: a photo is the Photo tile's; the canvas keeps shapes only [DRAW] | by hand only | from memory, not read |
| A library of the person's own symbols | both | does not: the palettes are fixed in the modules | by hand only | from memory, not read |
| Shapes searched by name | both | does not: each mode shows its whole strip; Electrical has over 30 buttons | by hand only | from memory, not read |

## Schematics (against an electrical CAD's symbol and wire rules)

| Feature | Products | Lantern | How the AI reaches it | Where the claim comes from |
|---|---|---|---|---|
| Electrical symbols | both; an electrical CAD | has it: IEC style: resistor to source and junction, meters, and the NFPA ladder set [DRAW_ELECTRICAL, DRAW_LADDER, AI_SCHEMATIC_MORE] | MAKE SCHEMATIC, MAKE CONTROL | from memory, not read |
| Hydraulic and pneumatic symbols | both (Visio by its fluid power set) | has it: ISO 1219 style, valves with ports [DRAW_HYDRAULIC, DRAW_HYDRAULIC_ISO, DRAW_PNEUMATIC, DRAW_PNEUMATIC_ISO] | MAKE HYDRAULIC, MAKE PNEUMATIC | from memory, not read |
| Mechanical symbols | both | has it: spring, damper, mass, support, pivot, gear, pulley, shaft, force [DRAW_MECHANICAL] | MAKE DRAWING, as plain shapes | from memory, not read |
| Pumps, pipes and tank levels | both (process sets) | partly: the AI draws them; no palette by hand [AI_PUMP_STATION, AI_STATION] | MAKE PIPING, MAKE LEVELS, MAKE STATION | from memory, not read |
| Wires on a grid, straight and square | both | has it: Line snaps to the 20 px grid and runs level or upright in a mode [DRAW] | MAKE SCHEMATIC lays its own wires | from memory, not read |
| A symbol turned before it is placed | both | has it: Turn, and the R key, by quarters [DRAW] | MAKE SCHEMATIC turns what it needs | from memory, not read |
| Part tags numbered by themselves, a parts list | Visio; an electrical CAD | partly: MAKE STATION writes a parts list; by hand each tag is a Label [AI_PUMP_STATION, AI_STATION] | MAKE STATION | from memory, not read |
| A check of the circuit (open wire, short, a part on one wire) | an electrical CAD | partly: the AI's circuits are checked before they are shown; one drawn by hand is not [AI_SCHEMATIC_CHECK, AI_SCHEMATIC_PARALLEL] | MAKE SCHEMATIC, checked by Lantern | from memory, not read |
| Simulation of the circuit | an electrical CAD (not Visio, not draw.io) | does not: for a drawing by hand; Code Lab runs a ladder program | by hand only | from memory, not read |
| Floor plan: walls, doors, windows, furniture | both | does not: lines and boxes, with no sizes | by hand only | from memory, not read |

## Changing what is drawn

| Feature | Products | Lantern | How the AI reaches it | Where the claim comes from |
|---|---|---|---|---|
| Pick a shape, move it | both | does not: a shape can only be erased and drawn again | by hand only | from memory, not read |
| Pick several with a frame | both | does not | by hand only | from memory, not read |
| Copy a shape | both | does not | by hand only | from memory, not read |
| Turn, resize a drawn shape | both | does not: Turn works before a symbol is placed only [DRAW] | by hand only | from memory, not read |
| To front, to back | both | does not: the order drawn is the order shown | by hand only | from memory, not read |
| Colour or thickness changed afterwards | both | does not: chosen before drawing only [DRAW] | by hand only | from memory, not read |
| Line up, space evenly | both | partly: the grid does it while drawing in a mode [DRAW] | by hand only | from memory, not read |
| Group, ungroup | both | partly: a symbol is one group; a person cannot make or undo one [DRAW_SHAPES] | by hand only | from memory, not read |
| Delete one shape | both | has it: Eraser, right-click [DRAW] | by hand only | from memory, not read |
| Undo and redo | both | has it: 300 steps, Clear and erasing too; lost when Draw is left [DRAW] | by hand only | from memory, not read |
| Layers, lock | both | does not | by hand only | from memory, not read |
| Find words in a drawing | both | does not | by hand only | from memory, not read |

## The page and measuring

| Feature | Products | Lantern | How the AI reaches it | Where the claim comes from |
|---|---|---|---|---|
| Grid and snap | both | has it: 20 px, in every mode but Freehand; boxes snap where they start, not where they end [DRAW] | by hand only | from memory, not read |
| Zoom and pan, a drawing larger than the screen | both | does not: the canvas is the width of the window, at most 920 px [DRAW] | by hand only | from memory, not read |
| Paper size, several pages | both | does not: one canvas | by hand only | from memory, not read |
| A scale (1 square is 1 foot), lengths shown | both | does not | by hand only | from memory, not read |
| Dimension lines | both | does not | by hand only | from memory, not read |

## Files, printing, sharing

| Feature | Products | Lantern | How the AI reaches it | Where the claim comes from |
|---|---|---|---|---|
| Several drawings, by name | both | does not: one drawing, and the one before it (Restore previous drawing) [DRAW] | each MAKE kind opens as the drawing | from memory, not read |
| Saved as you draw | both | has it: after every change, to 400,000 characters, and it says when it is too big [DRAW] | not needed | from memory, not read |
| Print | both | does not: Save PNG, then print the picture; the grid is in it [DRAW] | by hand only | from memory, not read |
| Save as a picture | both | has it: Save PNG, at the size of the canvas [DRAW] | Chat's Save PNG under a drawing it made | from memory, not read |
| Save as SVG (sharp at any size) | both | does not | by hand only | from memory, not read |
| Save as PDF | both | does not: the browser's own Save as PDF would need a Print first | by hand only | from memory, not read |
| Open or save .vsdx, .drawio | both | does not: heavy readers, and no sample file to check against | by hand only | from memory, not read |
| A drawing put in a document or a slide | both, by copy or file | partly: Save PNG, then + Picture in Writer or Slides [DRAW, WRITER_PICTURE, SLIDES] | by hand only | from memory, not read |
| Templates to start from | both | does not | by hand only | from memory, not read |
| Links on shapes | both | does not | by hand only | from memory, not read |
| Backup and another device | both, by their servers | has it: the Backup tile holds the drawing [BACKUP] | not needed | from memory, not read |
| Several people on one drawing | both | cannot: no server between two pages; nearest: Backup, or a Save PNG sent | not reachable | from memory, not read |
| Shapes tied to live company data | Visio | cannot: no server; nearest: a chart in Sheets | not reachable | from memory, not read |

## Help from the AI, and where it runs

| Feature | Products | Lantern | How the AI reaches it | Where the claim comes from |
|---|---|---|---|---|
| A drawing made from a sentence | both, with an internet AI | has it: pictures, circuits, fluid power, controls, stations, formula wheels, each checked, opened in Draw to edit [AI_DRAW, AI_SCHEMATIC and family] | MAKE DRAWING, SCHEMATIC, HYDRAULIC, PNEUMATIC, CONTROL, PIPING, LEVELS, STATION, WHEEL | from memory, not read |
| The AI reads or changes the open drawing | in part, with an internet AI | does not: no door for Draw (`agent/DOORS.md`: look, change) | not reachable today | from memory, not read |
| Works offline, on a phone, on an old laptop | draw.io has a desktop program; Visio on Windows | has it: one page, mouse and touch [DRAW] | not needed | from memory, not read |
| A guide to the tile | both | has it: ? in the bar: 11 sections, some written before 1.24.65 [HELP's guide, GUIDE_DRAW_PRO] | the AI's search reads it | from memory, not read |

**Count (1.24.64):** 57 features: 16 has it, 9 partly, 30 does not, 2 cannot in a page.

## Chosen for 1.24.65, and what was left and why

The sub-lead's choice of 2026-12-21 (`agent/orders/2026-12-21-draw/PLAN.md`). Each is **by hand only and owes the Draw
door** (`agent/DOORS.md`: look at the parts of a drawing; add, move, relabel one).

- **Select** (order d1; DRAW_MOVES, DRAW_SELECT, and three small additions to DRAW): pick one shape or several by a
  frame; move, copy, turn, bigger, smaller, to front, to back, delete. Every one is a step of Draw's own Undo. This is
  what a person coming from Visio or draw.io misses first. DRAW is edited because no hook could record such a step; a
  second Undo kept beside Draw's would have been the "clever path" that failed other tools.
- **Diagram mode** (order d2; DRAW_DIAGRAM): Start / End, Step, Decision, Input / Output and Document boxes that ask
  for their words and wrap them inside, and an arrow.
- **My drawings** (order d3; DRAW_KEEP): drawings kept by name, with a small picture; open, rename, delete.
- **Print, and Save SVG** (order d4; DRAW_SVG): the drawing on one page without the grid, and a file sharp at any size.

Left, in the order a person would miss them, one line each:

1. A scale and lengths written on lines and boxes (a room, a field, a shed roof): fits one module on `drawTools`
   (`add` is enough, one Undo), and is **next in line**: it was fifth of four.
2. Words, colour or thickness of a drawn shape changed: fits DRAW_SELECT's bar once that has been through a review.
3. Floor plan mode (doors, windows, stairs): fits a mode; it wants the scale first, or its sizes mean nothing.
4. An arrow drawn from one point to another in Freehand, and words there: `TOOLS` is private to DRAW; needs DRAW edited.
5. Connectors that follow a moved box: a new field on a line, and DRAW, DRAW_SHAPES and DRAW_SELECT all reading it.
6. Zoom, pan and a paper larger than the screen: DRAW's `pos`, `render` and `fit` edited; a night of its own.
7. A flow chart made from a list of steps, by a person or as a MAKE kind: a rule that reads words, so it needs a
   reviewer; it can use DRAW_DIAGRAM's boxes.
8. The Draw door: the lead's list has it after Slides' (`agent/DOORS.md`).
9. Line up and space evenly, group and ungroup, layers: after Select has been used by someone.
10. The guide's sections for the new tools: a guide section moves the AI's search, so none is added tonight; owed. The
    guide's "Print" advice (Save PNG, then print) still works.
11. .vsdx and .drawio files: heavy readers with no sample file to check against.
