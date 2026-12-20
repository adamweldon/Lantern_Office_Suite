# Convoy Launch — shared design

Every worker on this job reads this first. It fixes what the modules agree on.
The stub you were given fixes your module's names, parameters and object keys.

## What the player gets

1. A new level, **Convoy Launch** (id `convoy`): a highway where big rigs cruise ahead with their loading ramps down.
2. Drive up a ramp: the car is loaded and a starfighter launches off the trailer (about 2 s, still in the road world).
3. Space: fly through ring gates to a goal while rival ships fight you.
   - mode `police`: pursuers come from behind and shoot.
   - mode `racers`: escaping racers run the gates ahead of you; you can shoot them down.
4. Goal reached or ship destroyed: a few seconds later the run restarts on the road.

## Conventions (other modules are built on these)

- Metres, seconds, radians. **y is up.**
- Ground headings: forward = (sin psi, cos psi) in (x, z), exactly as `CarSim` and `trackPoint` use psi.
- Ships: forward = (sin yaw · cos pitch, sin pitch, cos yaw · cos pitch). pitch > 0 is nose up. roll > 0 is right wing down.
  Do not re-derive these signs. Use `ship.forward()`, `shipSteerTo()` and `poseShip()`.
- **Ship controls** (all a `ShipSim` ever takes): `{ pitch: -1..1 (+ nose up), yaw: -1..1 (+ turn right, as the pilot sees it), throttle: 0..1, boost: bool, fire: bool }`.
- **Driving input → ship controls** (`spaceInput`): pitch = brake − throttle (S or Down pulls up, W or Up pushes down), yaw = steer, boost = nitro (Shift), fire = handbrake (Space), throttle = 1.
- **Sim modules** (RIGS, SHIPSIM, SPACE_COURSE, SPACE_COMBAT, SPACE_RIVALS, SPACE, RULE_SPACE) are pure logic stepped at 120 Hz: no THREE, no DOM, no wall clock, no `Math.random` (use `mulberry32(seed)` from MATH). The same inputs must give the same run every time.
- **Presentation modules** (RIGMESH, SHIPMESH, SPACE_SCENE, SPACE_FX, SPACE_VIEW, SPACE_HUD, SPACE_AUDIO) read sim state and never change it.
- **`THREE` is null while the file loads** (MAIN imports it asynchronously). Never touch `THREE`, `W.scene`, `W.camera` or `W.renderer` at the top level of a module; only inside functions that run after boot. Build GPU objects lazily on first use.
- Top-level names share one scope across the whole file. Prefix every helper with your module's name.
- Each module stays under 2,500 tokens (characters ÷ 4). Write compactly, in the style of the modules around you.

## State

- `RIGS.list[i] = { s, d, x, y, z, psi, speed }`. The **reference point** of a rig is the centre of its trailer's REAR edge at road level: `trackPoint(s, d)`. The trailer (`length`) and then the cab (`cab`) extend FORWARD from it. The ramp extends `rampLen` BEHIND it, rising from the road at its tail to `deckH` at the reference point. Sizes are in `RIGS.cfg` (RIG_DEFAULTS with the level's `rules.rigs` over it).
- `ShipSim` fields: `kind` ('player' | 'police' | 'racer'), `x y z`, `yaw pitch roll`, `speed`, `vx vy vz`, `boost` (charge 0..1), `boosting`, `shield` (1..0), `alive`, `cool` (seconds until it can fire), `radius`, `topSpeed` (cruise override when > 0). Rivals also carry `gate` (index of their next gate) and `ai` (the AI's own notes).
- Course: `{ gates: [{ x, y, z, nx, ny, nz, r, passed }], start: { x, y, z, yaw } }`. Gates are in flying order; (nx, ny, nz) is the unit direction of travel through the gate; the last gate is the goal.
- `BOLTS.list[i] = { x, y, z, vx, vy, vz, life, owner, kind }` (kind = the owner's kind).
- `SPACE`: see its stub. `SPACE.gate` is the index of the player's next gate. `SPACE.from = { x, y, z, psi, speed }` is where the launch started in the road world (the trailer deck).

## Phases (`SPACE.phase`)

`idle` → `launch` (cfg.launchTime seconds; **ship coordinates are road-world coordinates**, starting at `SPACE.from`) → `fly` (**ship coordinates are space coordinates**, starting at `course.start`) → `won` or `lost` (cfg.endTime seconds) → `done` (MAIN then calls `restart()`, which resets every rule and so calls `spaceReset`).

`SPACE.active` is true from `spaceEnter` until `spaceReset`.

## Events (`emit` / `onEvent` from RULES)

| Event | Data | Sent by, when |
|---|---|---|
| `boarded` | `{ rig, x, y, z, psi, speed }` | RIGS: the car is on a ramp and closing. (x, y, z) = centre of the trailer deck; psi, speed = the rig's |
| `spaceStart` | `{ mode }` | SPACE: flight begins (phase launch) |
| `spaceFly` | `{}` | SPACE: launch over, now in space |
| `gate` | `{ ship, index, total, goal }` | SPACE: a ship flew through its next gate (`ship === SPACE.ship` for the player) |
| `gateMiss` | `{ ship, index }` | SPACE: a ship passed its next gate outside the ring |
| `boltFired` | `{ ship }` | SPACE: a ship fired |
| `shipHit` | `{ ship, by, x, y, z, destroyed }` | SPACE: a bolt hit `ship`; `by` fired it |
| `spaceEnd` | `{ won, time, gates, total, kills, place }` | SPACE: the flight is decided (phase won or lost) |
| `spaceExit` | `{}` | SPACE: back to the road (any run reset while active) |

## Who calls what, every frame (MAIN)

- On the road: `gameStep` × N, then `rigMeshFrame(dt)`, then `renderFrame(dt, t, inp)`.
- In flight (`SPACE.active`): `spaceStep(inp, h)` × N, then `spaceFrame(dt, t, inp)`, which draws the whole frame itself, then `spaceHudFrame(now)`.
- Always: `spaceAudioFrame(dt)`. Once at boot: `buildSpaceHud()`.

`postRender(scene, cam)` from POST draws any scene through the game's post-processing. Space has its own `THREE.Scene` (`SPACESCENE.scene`) and shares `W.camera` (far plane 9000 m).
