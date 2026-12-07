// Behaviour probe for the Pursuit Handling Lab. Runs inside the page once it is ready.
// Each key is compared with the same key from the untouched source; a plan lists the
// keys it expects to change under expect.probeChanges. Anything pushed to __fail is a
// hard failure whatever the plan says.
(() => {
  const L = window.__lab;
  const r = (v) => (typeof v === 'number' ? +v.toFixed(5) : v);
  const idle = { throttle: 0, brake: 0, steer: 0, handbrake: false, nitro: false };
  const out = {
    levels: Object.keys(L.LEVELS), cars: Object.keys(L.CAR_SPECS), rules: L.RULES.list.map((x) => x.name || x.id || String(x)),
    parts: Object.keys(L.PARTS), looks: Object.keys(L.LOOKS), placers: Object.keys(L.PLACERS),
    stepTests: ['accel', 'steer', 'drift', 'wall'].map((id) => L.runTest(id, L.P).metrics.map((m) => r(m[1]))),
    __fail: [],
  };
  const fail = (m) => out.__fail.push(m);
  const job2 = !!(L.controlsFrame && L.spaceRadarFrame && L.handleActions);   // checks added with the second job only run once its wiring exists
  // The foreman says which wave is being merged. A fact a later wave builds is still RECORDED every time (so the shape of
  // this result never depends on the wave); only its failure is held back until the last wave.
  const F = window.__foreman, lastWave = !F || F.wave >= F.waves;
  // Every level must build its whole 3D world without throwing.
  const home = L.LEVEL.id;
  out.levelsBuild = {};
  for (const id of out.levels) { try { L.setLevel(id); out.levelsBuild[id] = 'ok'; } catch (e) { out.levelsBuild[id] = 'error'; fail('level "' + id + '" does not build: ' + String(e.message || e).slice(0, 160)); } }
  L.setLevel(home);

  // Convoy Launch: board a rig, fly the course on autopilot, fight, come back to the road.
  out.space = 'absent';
  if (L.LEVELS.convoy && L.RIGS && L.SPACE && L.spaceStep && L.spaceEnter && L.shipSteerTo) {
    const S = L.SPACE, sp = (out.space = {});
    const fly = (seconds, fire, each) => {   // fly the gates with the ship's own steering helper until the flight is decided
      let steps = 0;
      while (S.active && (S.phase === 'launch' || S.phase === 'fly') && steps < seconds * 120) {
        let inp = idle;
        if (S.phase === 'fly' && S.course && S.course.gates.length) {
          const g = S.course.gates[Math.min(S.gate, S.course.gates.length - 1)], st = L.shipSteerTo(S.ship, g.x, g.y, g.z);
          inp = { throttle: Math.max(0, -st.pitch), brake: Math.max(0, st.pitch), steer: st.yaw, handbrake: !!fire, nitro: false };
        }
        L.spaceStep(inp, 1 / 120); steps++;
        if (each) each();
      }
      return steps;
    };
    try {
      L.setLevel('convoy');
      sp.rigs = L.RIGS.list.length;
      if (!sp.rigs) fail('the convoy level has no rigs on the road');
      else {
        // 1. boarding: put the car on the first rig's ramp, a little faster than the rig, and drive
        const rig = L.RIGS.list[0], c = L.RIGS.cfg, pl = L.GAME.player, back = c.rampLen * 0.6;
        pl.reset(rig.x - Math.sin(rig.psi) * back, rig.z - Math.cos(rig.psi) * back, rig.psi, rig.speed + 8); L.GAME.hint = -1;
        for (let i = 0; i < 240 && !S.active; i++) L.gameStep({ throttle: 1, brake: 0, steer: 0, handbrake: false, nitro: false }, 1 / 120);
        sp.boarded = S.active;
        if (!S.active) fail('driving onto a rig ramp did not start the flight');
        else {
          sp.launchPhase = S.phase; sp.mode = S.cfg && S.cfg.mode; sp.rivals = S.rivals.length;
          if (job2) {   // the launch must clear the cab: 7 m above the road wherever the ship is over it
            const fx = Math.sin(rig.psi), fz = Math.cos(rig.psi); let low = Infinity;
            for (let i = 0; i < 900 && S.phase === 'launch'; i++) {
              L.spaceStep(idle, 1 / 120);
              const dx = S.ship.x - rig.x, dz = S.ship.z - rig.z, f = dx * fx + dz * fz, l = Math.abs(dx * fz - dz * fx);
              if (S.phase === 'launch' && f > c.length - 2 && f < c.length + c.cab + 2 && l < 3) low = Math.min(low, S.ship.y - rig.y);
            }
            sp.launchClearsCab = low === Infinity ? 'never over it' : +low.toFixed(1);
            if (low < 7) fail('the launch passes ' + low.toFixed(1) + ' m above the road over the cab (needs 7 m)');
            if (S.phase === 'launch') fail('the launch never ended');
          }
        }
        L.restart();
        if (S.active) fail('restart() did not leave the flight');
      }
      // 2. a clean flight with no rivals must reach the goal
      L.spaceEnter({ x: 0, y: 6, z: 0, psi: 0, speed: 24 }, { rivals: 0 });
      if (!S.active) fail('spaceEnter() did not start a flight');
      else {
        const n = S.course ? S.course.gates.length : 0;
        fly(150, false);
        sp.clean = { phase: S.phase, gates: S.gate, total: n, missed: S.missed, time: Math.round(S.time) };
        if (S.phase !== 'won') fail('autopilot could not finish the empty course: phase ' + S.phase + ', gate ' + S.gate + '/' + n + ', missed ' + S.missed);
        let ended = 0; while (S.active && S.phase !== 'done' && ended < 1200) { L.spaceStep(idle, 1 / 120); ended++; }
        if (S.phase !== 'done') fail('a decided flight never reached phase "done" (stuck in ' + S.phase + ')');
      }
      L.restart();
      // 3. a fight against the level's own rivals, firing: nothing may throw, somebody must shoot,
      //    and (job 2) the police must spend time where the pilot can see them
      let shots = 0, hits = 0, ahead = 0;
      L.onEvent('boltFired', () => { shots++; }); L.onEvent('shipHit', () => { hits++; });
      L.spaceEnter({ x: 0, y: 6, z: 0, psi: 0, speed: 24 });
      fly(job2 ? 40 : 20, true, () => {
        if (S.phase !== 'fly') return;
        const f = S.ship.forward();
        for (const p of S.rivals) {
          if (!p.alive || p.kind !== 'police') continue;
          const dx = p.x - S.ship.x, dy = p.y - S.ship.y, dz = p.z - S.ship.z, d = Math.hypot(dx, dy, dz);
          if (d < 700 && d > 1 && (dx * f[0] + dy * f[1] + dz * f[2]) / d > 0.906) { ahead += 1 / 120; break; }
        }
      });
      sp.fight = { phase: S.phase, rivals: S.rivals.length, shots: shots > 0, alive: !!(S.ship && S.ship.alive) };
      if (!S.rivals.length) fail('a default flight has no rival ships');
      if (!shots) fail('nobody fired a single bolt in the fight');
      if (job2) {
        sp.fight.policeInViewSeconds = +ahead.toFixed(1);
        if (ahead < 2) fail('police were in front of the pilot for only ' + ahead.toFixed(1) + ' s of a 40 s fight (needs 2 s)');
        // the road car's keys must do nothing in flight
        const pl = L.GAME.player, sx = pl.x, sz = pl.z, n0 = L.SPIKES.list.length, was = L.APP.started;
        L.APP.started = true; L.INPUT.actions.push('spikes', 'reset'); L.handleActions(); L.APP.started = was;
        sp.roadKeysIgnored = L.SPIKES.list.length === n0 && pl.x === sx && pl.z === sz;
        if (!sp.roadKeysIgnored) fail('spike strip or reset still acted on the parked car during a flight');
      }
      // 4. the flight must draw, and so must the road afterwards
      try { for (let i = 0; i < 3; i++) { L.spaceFrame(1 / 60, i / 60, idle); if (L.spaceHudFrame) L.spaceHudFrame(performance.now()); if (L.spaceRadarFrame) L.spaceRadarFrame(performance.now()); } sp.frames = 'ok'; }
      catch (e) { sp.frames = 'error'; fail('drawing a flight frame threw: ' + String(e.message || e).slice(0, 200)); }
      if (job2) { sp.radar = !!document.getElementById('spaceRadar'); if (!sp.radar && lastWave) fail('there is no #spaceRadar element'); }
      L.restart();
      sp.backOnRoad = !S.active;
      if (S.active) fail('the flight is still active after restart()');
      try { if (L.rigMeshFrame) L.rigMeshFrame(1 / 60); if (L.renderFrame) L.renderFrame(1 / 60, 0, idle); sp.road = 'ok'; }
      catch (e) { sp.road = 'error'; fail('drawing the road after a flight threw: ' + String(e.message || e).slice(0, 200)); }
      // 5. (job 2) eight minutes of traffic: no civilian car may sit inside a rig or on its ramp
      if (job2 && L.RIGS.list.length) {
        const c = L.RIGS.cfg; let inside = 0;
        for (let i = 0; i < 8 * 60 * 120; i++) {
          L.gameStep(idle, 1 / 120);
          if (i % 120) continue;
          for (const rg of L.RIGS.list) {
            const fx = Math.sin(rg.psi), fz = Math.cos(rg.psi);
            for (const t of L.GAME.traffic) {
              if (t.isFree) continue;
              const dx = t.x - rg.x, dz = t.z - rg.z, f = dx * fx + dz * fz, l = Math.abs(dx * fz - dz * fx);
              if (f > -c.rampLen && f < c.length + c.cab && l < c.width / 2 + 0.6) inside++;
            }
          }
        }
        sp.trafficInRigs = inside;
        if (inside) fail('traffic was inside a rig or on its ramp in ' + inside + ' of 480 one-second samples');
        L.restart();
      }
    } catch (e) { fail('the convoy / space run threw: ' + String(e.message || e).slice(0, 240)); }
    L.setLevel(home);
  }

  // The 3D mouse and mouse control layer, driven through a stand-in device.
  out.controls = 'absent';
  if (L.controlsFrame && L.controlsSources && L.SIXDOF && L.MOUSEIN && L.CTRL) {
    const C = (out.controls = {}), M = L.MOUSEIN, S = L.SPACE;
    const puck = (axes, buttons) => { L.SIXDOF.sim = { axes, buttons: buttons || [] }; };
    const fr = (flying) => L.controlsFrame(idle, flying);
    try {
      const src = L.controlsSources();
      C.sources = ['puck.tiltBack', 'puck.tiltRight', 'puck.twistRight', 'puck.forward', 'puck.b1', 'mouse.left', 'mouse.middle', 'mouse.right', 'mouse.wheelUp'].every((k) => k in src);
      const same = L.controlsFrame({ throttle: 0.25, brake: 0, steer: -0.5, handbrake: false, nitro: false }, false);
      C.passThrough = same.throttle === 0.25 && same.brake === 0 && same.steer === -0.5 && !same.handbrake && !same.nitro;
      let f;
      puck({ tiltBack: 1 }); f = fr(true); C.rockBackNoseUp = f.brake > 0.5 && f.throttle === 0;
      puck({ tiltBack: -1 }); f = fr(true); C.rockForwardNoseDown = f.throttle > 0.5 && f.brake === 0;
      puck({ twistRight: 1 }); f = fr(true); C.twistRightTurnsRight = f.steer > 0.5;
      puck({ tiltRight: -1 }); f = fr(true); C.tiltLeftTurnsLeft = f.steer < -0.5;
      puck({ forward: -1 }); f = fr(true); C.pullBackSlows = f.slow > 0.5;
      puck({ forward: 1 }); f = fr(true); C.pushForwardBoosts = f.nitro === true;
      puck({}); M.buttons[0] = true; f = fr(true); C.leftClickFires = f.handbrake === true; M.buttons[0] = false;
      M.buttons[2] = true; f = fr(true); C.rightClickBoosts = f.nitro === true; M.buttons[2] = false;
      M.buttons[1] = true; fr(true); C.middleClickLooksBack = L.CTRL.lookBack === true; M.buttons[1] = false; fr(true); C.lookBackReleases = L.CTRL.lookBack === false;
      puck({}, [true]); f = fr(true); C.puckButtonFires = f.handbrake === true;
      // driving
      puck({ twistRight: 1 }); f = fr(false); C.driveSteer = f.steer > 0.5;
      puck({ tiltBack: -1 }); f = fr(false); C.driveRockForwardIsThrottle = f.throttle > 0.5 && f.brake === 0;
      puck({ tiltBack: 1 }); f = fr(false); C.driveRockBackIsBrake = f.brake > 0.5 && f.throttle === 0;
      puck({}); M.buttons[0] = true; f = fr(false); C.driveLeftClickNitro = f.nitro === true; M.buttons[0] = false;
      fr(false); L.INPUT.actions.length = 0; M.buttons[1] = true; fr(false); fr(false); fr(false);
      C.middleClickDropsOneSpikeStrip = L.INPUT.actions.filter((a) => a === 'spikes').length === 1; M.buttons[1] = false; fr(false); L.INPUT.actions.length = 0;
      // the whole chain, hand to ship
      L.spaceEnter({ x: 0, y: 6, z: 0, psi: 0, speed: 24 }, { rivals: 0 });
      for (let i = 0; i < 900 && S.phase === 'launch'; i++) L.spaceStep(idle, 1 / 120);
      const sh = S.ship, run = (n, frame) => { for (let i = 0; i < n; i++) L.spaceStep(frame(), 1 / 120); };
      const turned = (frame) => { const y0 = sh.yaw; run(60, frame); const d = sh.yaw - y0; return Math.atan2(Math.sin(d), Math.cos(d)); };
      let p0 = sh.pitch; puck({ tiltBack: 1 }); run(90, () => fr(true)); C.shipNosesUpOnRockBack = sh.pitch - p0 > 0.3;
      p0 = sh.pitch; puck({ tiltBack: -1 }); run(90, () => fr(true)); C.shipNosesDownOnRockForward = sh.pitch - p0 < -0.3;
      puck({}); const key = turned(() => ({ ...idle, steer: 1 })); puck({ twistRight: 1 }); const tw = turned(() => fr(true));
      C.twistTurnsTheWayTheDKeyDoes = Math.abs(key) > 0.2 && Math.sign(key) === Math.sign(tw);
      puck({ forward: -1 }); run(360, () => fr(true)); C.shipSlowsOnPullBack = sh.speed < L.SHIP_TUNE.cruise * 0.8;
      puck({}); L.restart();
      C.card = !!document.getElementById('controlsCard');
      try { if (L.controlsUiFrame) L.controlsUiFrame(performance.now()); C.ui = true; } catch (e) { C.ui = false; fail('the controls screen threw: ' + String(e.message || e).slice(0, 160)); }
      for (const k of Object.keys(C)) if (C[k] !== true && (k !== 'card' || lastWave)) fail('controls: ' + k + ' is ' + JSON.stringify(C[k]));
    } catch (e) { fail('the control layer threw: ' + String(e.message || e).slice(0, 240)); }
    L.SIXDOF.sim = null; M.buttons.fill(false); L.INPUT.actions.length = 0;
    if (S.active) L.restart();
  }

  // A scripted 10-second drive on the home level with a fixed random seed.
  window.__seed(42); L.restart();
  for (let i = 0; i < 1200; i++) L.gameStep({ throttle: 1, brake: 0, steer: i > 300 && i < 500 ? 0.4 : 0, handbrake: false, nitro: false }, 1 / 120);
  const p = L.GAME.player;
  out.drive = [p.x, p.z, p.speed, L.GAME.time, L.GAME.traffic.length, p.health].map(r);
  return out;
})()
