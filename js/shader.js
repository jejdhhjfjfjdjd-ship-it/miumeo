const $ = s => document.querySelector(s);
const $$ = s => Array.from(document.querySelectorAll(s));
const toast = (m,e) => window.__TT?.toast?.(m,e);

const PRESETS = [
  { v:'1', n:'01', t:'AIM HEAD',        d:'Tâm chuẩn lõi đầu',       f:'aim',    kind:'UMA',    hint:'Đặt <code>bone_Head</code> đúng tâm đầu · scale 1.55.' },
  { v:'11',n:'11', t:'CÂN CHECK R8',    d:'Chuẩn game · nhận đam',   f:'r8',     kind:'UMA',    hint:'Scale 1.00 đúng gốc game · tâm giữa mặt–mắt.' },
  { v:'10',n:'10', t:'AIM NECK',        d:'Ghim cổ · full đỏ',       f:'neck',   kind:'UMA',    hint:'Hitbox hạ xuống cổ · kéo nhẹ là vào đầu.' },
  { v:'2', n:'02', t:'AIMDRAG 85%',     d:'Kéo tâm đỉnh đầu',        f:'drag',   kind:'UMA',    hint:'Chỉ kéo tâm đỏ ở đỉnh đầu.' },
  { v:'3', n:'03', t:'Súng & Viền',     d:'Định vị vũ khí · keo',    f:'weapon', kind:'SHADER', hint:'X-ray súng, viền súng, màu keo, xuyên tường.' },
  { v:'4', n:'04', t:'Chams Nhân Vật',  d:'Xuyên tường full',        f:'chams',  kind:'HOLO',   hint:'Combo 2 file: nhân vật + quần áo.' },
  { v:'5', n:'05', t:'Antena',          d:'Cột định vị trên đầu',    f:'none',   kind:'UMA',    hint:'Patch byte anten vào <code>assetindexer</code>.' },
  { v:'6', n:'06', t:'Chams Quần Áo',   d:'Áo · mũ · tóc phát sáng', f:'chams',  kind:'HOLO',   hint:'Combo 2 file · trang phục, mũ, tóc.' },
  { v:'7', n:'07', t:'AIM HEAD + Antena',d:'Tâm đầu + cột sóng',     f:'aim',    kind:'UMA',    hint:'Kết hợp tâm lõi đầu và anten.' },
  { v:'8', n:'08', t:'AIMDRAG + Antena', d:'Kéo tâm + cột sóng',     f:'drag',   kind:'UMA',    hint:'Kéo tâm đỉnh đầu kết hợp anten.' },
  { v:'9', n:'09', t:'AIM NECK + Antena',d:'Ghim cổ + cột sóng',     f:'neck',   kind:'UMA',    hint:'Hitbox cổ kết hợp cột anten.' }
];

const COLORS = [
  { id:'gold',   name:'Chuẩn Ảnh', a:'#f5c542', b:'#f7f7f7', have:true },
  { id:'fire',   name:'Lửa Rực',   a:'#ff3b30', b:'#ffffff', have:false },
  { id:'cyber',  name:'Cyber Neon',a:'#00e5ff', b:'#ffffff', have:false },
  { id:'toxic',  name:'Toxic',     a:'#7dff3b', b:'#ffffff', have:false },
  { id:'mystic', name:'Huyền Bí',  a:'#a855f7', b:'#ffffff', have:false },
  { id:'shadow', name:'Shadow',    a:'#f5c542', b:'#141414', have:false },
  { id:'wire',   name:'Dây Vàng',  a:'#ffd700', b:'#6b4e00', have:false }
];

let cur = '3';
let curColor = 'gold';

export function initShaderUI(){
  renderPresetGrid();
  renderCfg();
  buildColors();
  drawGun();

  $('#buildShader')?.addEventListener('click', ()=>{
    const c = COLORS.find(x=>x.id===curColor);
    if (!c?.have) return toast('Bộ màu này chưa có file patch', true);
    fetch('base/shaders.patch').then(r=>r.blob()).then(b=>{
      const url = URL.createObjectURL(b);
      const a = document.createElement('a'); a.href=url;
      a.download = 'shaders.HPt9DZviTSXL9hpGW9QNOMigNLA~3D';
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(()=>URL.revokeObjectURL(url),4000);
      toast('Đã tải shader');
    }).catch(()=>toast('Không tải được shader', true));
  });
}

function renderPresetGrid(){
  const g = $('#shaderPresets');
  if (!g) return;
  g.innerHTML = '';
  PRESETS.forEach(p=>{
    const b = document.createElement('button');
    b.className = 'pc' + (p.v===cur?' on':'');
    b.type = 'button';
    b.innerHTML = `<i class="n">${p.n}</i><b class="t">${p.t}</b><span class="d">${p.d}</span>`;
    b.addEventListener('click', ()=>{
      cur = p.v;
      renderPresetGrid();
      renderCfg();
    });
    g.appendChild(b);
  });
}

function renderCfg(){
  const p = PRESETS.find(x=>x.v===cur);
  if (!p) return;
  const head = $('#cfgTitle'), pill = $('#cfgKind'), hint = $('#cfgHint'), box = $('#cfgBody');
  if (!head || !box) return;
  head.textContent = p.t;
  pill.textContent = p.kind;
  hint.innerHTML = p.hint;
  box.innerHTML = '';

  if (p.f === 'aim' || p.f === 'r8' || p.f === 'neck' || p.f === 'drag'){
    ['X','Y','Z'].forEach(ax=>{
      box.appendChild(field(`Trục ${ax}`, `pos${ax}`, '0.0000', 0.0001));
    });
    box.appendChild(field('Scale', 'scale', '1.55', 0.01));
  } else if (p.f === 'weapon'){
    box.appendChild(colorRow('Màu súng (x-ray)', 'cXray', '#111111'));
    box.appendChild(colorRow('Màu viền', 'cLine', '#ffffff'));
    box.appendChild(colorRow('Màu keo', 'cDim', '#111111'));
    box.appendChild(sliderRow('Độ dày viền', 'rWidth', 4, 0.5, 10, 0.5));
    box.appendChild(sliderRow('Độ đục', 'rAlpha', 1, 0.1, 1, 0.1));
  } else if (p.f === 'chams'){
    box.appendChild(colorRow('Màu nhân vật', 'cTint', '#00ffff'));
    box.appendChild(colorRow('Màu sáng mép', 'cRim', '#ffffff'));
    box.appendChild(colorRow('Màu quét', 'cScan', '#00ffff'));
    box.appendChild(sliderRow('Độ đục', 'rTintA', 1, 0.1, 1, 0.1));
    box.appendChild(toggleRow('Xuyên tường', 'kXray', true));
    box.appendChild(toggleRow('Đường quét', 'kLine', true));
  } else {
    box.innerHTML = '<div class="hint">Chế độ này không có tham số riêng.</div>';
  }
}

function field(label, id, def, step){
  const d = document.createElement('div');
  d.className = 'field';
  d.innerHTML = `<label>${label}</label><input class="input" type="number" id="${id}" value="${def}" step="${step}">`;
  return d;
}
function colorRow(label, cid, def){
  const d = document.createElement('div');
  d.className = 'field';
  d.innerHTML = `<label>${label}</label><input class="input" type="color" id="${cid}" value="${def}" style="width:60px;padding:4px">`;
  return d;
}
function sliderRow(label, id, def, min, max, step){
  const d = document.createElement('div');
  d.className = 'srow';
  d.innerHTML = `<div class="sh"><span>${label}</span><b id="${id}v">${def}</b></div>
    <input class="rng" type="range" id="${id}" min="${min}" max="${max}" step="${step}" value="${def}">`;
  setTimeout(()=>{
    const r = d.querySelector('input');
    r?.addEventListener('input', ()=>{ d.querySelector(`#${id}v`).textContent = r.value; });
  }, 0);
  return d;
}
function toggleRow(label, id, def){
  const d = document.createElement('div');
  d.className = 'check';
  d.innerHTML = `<input type="checkbox" id="${id}" ${def?'checked':''}><span>${label}</span>`;
  return d;
}

function buildColors(){
  const wrap = $('#colors');
  if (!wrap) return;
  wrap.innerHTML = '';
  COLORS.forEach(c=>{
    const b = document.createElement('button');
    b.className = 'swatch' + (c.id===curColor?' on':'');
    b.innerHTML = `<div class="chips"><span style="background:${c.a}"></span><span style="background:${c.b}"></span></div>
      <b>${c.name}</b><i>${c.have?'CÓ FILE':'CHƯA CÓ'}</i>`;
    b.addEventListener('click', ()=>{
      curColor = c.id;
      buildColors();
      drawGun();
      if (!c.have) toast('Bộ màu này chưa có file patch');
    });
    wrap.appendChild(b);
  });
}

export function drawGun(){
  const c = COLORS.find(x=>x.id===curColor) || COLORS[0];
  const svg = $('#gun');
  if (!svg) return;
  svg.innerHTML = `
    <defs>
      <linearGradient id="gBody2" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="${c.a}" stop-opacity=".95"/>
        <stop offset="100%" stop-color="${c.a}" stop-opacity=".55"/>
      </linearGradient>
    </defs>
    <g stroke="${c.b}" stroke-opacity=".55" stroke-width="2" fill="none">
      <path d="M28 96 h44 v-16 h30 l10 -12 h46 v12 h30 l14 16 v12 h-42 l-6 26 h-22 l-6 -26 h-58 z" fill="url(#gBody2)"/>
      <path d="M96 68 h26 v14 h-26z" fill="${c.a}" fill-opacity=".8"/>
      <path d="M168 80 h34 v8 h-34z" fill="${c.a}" fill-opacity=".6"/>
      <circle cx="72" cy="104" r="4" fill="${c.b}" fill-opacity=".8"/>
      <path d="M246 116 h44 v10 h-44z" fill="url(#gBody2)"/>
    </g>
    <text x="160" y="140" text-anchor="middle" font-size="9" fill="#5d7d80" font-family="monospace">${c.name.toUpperCase()} · SHADER</text>`;
}
