export function toast(msg, err){
  const el = document.getElementById('toast');
  if (!el) return;
  el.textContent = msg;
  el.className = 'toast on' + (err?' err':'');
  clearTimeout(el._t);
  el._t = setTimeout(()=>el.className='toast', 3000);
}

export function initTabs(){
  const tabs = document.querySelectorAll('#tabs button');
  tabs.forEach(t=>t.addEventListener('click', ()=>{
    tabs.forEach(x=>x.classList.remove('on'));
    document.querySelectorAll('.panel').forEach(p=>p.classList.remove('on'));
    t.classList.add('on');
    const panel = document.getElementById('panel-' + t.dataset.tab);
    if (panel) panel.classList.add('on');
    window.scrollTo({ top:0, behavior:'smooth' });
  }));
}

export function paintRange(){
  document.querySelectorAll('.rng').forEach(el=>{
    const min = parseFloat(el.min||0), max = parseFloat(el.max||100), v = parseFloat(el.value||0);
    const p = max>min ? ((v-min)/(max-min))*100 : 0;
    el.style.setProperty('--p', Math.max(0,Math.min(100,p)).toFixed(2)+'%');
  });
}

export function initMenu(){
  const burger = document.getElementById('dt-burger');
  const menu = document.getElementById('dt-menu');
  if (!burger || !menu) return;
  burger.addEventListener('click', ()=>menu.hidden = !menu.hidden);
  document.addEventListener('click', e=>{
    if (!menu.hidden && !menu.contains(e.target) && !burger.contains(e.target)) menu.hidden = true;
  });
  document.getElementById('dt-menu-music')?.addEventListener('click', ()=>{
    menu.hidden = true;
    window.__TT_music?.togglePlay();
  });
  document.getElementById('dt-menu-refresh')?.addEventListener('click', ()=>{
    menu.hidden = true;
    location.reload();
  });
}
