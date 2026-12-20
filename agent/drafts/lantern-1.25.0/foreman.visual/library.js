// Run in a fresh profile. Exercise real tiles, guides and linked lessons,
// then leave the scene showing a reproducible search on a phone.
(async()=>{
  const L=window.Lantern, errors=[], network=[], $=s=>document.querySelector(s);
  const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
  const onError=e=>errors.push(location.hash+' '+(e.message||String(e.reason)));
  const original=window.fetch;
  window.fetch=async u=>{network.push(String(u).slice(0,150)); throw Error('Offline scene');};
  window.addEventListener('error',onError);
  window.addEventListener('unhandledrejection',onError);
  let apps=0,guides=0,lessons=0,links=0;
  async function click(target) {
    const p=new Promise(r=>window.addEventListener('hashchange',r,{once:true}));
    target.click(); await p; await wait(30);
  }
  function check(expected,lesson){
    const dialog=$('.guide-overlay');
    if(!dialog||dialog.querySelector('.guide-head h2').textContent!==expected||
        !dialog.querySelector('.guide-body').textContent.trim())throw Error('Cannot open '+expected);
    if(lesson&&!dialog.querySelector('[data-tool="study"]'))errors.push('Missing Study on '+expected);
    for(const a of dialog.querySelectorAll('.guide-body [data-lesson]')){
      links++;
      if(a.tabIndex<0||!L.mathLessons.get(a.getAttribute('data-lesson')))errors.push('Lesson link in '+expected);
    }
    dialog.querySelector('button[aria-label^="Close "]').click();
    if($('.guide-overlay'))errors.push('Cannot close '+expected);
  }
  try{
    for(let i=0;i<L.order.length;i++){
      const id=L.order[i];
      await click(document.querySelectorAll('main .home .tiles .tile')[i]);
      if(document.body.dataset.app!==id||!$('main').firstElementChild)errors.push('App '+id);
      apps++;
      const help=$('header .helpbtn');
      if(help.style.display==='none')errors.push('No help for '+id);
      else {help.click();check(L.guide.get(id).title,false);guides++;}
      await click($('header button[aria-label="Back to home screen"]'));
    }
    for(const d of L.mathLessons.list()){
      L.mathLessons.open(d.key);
      check(d.title,true); lessons++;
      if(lessons%40===0)await wait(12);
    }
    const input=$('.ld-query');input.value='perimeter';
    input.dispatchEvent(new Event('input'));
    await click($('.ld-search button'));
    const filter=$('.ld-findrow select');filter.value='lesson';filter.dispatchEvent(new Event('change'));
    if(!$('.ld-result')||!$('.ld-result b').textContent.toLowerCase().includes('perimeter'))errors.push('Search failed');
    document.activeElement.blur();
    if(document.documentElement.scrollWidth>innerWidth)errors.push('Search width');
    if(network.length)errors.push('Fetch calls during offline scene '+network.length);
  }finally{
    window.fetch=original;
    window.removeEventListener('error',onError);
    window.removeEventListener('unhandledrejection',onError);
  }
  return {apps,guides,lessons,links,fetchCalls:network.length,__fail:errors};
})()
