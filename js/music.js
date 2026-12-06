const PLAYLIST = [
  { title:'TrongTan BGM', artist:'Chill · Lofi', src:'bgm/np-bgm2.mp3' }
];

let idx = 0;
let audio, art, titleEl, artistEl, playBtn, fab, dock;

function load(i){
  idx = (i + PLAYLIST.length) % PLAYLIST.length;
  const t = PLAYLIST[idx];
  if (!audio) return;
  audio.src = t.src;
  if (titleEl) titleEl.textContent = t.title;
  if (artistEl) artistEl.textContent = t.artist;
  try { localStorage.setItem('tt-bgm-idx', String(idx)); } catch(e){}
}

function togglePlay(){
  if (!audio) return;
  if (audio.paused){
    audio.play().then(()=>{
      if (playBtn) playBtn.textContent = '⏸';
      fab?.classList.add('is-playing');
    }).catch(()=>window.__TT?.toast?.('Không phát được nhạc', true));
  } else {
    audio.pause();
    if (playBtn) playBtn.textContent = '▶';
    fab?.classList.remove('is-playing');
  }
}

export function initMusic(){
  audio = document.getElementById('dt-md-audio');
  art = document.getElementById('dt-md-art');
  titleEl = document.getElementById('dt-md-title');
  artistEl = document.getElementById('dt-md-artist');
  playBtn = document.getElementById('dt-md-play');
  fab = document.getElementById('dt-music-fab');
  dock = document.getElementById('dt-music-dock');
  if (!audio || !fab || !dock) return;

  try {
    const saved = parseInt(localStorage.getItem('tt-bgm-idx')||'0',10);
    if (!isNaN(saved)) idx = saved;
    if (localStorage.getItem('tt-bgm-dock') === '1'){
      dock.hidden = false; fab.hidden = true;
    }
  } catch(e){}

  load(idx);

  fab.addEventListener('click', ()=>{
    dock.hidden = false; fab.hidden = true;
    try { localStorage.setItem('tt-bgm-dock','1'); } catch(e){}
    if (audio.paused) togglePlay();
  });
  playBtn?.addEventListener('click', togglePlay);
  document.getElementById('dt-md-close')?.addEventListener('click', ()=>{
    dock.hidden = true; fab.hidden = false;
    try { localStorage.setItem('tt-bgm-dock','0'); } catch(e){}
  });

  audio.addEventListener('ended', ()=>{ load(idx+1); audio.play().catch(()=>{}); });
  audio.addEventListener('play', ()=>{
    if (playBtn) playBtn.textContent = '⏸';
    fab.classList.add('is-playing');
  });
  audio.addEventListener('pause', ()=>{
    if (playBtn) playBtn.textContent = '▶';
    fab.classList.remove('is-playing');
  });

  window.__TT_music = { togglePlay, isPlaying: ()=>!audio.paused };
}
