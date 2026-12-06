const STORAGE_STATE_KEY = 'tt-bgm-state';

const PLAYLIST = [
  {
    title: 'TrongTan BGM',
    artist: 'Chill · Lofi',
    src: 'bgm/np-bgm2.mp3',
    art: ''
  }
];

let idx = 0;
let audio, art, titleEl, artistEl, playBtn, prevBtn, nextBtn, closeBtn, seekEl, volEl, curEl, durEl, fab, dock;
let isDraggingSeek = false;
let rafId = null;

let state = {
  volume: 0.75,
  muted: false,
  loop: true,
  shuffle: false
};

function formatTime(sec) {
  if (!Number.isFinite(sec) || sec < 0) return '0:00';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${s < 10 ? '0' : ''}${s}`;
}

function saveState() {
  try {
    localStorage.setItem(STORAGE_STATE_KEY, JSON.stringify(state));
  } catch (e) {}
}

function loadState() {
  try {
    const savedIdx = parseInt(localStorage.getItem('tt-bgm-idx') || '0', 10);
    if (!Number.isNaN(savedIdx) && PLAYLIST.length) {
      idx = ((savedIdx % PLAYLIST.length) + PLAYLIST.length) % PLAYLIST.length;
    }
    const raw = localStorage.getItem(STORAGE_STATE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (typeof parsed.volume === 'number') state.volume = Math.min(1, Math.max(0, parsed.volume));
      if (typeof parsed.muted === 'boolean') state.muted = parsed.muted;
      if (typeof parsed.loop === 'boolean') state.loop = parsed.loop;
      if (typeof parsed.shuffle === 'boolean') state.shuffle = parsed.shuffle;
    }
  } catch (e) {}
}

function showDock(persist = true) {
  if (!dock || !fab) return;
  dock.hidden = false;
  fab.hidden = true;
  if (persist) {
    try { localStorage.setItem('tt-bgm-dock', '1'); } catch (e) {}
  }
}

function hideDock(persist = true) {
  if (!dock || !fab) return;
  dock.hidden = true;
  fab.hidden = false;
  if (persist) {
    try { localStorage.setItem('tt-bgm-dock', '0'); } catch (e) {}
  }
}

function syncPlayingUI(playing) {
  if (playBtn) playBtn.textContent = playing ? '⏸' : '▶';
  fab?.classList.toggle('is-playing', playing);
  dock?.classList.toggle('is-playing', playing);
  if (art) art.classList.toggle('is-spinning', playing);
}

function renderProgress() {
  if (!audio) return;
  const cur = audio.currentTime || 0;
  const dur = Number.isFinite(audio.duration) && audio.duration > 0 ? audio.duration : 0;

  if (curEl) curEl.textContent = formatTime(cur);
  if (durEl) durEl.textContent = formatTime(dur);

  if (seekEl && !isDraggingSeek) {
    const max = parseFloat(seekEl.max) || 100;
    seekEl.value = dur > 0 ? ((cur / dur) * max).toFixed(2) : 0;
  }
}

function startProgressLoop() {
  stopProgressLoop();
  const tick = () => {
    renderProgress();
    if (audio && !audio.paused && !audio.ended) {
      rafId = requestAnimationFrame(tick);
    }
  };
  rafId = requestAnimationFrame(tick);
}

function stopProgressLoop() {
  if (rafId !== null) {
    cancelAnimationFrame(rafId);
    rafId = null;
  }
}

function load(i, autoPlay = false) {
  if (!PLAYLIST.length || !audio) return;
  const nextIdx = ((i % PLAYLIST.length) + PLAYLIST.length) % PLAYLIST.length;
  const sameTrack = nextIdx === idx && audio.getAttribute('src') === PLAYLIST[nextIdx].src;
  idx = nextIdx;

  const t = PLAYLIST[idx];
  if (titleEl) titleEl.textContent = t.title;
  if (artistEl) artistEl.textContent = t.artist;
  if (art && t.art) {
    if (art.tagName === 'IMG') art.src = t.art;
    else art.style.backgroundImage = `url("${t.art}")`;
  }

  try { localStorage.setItem('tt-bgm-idx', String(idx)); } catch (e) {}

  if (!sameTrack) {
    audio.src = t.src;
    audio.load();
  }

  audio.loop = PLAYLIST.length === 1 && state.loop;
  renderProgress();

  if (autoPlay) {
    audio.play().catch(() => {});
  }
}

function togglePlay() {
  if (!audio) return;
  if (!audio.getAttribute('src')) load(idx, false);

  if (audio.paused) {
    audio.muted = false;
    state.muted = false;
    saveState();
    audio.play().then(() => {
      syncPlayingUI(true);
      showDock(true);
      startProgressLoop();
    }).catch(() => {
      window.__TT?.toast?.('Không phát được nhạc', true);
    });
  } else {
    audio.pause();
    syncPlayingUI(false);
    stopProgressLoop();
  }
}

function nextTrack(autoPlay = true) {
  if (!PLAYLIST.length) return;
  if (PLAYLIST.length === 1) {
    audio.currentTime = 0;
    if (autoPlay) audio.play().catch(() => {});
    return;
  }
  if (state.shuffle) {
    let next = idx;
    while (next === idx) next = Math.floor(Math.random() * PLAYLIST.length);
    load(next, autoPlay);
  } else {
    load(idx + 1, autoPlay);
  }
}

function prevTrack(autoPlay = true) {
  if (!PLAYLIST.length || !audio) return;
  if (audio.currentTime > 3 || PLAYLIST.length === 1) {
    audio.currentTime = 0;
    if (autoPlay && audio.paused) audio.play().catch(() => {});
    return;
  }
  load(idx - 1, autoPlay);
}

function bindSeekEvents() {
  if (!seekEl) return;

  const beginDrag = () => {
    isDraggingSeek = true;
  };

  const endDrag = () => {
    if (!isDraggingSeek) return;
    if (audio && Number.isFinite(audio.duration) && audio.duration > 0) {
      const max = parseFloat(seekEl.max) || 100;
      const ratio = Math.min(1, Math.max(0, parseFloat(seekEl.value) / max));
      audio.currentTime = ratio * audio.duration;
    }
    isDraggingSeek = false;
    renderProgress();
  };

  seekEl.addEventListener('pointerdown', beginDrag);
  seekEl.addEventListener('mousedown', beginDrag);
  seekEl.addEventListener('touchstart', beginDrag, { passive: true });

  seekEl.addEventListener('input', () => {
    if (!audio || !Number.isFinite(audio.duration) || audio.duration <= 0) return;
    const max = parseFloat(seekEl.max) || 100;
    const ratio = Math.min(1, Math.max(0, parseFloat(seekEl.value) / max));
    if (curEl) curEl.textContent = formatTime(ratio * audio.duration);
  });

  seekEl.addEventListener('change', endDrag);
  window.addEventListener('pointerup', endDrag);
  window.addEventListener('mouseup', endDrag);
  window.addEventListener('touchend', endDrag);
}

function setupAutoPlay() {
  if (!audio) return;

  const events = ['click', 'touchstart', 'keydown', 'scroll'];
  const cleanup = () => {
    events.forEach(evt => document.removeEventListener(evt, unlockOnInteraction));
  };

  const unlockOnInteraction = () => {
    audio.muted = false;
    state.muted = false;
    saveState();

    const p = audio.paused ? audio.play() : Promise.resolve();
    p.then(() => {
      showDock(true);
      syncPlayingUI(true);
      startProgressLoop();
      cleanup();
    }).catch(() => {});
  };

  audio.volume = state.volume;
  audio.muted = false;

  audio.play().then(() => {
    showDock(true);
    syncPlayingUI(true);
    startProgressLoop();
  }).catch(() => {
    audio.muted = true;
    audio.play().catch(() => {});
    events.forEach(evt => document.addEventListener(evt, unlockOnInteraction, { passive: true }));
  });
}

export function initMusic() {
  audio = document.getElementById('dt-md-audio');
  art = document.getElementById('dt-md-art');
  titleEl = document.getElementById('dt-md-title');
  artistEl = document.getElementById('dt-md-artist');
  playBtn = document.getElementById('dt-md-play');
  prevBtn = document.getElementById('dt-md-prev');
  nextBtn = document.getElementById('dt-md-next');
  closeBtn = document.getElementById('dt-md-close');
  seekEl = document.getElementById('dt-md-seek');
  volEl = document.getElementById('dt-md-vol');
  curEl = document.getElementById('dt-md-cur');
  durEl = document.getElementById('dt-md-dur');
  fab = document.getElementById('dt-music-fab');
  dock = document.getElementById('dt-music-dock');
  if (!audio || !fab || !dock) return;

  loadState();

  try {
    if (localStorage.getItem('tt-bgm-dock') === '1') {
      showDock(false);
    }
  } catch (e) {}

  if (volEl) volEl.value = state.volume;
  load(idx, false);
  bindSeekEvents();

  fab.addEventListener('click', () => {
    showDock(true);
    if (audio.paused) togglePlay();
  });

  playBtn?.addEventListener('click', togglePlay);
  prevBtn?.addEventListener('click', () => prevTrack(!audio.paused));
  nextBtn?.addEventListener('click', () => nextTrack(!audio.paused));
  closeBtn?.addEventListener('click', () => hideDock(true));

  volEl?.addEventListener('input', (e) => {
    const val = parseFloat(e.target.value);
    state.volume = Number.isFinite(val) ? Math.min(1, Math.max(0, val)) : 0.75;
    audio.volume = state.volume;
    audio.muted = state.volume === 0;
    state.muted = audio.muted;
    saveState();
  });

  audio.addEventListener('loadedmetadata', renderProgress);
  audio.addEventListener('durationchange', renderProgress);

  audio.addEventListener('play', () => {
    if (!audio.muted) {
      syncPlayingUI(true);
      showDock(true);
      startProgressLoop();
    }
  });

  audio.addEventListener('pause', () => {
    syncPlayingUI(false);
    stopProgressLoop();
    renderProgress();
  });

  audio.addEventListener('ended', () => {
    stopProgressLoop();
    if (PLAYLIST.length === 1) {
      if (state.loop) {
        audio.currentTime = 0;
        audio.play().catch(() => {});
      } else {
        syncPlayingUI(false);
      }
      return;
    }
    if (state.shuffle || idx < PLAYLIST.length - 1 || state.loop) {
      nextTrack(true);
    } else {
      syncPlayingUI(false);
    }
  });

  window.__TT_music = {
    togglePlay,
    nextTrack,
    prevTrack,
    loadTrack: (i, play = true) => load(i, play),
    isPlaying: () => !audio.paused && !audio.muted
  };

  setTimeout(setupAutoPlay, 100);
}
