# Job 2 on Convoy Launch — fixes and the 3D-mouse / mouse control layer

Every worker on this job reads this, and SPACE_SPEC.md beside it (the flight's
conventions, state, phases and events from job 1 still hold).

## What changes for the player

1. **A 3D mouse (3Dconnexion SpaceMouse) and an ordinary mouse fly and drive the game together**, one in each hand, with a setup screen that shows every input live, learns the device by having the player make each movement, and rebinds anything. The player's own example is the reference: *rocking the cap back noses the ship up, rocking it forward noses it down.* Keyboard, gamepad and touch keep working exactly as before and add to whatever the mice give.
2. **The dogfight can be seen.** Police make attack passes and spend time in front of you; a radar and rear-threat cues show who is behind; a look-back view shows them; police hulls read against black; the crosshair sits where the guns point.
3. **The launch clears the rig.** The ship lifts straight up off the deck, then lights its engines and climbs away over the cab.
4. **Traffic stays out of the rigs** for a whole run, and the road car's keys do nothing while flying.

## New modules and their order in the file

`SIXDOF` (the 3D mouse) → `INPUT` (existing) → `MOUSEIN` (the ordinary mouse) → `CONTROLS` (bindings) … `SPACE_RADAR` (after SPACE_HUD) … `CONTROLS_TABLE`, `CONTROLS_CAL`, `CONTROLS_UI` (after BUSTCARD, just before MAIN). Styles: `STYLES_CONTROLS`, `STYLES_RADAR`.

The stubs of SIXDOF and CONTROLS already work in a minimal way (a simulated device goes through to `controlsSources()`), so the screens can be built and looked at before their owners finish. Their owners keep that behaviour and every name in them.

## The 3D mouse: `SIXDOF`

`SIXDOF.raw` — the device's own six axes, -1..1, in the device's order.
`SIXDOF.axes` — the same movement named for what the hand does. Each is -1..1, linear, unshaped:

| Key | +1 means |
|---|---|
| `right` | the cap is slid to the right |
| `forward` | the cap is pushed away from you |
| `up` | the cap is lifted |
| `tiltBack` | the top of the cap is rocked toward you (pulling back on a stick) |
| `tiltRight` | the top of the cap is rocked to the right |
| `twistRight` | the cap is twisted clockwise, seen from above |

`SIXDOF.map[gesture] = [raw index, sign]` turns raw into gestures. The default is a best reading of public notes on the device and has not been tried on hardware; the setup screen's calibration rewrites it with `sixdofSetMap(gesture, index, sign)`.

`SIXDOF.buttons` — booleans, button 1 first.

`SIXDOF.sim` — a stand-in device for tests and for building screens. `{ axes: { tiltBack: 1 }, buttons: [true] }` gives gestures directly; `{ raw: [0, 0, 0, 1, 0, 0] }` goes through the map like a real device. While it is set, `sixdofPoll()` reports `connected: true, via: 'sim'`. Set it back to `null` when done.

## The ordinary mouse: `MOUSEIN`

`buttons[0..4]` = left, middle, right, back, forward (the DOM's numbering): held now **and the press began on the game view** (the 3D view and the read-outs over it; never a button, a card, a menu or the tuning panel). `any[0..4]` = held now wherever the press began (for the setup screen). `mouseTake()` returns and clears `{ dx, dy, wheel }` gathered since the last call; movement is only gathered while the pointer is locked to the game (mouse aim, off by default).

## Source ids

Every bindable input has an id and a value: axes -1..1, buttons 0 or 1.

`puck.right` `puck.forward` `puck.up` `puck.tiltBack` `puck.tiltRight` `puck.twistRight` · `puck.b1` … `puck.b8` · `mouse.left` `mouse.middle` `mouse.right` `mouse.back` `mouse.fwd` · `mouse.wheelUp` `mouse.wheelDown` (1 for the one call in which a notch arrived) · `mouse.x` `mouse.y` (mouse aim only: a virtual stick fed by pointer movement that springs back; x + is right, y + is the mouse pulled toward you).

`controlsSources(dt)` polls both devices and returns `{ id: value }` for all of them, every id present even with nothing plugged in. The 3D mouse's axes are shaped here, not in SIXDOF: dead zone `cfg.dead`, response curve `cfg.curve`, gain `cfg.sens`, and `cfg.isolate`, which holds down the weaker of the two groups (slide/lift against rock/twist), because a hand that rocks the cap also slides it a little.

## Bindings: `CTRL.cfg`

The shape of `CONTROL_DEFAULTS` in the CONTROLS stub: `cfg.flight[control]` and `cfg.drive[control]` are arrays of `{ src, scale }`. A control's value is the sum of `source value × scale` over its array, clamped to its range. `scale: -1` reverses a source. `CONTROL_KINDS[control]` says how it is used: `axis` (-1..1), `level` (0..1), `hold` (on above 0.5), `tap` (its name is pushed to `INPUT.actions` once, on the rising edge). `CONTROL_NAMES` has the words to show for every control and source. Saved in `localStorage` under `phl.controls`; a missing or broken save means the defaults.

Flight controls: `pitch` (+ nose up), `yaw` (+ right), `boost`, `slow` (0..1, eases the throttle), `fire`, `lookBack`, `pause`.
Driving controls: `steer` (+ right), `throttle`, `brake`, `nitro`, `handbrake`, and the taps `spikes`, `camera`, `mirror`, `reset`, `pause`.

### `controlsFrame(base, flying, dt)`

Takes the frame `pollInput()` made from keyboard, gamepad and touch and returns a new frame of the same shape with the mice added (`base` is not changed):

- driving: `throttle`, `brake` 0..1 and `steer` -1..1 are base + bound value, clamped; `handbrake`, `nitro` are base OR bound.
- flying: pitch = clamp((base.brake − base.throttle) + bound pitch), yaw = clamp(base.steer + bound yaw); the frame is `{ throttle: max(0, −pitch), brake: max(0, pitch), steer: yaw, handbrake: base.handbrake || fire, nitro: base.nitro || boost, slow }`, which is what `spaceInput` reads (`slow` is new there: throttle = 1 − 0.6 × slow). It also sets `CTRL.lookBack` (false whenever not flying).

With no 3D mouse and no mouse button held the returned numbers equal the base's.

## Who calls what (MAIN)

At boot: `controlsLoad()`, `mouseBind($id('stage'))`, `buildControlsUi()`, `buildSpaceRadar()`.
Every frame: `inp = controlsFrame(pollInput(), SPACE.active, dtR)` while started and not paused; `controlsUiFrame(now)` always; `spaceRadarFrame(now)` after `spaceHudFrame(now)` while `SPACE.active`.

## The launch (SPACE, SPACE_VIEW)

The road world is frozen while `SPACE.active` (MAIN steps the flight instead), so the rig stands still during the launch. `SPACE.cfg.liftTime` (new, 1.3 s): the ship rises straight up from `SPACE.from` to at least 9 m above it, engines idle. From then to `cfg.launchTime` (now 3.2 s) it lights up and climbs away along `from.psi`. Then the cut to space, as before.

## What nobody here can test, so build for it

Nobody on this job has the hardware. What is known:

- Checked on this bench, in Chromium 158: a page opened from disk (`file://`) is a secure context and has `navigator.hid`, `navigator.getGamepads` and pointer lock.
- From public sources, not from a device: a 3D mouse is read with **WebHID** (Chromium browsers only; `navigator.hid.requestDevice` must be called from a click). Vendor ids `0x256f` (3Dconnexion) and `0x046d` (older Logitech-branded). Input report 1 carries translation, report 2 rotation, report 3 the buttons as a bit field; each axis is a little-endian int16, about ±350 at full travel. Newer models send all six axes in report 1. Read by length, not by model.
- Some browsers also list a 3D mouse as a **gamepad** with six axes. That is the fallback when WebHID has not been granted, and INPUT must never treat that pad as a game controller (the player has an Xbox pad plugged in too).
- 3Dconnexion's own driver may also turn cap movement into wheel scrolling or key presses in the browser. The page must not scroll or zoom from wheel events over the game view.

So every sign and axis can be wrong on the real device. The setup screen's live meters, its calibration by doing and its per-binding reverse are what make this usable; they matter as much as the defaults.
