// Executed in a fresh profile on Lantern's home screen. No models or server needed.
(() => {
  const L = window.Lantern, tests = L.selftest.run(), errors = tests.fail.map(t => t.name + ': ' + t.err);
  const apps = L.order.slice(), tiles = document.querySelectorAll('main .home .tiles .tile').length;
  if (!tests.pass) errors.push('No Lantern self-tests passed.');
  if (!tiles || tiles !== apps.length) errors.push('The home screen and app registry disagree.');
  if (new Set(apps).size !== apps.length) errors.push('Duplicate app registration.');
  for (const id of apps) if (!L.apps[id] || typeof L.apps[id].mount !== 'function') errors.push('Cannot open ' + id);
  for (const id of ['writer','compose','ai','sheet','slides','calc','draw','forge']) {
    if (!apps.includes(id)) errors.push('Missing app ' + id);
  }
  const csv = [['City','Note'],['Tulsa','Comma, "quote"\nnew line']];
  if (JSON.stringify(L.csv.parse(L.csv.stringify(csv))) !== JSON.stringify(csv)) errors.push('CSV round trip failed.');
  if (!L.forge.read('CORE') || !L.forge.read('CALC')) errors.push('Forge cannot read core or calculator modules.');
  if (!L.llm || !L.llm.ready) errors.push('The built-in AI engine did not register.');
  return {apps, tiles, selfTests: tests.pass, formulaNames: L.formula.all().length, __fail: errors};
})()
