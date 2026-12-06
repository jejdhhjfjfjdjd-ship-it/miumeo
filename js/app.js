import { loadBase, state, buildCacheRes, sha256, FILES } from './hitbox.js';
import { initShaderUI, drawGun } from './shader.js';
import { initAvatarUI, drawAvatar } from './avatar.js';
import { buildSliders, drawMannequin, drawStats, drawTable } from './preview.js';
import { toast, initTabs, initMenu, paintRange } from './ui.js';
import { initMusic } from './music.js';
import { makeZip } from './zip.js';

const $ = s => document.querySelector(s);
const $$ = s => Array.from(document.querySelectorAll(s));

window.__TT = { state, toast };

const PRESETS = {
  reset:    { head:1,    spine:1,    hips:1,    arms:1,    legs:1,    sniper:1 },
  ghimdau:  { head:1.7,  spine:1,    hips:1,    arms:1,    legs:1,    sniper:1 },
  dauto:    { head:2.2,  spine:1.15, hips:1,    arms:1,    legs:1,    sniper:1 },
  thanhead: { head:1,    spine:2.2,  hips:1.2,  arms:1,    legs:1,    sniper:1 },
  magic:    { head:1.1,  spine:2.6,  hips:2.6,  arms:1,    legs:1,    sniper:1 },
  combo:    { head:1.8,  spine:2.4,  hips:1.6,  arms:1.1,  legs:1,    sniper:1 },
  sniper:   { head:1.4,  spine:1,    hips:1,    arms:1,    legs:1,    sniper:2.5 },
  toanthan: { head:1.5,  spine:1.5,  hips:1.5,  arms:1.5,  legs:1.5,  sniper:1.5 }
};

function renderAll(){
  drawMannequin();
  drawStats();
  drawTable();
  paintRange();
}

function bindPresets(){
  $$('#presets .preset').forEach(p=>p.addEventListener('click', ()=>{
    const name = p.dataset.preset;
    const preset = PRESETS[name];
    if (!preset) return;
    state.groups = { ...preset };
    state.preset = name;
    state.shift = 0;
    const sh = $('#shift'); if (sh) sh.value = 0;
    const sv = $('#shiftVal'); if (sv) sv.textContent = '0 cm';
    $$('#presets .preset').forEach(b=>b.classList.toggle('on', b===p));
    buildSliders();
    renderAll();
    toast('Đã áp mẫu: ' + p.querySelector('b').textContent);
  }));
}

function bindShift(){
  const el = $('#shift');
  if (!el) return;
  el.addEventListener('input', e=>{
    state.shift = parseFloat(e.target.value);
    state.preset = '';
    const sv = $('#shiftVal'); if (sv) sv.textContent = Math.round(state.shift*100) + ' cm';
    $$('#presets .preset').forEach(b=>b.classList.remove('on'));
    e.target.style.setProperty('--p', ((state.shift+0.3)/0.6*100).toFixed(1)+'%');
    renderAll();
  });
}

async function buildCache(){
  if (!state.baseCache) return toast('Chưa tải được file gốc', true);
  try {
    const { bytes } = buildCacheRes();
    const hash = await sha256(bytes);
    const fh = $('#fhash'); if (fh) fh.textContent = hash;
    const fs = $('#fsize'); if (fs) fs.textContent = (bytes.length/1024).toFixed(1) + ' KB';
    const blob = new Blob([bytes], { type:'application/octet-stream' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href=url; a.download = FILES.cache.name;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(()=>URL.revokeObjectURL(url),4000);
    toast('Đã tải cache_res · ' + (bytes.length/1024).toFixed(1) + ' KB');
  } catch(e){
    toast('Lỗi patch: ' + e.message, true);
  }
}

async function buildPack(){
  if (!state.baseCache) return toast('Chưa tải được file gốc', true);
  try {
    const { bytes } = buildCacheRes();
    const config = JSON.stringify({
      studio:'TrongTan Studio', version:'2.0',
      builtAt: new Date().toISOString(),
      game: state.game,
      hitbox: {
        preset: state.preset||'custom',
        multipliers: state.groups,
        headShiftX: state.shift
      }
    }, null, 2);
    const guide = `TRONGTAN STUDIO — HUONG DAN
================================
1. Tai file .zip
2. Mo Files > Free Fire > Documents
3. Chep de: cache_res, shaders, assetindexer
4. Mo lai game
`;
    const zip = makeZip([
      { name: FILES.cache.name,  data: bytes },
      { name: FILES.shader.name, data: state.baseShader || new Uint8Array() },
      { name: FILES.asset.name,  data: state.baseAsset  || new Uint8Array() },
      { name:'config.json',      data: config },
      { name:'HUONG-DAN.txt',    data: guide }
    ]);
    const blob = new Blob([zip], { type:'application/zip' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href=url;
    a.download = `TrongTan-MOD-${new Date().toISOString().slice(0,10).replace(/-/g,'')}.zip`;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(()=>URL.revokeObjectURL(url),4000);
    toast('Đã tạo gói mod FF đầy đủ');
  } catch(e){
    toast('Lỗi: ' + e.message, true);
  }
}

function bindGameCards(){
  $$('.gcard').forEach(g=>g.addEventListener('click', ()=>{
    $$('.gcard').forEach(x=>x.classList.remove('on'));
    g.classList.add('on');
    state.game = g.dataset.game;
    toast('Bản game: ' + (state.game==='ffm'?'Free Fire MAX':'Free Fire'));
  }));
}

async function init(){
  initTabs();
  initMenu();
  initMusic(); // Khởi tạo module âm thanh (lấy thẻ audio)

  // ==========================================
  // LOGIC TỰ ĐỘNG PHÁT NHẠC (LÁCH LUẬT TRÌNH DUYỆT)
  // ==========================================
  const audio = document.getElementById('dt-md-audio');
  const dock = document.getElementById('dt-music-dock');
  const fab = document.getElementById('dt-music-fab');

  const playMusic = () => {
    if (audio && audio.paused) {
      audio.play().then(() => {
        // Nếu phát thành công, mở thanh Dock nhạc lên
        if (dock) dock.hidden = false;
        if (fab) fab.hidden = true;
        // Lưu lại trạng thái "đã tương tác" để lần sau tự phát luôn
        localStorage.setItem('tt-auto-music', 'on');
      }).catch(() => {
        // Bị trình duyệt chặn (chưa tương tác)
      });
    }
  };

  // 1. Thử phát ngay lập tức khi vừa load web
  playMusic();

  // 2. Nếu bị chặn, chờ người dùng chạm vào màn hình lần đầu
  if (localStorage.getItem('tt-auto-music') !== 'on') {
    const enableAudio = () => {
      playMusic();
      document.removeEventListener('click', enableAudio);
      document.removeEventListener('touchstart', enableAudio);
    };
    document.addEventListener('click', enableAudio, { once: true });
    document.addEventListener('touchstart', enableAudio, { once: true });
  }

  // ==========================================

  buildSliders();
  bindPresets();
  bindShift();
  bindGameCards();

  initShaderUI();
  initAvatarUI();
  drawGun();
  drawAvatar();

  $('#buildHitbox')?.addEventListener('click', buildCache);
  $('#buildPack')?.addEventListener('click', buildPack);
  $('#buildPackHitbox')?.addEventListener('click', buildPack);
  $('#buildPack2')?.addEventListener('click', buildPack);
  $('#mbBtn')?.addEventListener('click', buildCache);

  window.addEventListener('tt:render', renderAll);

  try {
    await loadBase();
    const badge = $('#statusBadge');
    if (badge) badge.textContent = 'SẴN SÀNG';
    buildSliders();
    renderAll();
  } catch(e){
    const badge = $('#statusBadge');
    if (badge){ badge.textContent = 'LỖI TẢI'; badge.classList.add('err'); }
    toast('Không tải được base file — kiểm tra base/ và data/bones.json', true);
    console.error(e);
  }
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
else init();
