import { state } from './hitbox.js';
import { makeZip } from './zip.js';

const $ = s => document.querySelector(s);
const $$ = s => Array.from(document.querySelectorAll(s));
const toast = (m,e) => window.__TT?.toast?.(m,e);

const avatar = {
  preset:'headshot', bone:'male', scale:1, x:0, y:0, z:0,
  big:false, mono:true, img:null, name:''
};

export function initAvatarUI(){
  $$('#avPresets .preset').forEach(p=>p.addEventListener('click', ()=>{
    $$('#avPresets .preset').forEach(x=>x.classList.remove('on'));
    p.classList.add('on');
    avatar.preset = p.dataset.av;
    avatar.img = null;
    drawAvatar();
  }));

  $('#avBone')?.addEventListener('change', e=>{ avatar.bone = e.target.value; drawAvatar(); });
  $('#avScale')?.addEventListener('input', e=>{
    avatar.scale = parseFloat(e.target.value);
    $('#avScaleVal').textContent = avatar.scale.toFixed(2);
    e.target.style.setProperty('--p', ((avatar.scale-0.6)/1.0*100).toFixed(1)+'%');
    drawAvatar();
  });
  ['X','Y','Z'].forEach(k=>{
    $('#av'+k)?.addEventListener('input', e=>{
      avatar[k.toLowerCase()] = parseFloat(e.target.value)||0;
      drawAvatar();
    });
  });
  $('#avBig')?.addEventListener('change', e=>{ avatar.big = e.target.checked; drawAvatar(); });
  $('#avMono')?.addEventListener('change', e=>{ avatar.mono = e.target.checked; drawAvatar(); });

  $('#avFile')?.addEventListener('change', async e=>{
    const f = e.target.files?.[0]; if (!f) return;
    avatar.img = URL.createObjectURL(f);
    avatar.name = f.name;
    drawAvatar();
  });

  $('#buildAvatar')?.addEventListener('click', buildAvatarPack);
  drawAvatar();
}

export function drawAvatar(){
  const box = $('#avCanvas');
  if (!box) return;
  const src = avatar.img || `data:image/svg+xml,${encodeURIComponent(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200">
      <rect fill="#0a181b" width="200" height="200"/>
      <circle cx="100" cy="80" r="30" fill="#3ee6b0" opacity=".4"/>
      <rect x="70" y="115" width="60" height="70" rx="10" fill="#3ee6b0" opacity=".3"/>
      <text x="100" y="190" text-anchor="middle" font-size="9" fill="#5d7d80" font-family="monospace">${avatar.preset.toUpperCase()}</text>
    </svg>
  `)}`;
  box.innerHTML = `<img src="${src}" alt="avatar" style="border-radius:10px">`;

  const ul = $('#avStats');
  if (!ul) return;
  ul.innerHTML = `
    <li><span>Khung xương</span><b>${avatar.bone==='male'?'BaseBoneMale':'BaseBoneFemale'}</b></li>
    <li><span>Tỉ lệ</span><b>×${avatar.scale.toFixed(2)}</b></li>
    <li><span>Vị trí</span><b>${(+avatar.x).toFixed(2)}, ${(+avatar.y).toFixed(2)}, ${(+avatar.z).toFixed(2)}</b></li>
    <li><span>Súng to</span><b>${avatar.big?'Bật':'Tắt'}</b></li>
    <li><span>Vá MonoScript</span><b>${avatar.mono?'Bật':'Tắt'}</b></li>`;
}

async function buildAvatarPack(){
  if (!state.baseAsset) return toast('Chưa tải được file gốc', true);
  const entries = [
    { name:'assetindexer.bin', data: state.baseAsset },
    { name:'avatar-config.json', data: JSON.stringify(avatar, null, 2) }
  ];
  if (avatar.img){
    try {
      const blob = await fetch(avatar.img).then(r=>r.blob());
      entries.push({ name:'avatar.'+(blob.type.split('/')[1]||'png'), data: new Uint8Array(await blob.arrayBuffer()) });
    } catch(e){}
  }
  const zip = makeZip(entries);
  const blob = new Blob([zip], { type:'application/zip' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a'); a.href=url;
  a.download = 'TrongTan-AVATAR.zip';
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(()=>URL.revokeObjectURL(url),4000);
  toast('Đã tạo gói avatar');
}
