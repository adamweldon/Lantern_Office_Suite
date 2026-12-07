// The request ("a stopwatch with lap times") turned into checks. Runs inside the page once it is ready.
// On the stub skeleton every check fails: that is the point. The facts are recorded every time; a failure
// only counts once the last wave is merged (window.__foreman is set by the foreman on integration runs).
(() => {
  const A = window.__app, out = { __fail: [] }, fail = (m) => out.__fail.push(m);
  const last = !window.__foreman || window.__foreman.wave >= window.__foreman.waves;
  A.watchReset(); A.watchStart(1000); A.watchLap(3500); A.watchStop(6000); A.watchStart(10000);
  out.elapsed = A.watchElapsed(11000);                                   // 5 s, a 4 s stop, then 1 s more
  out.laps = A.WATCH.laps.slice();
  out.fmt = [A.fmtTime(0), A.fmtTime(83456), A.fmtTime(3600000)];
  A.renderWatch(11000);
  out.shown = document.getElementById('time').textContent;
  out.lapRows = document.getElementById('laps').children.length;
  A.watchReset();
  if (last) {
    if (out.elapsed !== 6000) fail('elapsed is ' + out.elapsed + ', wanted 6000');
    if (out.laps[0] !== 2500) fail('first lap is ' + out.laps[0] + ', wanted 2500');
    if (out.fmt[1] !== '1:23.4') fail('fmtTime(83456) is ' + out.fmt[1] + ', wanted 1:23.4');
    if (out.shown !== '0:06.0') fail('the screen shows ' + out.shown + ', wanted 0:06.0');
    if (out.lapRows !== 1) fail('the lap list has ' + out.lapRows + ' rows, wanted 1');
  }
  return out;
})()
