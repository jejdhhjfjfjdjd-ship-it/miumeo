import { state, GROUPS, groupOf, patched, cm } from './hitbox.js';

const $ = s => document.querySelector(s);
const $$ = s => Array.from(document.querySelectorAll(s));

const ANCHOR = {
  head: [[110, 56]], spine: [[110, 118]], hips: [[110, 166]],
  arms: [[68, 130], [152, 130]], legs: [[92, 262], [128, 262]], sniper: [[110, 306]]
};
const PS = { head:300, spine:300, hips:300, arms:320, legs:300, sniper:105 };

export function buildSliders(){
  const wrap = $('#sliders');
  if (!wrap) return;
  wrap.innerHTML = '';
  GROUPS.forEach(g => {
    const row = document.createElement('div');
    row.className = 'srow';
    row.innerHTML = `
      <label class="lbl"><span>${g.label} <em>${g.sub}</em></span><output id="out-${g.id}">×${state.groups[g.id].toFixed(2)}</output></label>
      <input class="rng" type="range" id="rng-${g.id}" min="0.6" max="3" step="0.05" value="${state.groups[g.id]}">
    `;
    wrap.appendChild(row);
    row.querySelector('input').addEventListener('input', ev => {
      state.groups[g.id] = parseFloat(ev.target.value);
      state.preset = '';
      $$('#presets .preset').forEach(b => b.classList.remove('on'));
      const out = $('#out-' + g.id);
      if (out) out.textContent = '×' + state.groups[g.id].toFixed(2);
      ev.target.style.setProperty('--p', ((ev.target.value-0.6)/2.4*100).toFixed(1)+'%');
      drawMannequin(); drawStats(); drawTable();
    });
  });
}

export function drawMannequin(){
  const svg = $('#mannequin');
  if (!svg || !state.bones.length) return;

  const defs = `<defs>
    <radialGradient id="gMint" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#3ee6b0" stop-opacity=".38"/>
      <stop offset="100%" stop-color="#3ee6b0" stop-opacity=".10"/>
    </radialGradient>
    <linearGradient id="gBody" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#12333a"/><stop offset="100%" stop-color="#0c1c20"/>
    </linearGradient>
  </defs>`;

  const sil = `
    <g stroke="#2a4a52" stroke-width="2" fill="url(#gBody)" opacity=".95">
      <circle cx="110" cy="54" r="26"/>
      <path d="M96 82 h28 l10 34 -8 46 h-32 l-8 -46 z"/>
      <path d="M96 86 L74 132 l-4 34" stroke-width="9" stroke-linecap="round" fill="none"/>
      <path d="M124 86 L146 132 l4 34" stroke-width="9" stroke-linecap="round" fill="none"/>
      <path d="M100 164 L92 250 l-2 42" stroke-width="12" stroke-linecap="round" fill="none"/>
      <path d="M120 164 L128 250 l2 42" stroke-width="12" stroke-linecap="round" fill="none"/>
    </g>`;

  let hits = '';
  GROUPS.forEach(g => {
    const bones = state.bones.filter(b => groupOf(b.name) === g.id);
    if (!bones.length) return;
    const r = Math.max(...bones.map(b => patched(b).radius));
    const h = Math.max(...bones.map(b => patched(b).height));
    const P = PS[g.id];
    const rx = Math.max(2, r * P), ry = Math.max(3, (h / 2) * P);
    (ANCHOR[g.id] || []).forEach(([x, y]) => {
      hits += `<ellipse cx="${x}" cy="${y}" rx="${rx.toFixed(1)}" ry="${ry.toFixed(1)}"
        fill="url(#gMint)" stroke="#3ee6b0" stroke-width="1.5" opacity=".95"/>`;
    });
  });

  const cross = `
    <g stroke="#3ee6b0" stroke-width="1" opacity=".35" stroke-dasharray="4 5">
      <line x1="110" y1="16" x2="110" y2="366"/>
      <line x1="22" y1="190" x2="198" y2="190"/>
    </g>`;

  svg.innerHTML = defs + cross + sil + hits +
    `<text x="110" y="374" text-anchor="middle" font-size="9" fill="#5d7d80" font-family="monospace">${state.bones.length} HITBOX · LIVE</text>`;
}

export function drawStats(){
  const ul = $('#stats');
  if (!ul) return;
  ul.innerHTML = '';
  GROUPS.forEach(g => {
    const bones = state.bones.filter(b => groupOf(b.name) === g.id);
    if (!bones.length) return;
    const cur = Math.max(...bones.map(b => patched(b).radius));
    const base = Math.max(...bones.map(b => b.radius));
    const pct = Math.round((cur / base - 1) * 100);
    const li = document.createElement('li');
    li.innerHTML = `<span>${g.label}</span><b>${cm(cur)}${pct ? ` <span style="color:var(--acc)">(+${pct}%)</span>` : ''}</b>`;
    ul.appendChild(li);
  });
  const li = document.createElement('li');
  li.innerHTML = `<span>Tổng hitbox</span><b>${state.bones.length}</b>`;
  ul.appendChild(li);
}

export function drawTable(){
  const tb = document.querySelector('#boneTable tbody');
  if (!tb) return;
  tb.innerHTML = '';
  state.bones.forEach(b => {
    const p = patched(b);
    const changed = Math.abs(p.radius - b.radius) > 1e-5;
    const tr = document.createElement('tr');
    tr.innerHTML = `<td>${b.name}</td>
      <td class="${changed ? 'chg' : ''}">${cm(p.radius)}</td>
      <td class="${changed ? 'chg' : ''}">${cm(p.height)}</td>`;
    tb.appendChild(tr);
  });
}
