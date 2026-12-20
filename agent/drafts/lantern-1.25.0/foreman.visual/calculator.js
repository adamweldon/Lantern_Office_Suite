// Use the tile, hash router and actual keys. Every scene gets a temporary profile.
(async () => {
  const i = window.Lantern.order.indexOf('calc');
  const tile = document.querySelectorAll('main .home .tiles .tile')[i];
  if (!tile) throw Error('The calculator tile is missing.');
  const route = new Promise(resolve => window.addEventListener('hashchange', resolve, {once: true}));
  tile.click();
  await route;
  if (document.body.getAttribute('data-app') !== 'calc') throw Error('Calculator did not open.');
  const keys = Array.from(document.querySelectorAll('main .calcbox .ckeys button'));
  for (const label of ['6','×','7','=']) {
    const key = keys.find(button => button.textContent === label);
    if (!key) throw Error('Missing calculator key ' + label);
    key.click();
  }
  const result = document.querySelector('main .calcbox .res').textContent;
  return {result, __fail: result === '42' ? [] : ['Calculator showed ' + result + ' for 6 × 7.']};
})()
