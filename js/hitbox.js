export const FILES = {
  // Đã sửa lại đúng tên file thực tế của bạn trên GitHub
  cache:  { url: 'base/cache_res.GkLlYqzsX4AtTdE55sDMRh9sJOI~3D',  name: 'cache_res.GkLlYqzsX4AtTdE55sDMRh9sJOI~3D' },
  shader: { url: 'base/shaders.P0K3UG2TfecMBhWMMV~2Fu8ReudIk~3D',  name: 'shaders.P0K3UG2TfecMBhWMMV~2Fu8ReudIk~3D' }, // Bạn nhớ điền nốt tên file shaders nhé
  asset:  { url: 'base/assetindexer.U6Zffc4YIR3DslNj3cXvYGAqz58~3D', name: 'assetindexer.U6Zffc4YIR3DslNj3cXvYGAqz58~3D' }
};

export const GROUPS = [
  { id:'head',   label:'Đầu',  sub:'bone_Head',            match: n => n === 'bone_Head' },
  { id:'spine',  label:'Thân', sub:'bone_Spine',           match: n => n.startsWith('bone_Spine') },
  { id:'hips',   label:'Hông', sub:'bone_Hips',            match: n => n.startsWith('bone_Hips') },
  { id:'arms',   label:'Tay',  sub:'Arm · Clav · Hand',    match: n => /Arm|Clav|Hand/.test(n) && !/Leg/.test(n) },
  { id:'legs',   label:'Chân', sub:'Leg · Ankle',          match: n => /Leg|Ankle/.test(n) },
  { id:'sniper', label:'Sniper', sub:'CapsuleHumanSniper', match: n => n.startsWith('CapsuleHumanSniper') }
];

export const state = {
  bones: [], baseCache: null, baseShader: null, baseAsset: null,
  groups: { head:1, spine:1, hips:1, arms:1, legs:1, sniper:1 },
  shift: 0, preset: 'reset', game: 'ffm'
};

export async function loadBase(){
  const [b, sh, ai] = await Promise.all([
    fetch(FILES.cache.url).then(r => { if(!r.ok) throw new Error('Không tải được cache_res. Kiểm tra lại tên file!'); return r.arrayBuffer(); }),
    fetch(FILES.shader.url).then(r => { if(!r.ok) throw new Error('Không tải được shaders. Kiểm tra lại tên file!'); return r.arrayBuffer(); }),
    fetch(FILES.asset.url).then(r => { if(!r.ok) throw new Error('Không tải được assetindexer. Kiểm tra lại tên file!'); return r.arrayBuffer(); })
  ]);
  
  state.baseCache  = new Uint8Array(b);
  state.baseShader = new Uint8Array(sh);
  state.baseAsset  = new Uint8Array(ai);
  state.bones      = await fetch('data/bones.json').then(r => { 
    if(!r.ok) throw new Error('Không tìm thấy data/bones.json trên Github!'); 
    return r.json(); 
  });

  // Cảnh báo nếu file quá nhỏ (như file 63KB của bạn)
  if (state.baseCache.length < 100000) {
    console.warn("CẢNH BÁO: File cache_res quá nhỏ (" + state.baseCache.length + " bytes). Có thể không patch được!");
  }

  return state;
}

export function groupOf(name){
  for (const g of GROUPS) if (g.match(name)) return g.id;
  return 'arms';
}
export function patched(bone){
  const m = state.groups[groupOf(bone.name)] || 1;
  const cx = bone.cx + (groupOf(bone.name) === 'head' ? state.shift : 0);
  return { radius: bone.radius * m, height: bone.height * m, cx, cy: bone.cy, cz: bone.cz };
}
export const cm = m => (m * 100).toFixed(2) + ' cm';

export function buildCacheRes(){
  if (!state.baseCache) throw new Error('Chưa có dữ liệu file gốc');
  
  const out = new Uint8Array(state.baseCache);
  const dv = new DataView(out.buffer);
  let touched = 0;
  let skipped = 0;

  state.bones.forEach(b => {
    const p = patched(b);
    
    // Kiểm tra xem vị trí offset có vượt quá kích thước file thực tế không
    if (b.offRadius + 4 > out.length) {
      skipped++;
      return; 
    }
    
    dv.setFloat32(b.offRadius, p.radius, true);
    dv.setFloat32(b.offHeight, p.height, true);
    dv.setFloat32(b.offCenter, p.cx, true);
    touched++;
  });

  if (touched === 0) {
    throw new Error(`File cache_res của bạn quá nhỏ (chỉ ${state.baseCache.length} bytes). Không thể patch dữ liệu vào!`);
  }
  
  if (skipped > 0) {
    console.warn(`Đã bỏ qua ${skipped} bones vì vượt quá kích thước file.`);
  }

  return { bytes: out, touched };
}

export async function sha256(u8){
  try {
    const h = await crypto.subtle.digest('SHA-256', u8);
    return Array.from(new Uint8Array(h)).map(x=>x.toString(16).padStart(2,'0')).join('').slice(0,24) + '…';
  } catch { return '—'; }
}
