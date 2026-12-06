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
let state = {
  volume: 0.75,
  muted: false,
  loop: true,
  shuffle: false,
  seeking: false
};

function formatTime(sec) {
  if (!Number.isFinite(sec) || sec < 0) return '0:00';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${s < 10 ? '0' : ''}${s}`;
}

function saveState() {
  try {
    localStorage.setItem(STORAGE_STATE_KEY, JSON.stringify({
      volume: state.volume,
      muted: state.muted,
      loop: state.loop,
      shuffle: state.shuffle
    }));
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

function syncProgressUI() {
  if (!audio) return;
  const cur = audio.currentTime || 0;
  const dur = Number.isFinite(audio.duration) ? audio.duration : 0;
  if (curEl) curEl.textContent = formatTime(cur);
  if (durEl) durEl.textContent = formatTime(dur);
  if (seekEl && !state.seeking) {
    seekEl.value = dur > 0 ? ((cur / dur) * 100).toFixed(2) : 0;
  }
}

function load(i, autoPlay = false) {
  if (!PLAYLIST.length || !audio) return;
  idx = ((i % PLAYLIST.length) + PLAYLIST.length) % PLAYLIST.length;
  const t = PLAYLIST[idx];

  audio.src = t.src;
  audio.load();

  if (titleEl) titleEl.textContent = t.title;
  if (artistEl) artistEl.textContent = t.artist;
  if (art && t.art) {
    if (art.tagName === 'IMG') art.src = t.art;
    else art.style.backgroundImage = `url("${t.art}")`;
  }

  try { localStorage.setItem('tt-bgm-idx', String(idx)); } catch (e) {}
  syncProgressUI();

  if (autoPlay) {
    audio.play().catch(() => {});
  }
}

function togglePlay() {
  if (!audio) return;
  if (!audio.src) load(idx, false);

  if (audio.paused) {
    audio.muted = false;
    state.muted = false;
    saveState();
    audio.play().then(() => {
      syncPlayingUI(true);
      showDock(true);
    }).catch(() => {
      window.__TT?.toast?.('Không phát được nhạc', true);
    });
  } else {
    audio.pause();
    syncPlayingUI(false);
  }
}

function nextTrack(autoPlay = true) {
  if (!PLAYLIST.length) return;
  if (state.shuffle && PLAYLIST.length > 1) {
    let next = idx;
    while (next === idx) {
      next = Math.floor(Math.random() * PLAYLIST.length);
    }
    load(next, autoPlay);
  } else {
    load(idx + 1, autoPlay);
  }
}

function prevTrack(autoPlay = true) {
  if (!PLAYLIST.length || !audio) return;
  if (audio.currentTime > 3) {
    audio.currentTime = 0;
    if (autoPlay && audio.paused) audio.play().catch(() => {});
    return;
  }
  load(idx - 1, autoPlay);
}

function setupAutoPlay() {
  if (!audio) return;

  const cleanup = () => {
    ['click', 'touchstart', 'keydown', 'scroll'].forEach(evt =>
      document.removeEventListener(evt, unlockOnInteraction)
    );
  };

  const unlockOnInteraction = () => {
    audio.muted = false;
    state.muted = false;
    saveState();

    if (audio.paused) {
      audio.play().then(() => {
        showDock(true);
        syncPlayingUI(true);
        cleanup();
      }).catch(() => {});
    } else {
      showDock(true);
      syncPlayingUI(true);
      cleanup();
    }
  };

  audio.volume = state.volume;
  audio.muted = false;

  // Thử phát có tiếng ngay khi vào web
  audio.play().then(() => {
    showDock(true);
    syncPlayingUI(true);
  }).catch(() => {
    // Nếu trình duyệt chặn autoplay có tiếng -> chạy ngầm muted, mở tiếng ngay khi có tương tác đầu tiên
    audio.muted = true;
    audio.play().catch(() => {});

    ['click', 'touchstart', 'keydown', 'scroll'].forEach(evt =>
      document.addEventListener(evt, unlockOnInteraction, { passive: true })
    );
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

  audio.volume = state.volume;
  audio.loop = state.loop && PLAYLIST.length === 1;
  if (volEl) volEl.value = state.volume;

  load(idx, false);

  fab.addEventListener('click', () => {
    showDock(true);
    if (audio.paused) togglePlay();
  });

  playBtn?.addEventListener('click', togglePlay);
  prevBtn?.addEventListener('click', () => prevTrack(!audio.paused));
  nextBtn?.addEventListener('click', () => nextTrack(!audio.paused));

  closeBtn?.addEventListener('click', () => {
    hideDock(true);
  });

  volEl?.addEventListener('input', (e) => {
    const val = parseFloat(e.target.value);
    state.volume = Number.isFinite(val) ? Math.min(1, Math.max(0, val)) : 0.75;
    audio.volume = state.volume;
    audio.muted = state.volume === 0;
    state.muted = audio.muted;
    saveState();
  });

  seekEl?.addEventListener('input', () => {
    state.seeking = true;
    const dur = Number.isFinite(audio.duration) ? audio.duration : 0;
    if (curEl && dur > 0) {
      curEl.textContent = formatTime((parseFloat(seekEl.value) / 100) * dur);
    }
  });

  seekEl?.addEventListener('change', () => {
    const dur = Number.isFinite(audio.duration) ? audio.duration : 0;
    if (dur > 0) {
      audio.currentTime = (parseFloat(seekEl.value) / 100) * dur;
    }
    state.seeking = false;
    syncProgressUI();
  });

  audio.addEventListener('ended', () => {
    if (state.loop && PLAYLIST.length === 1) {
      audio.currentTime = 0;
      audio.play().catch(() => {});
      return;
    }
    if (state.shuffle || idx < PLAYLIST.length - 1 || state.loop) {
      nextTrack(true);
    } else {
      syncPlayingUI(false);
    }
  });

  audio.addEventListener('play', () => {
    syncPlayingUI(!audio.muted);
    if (!audio.muted) showDock(true);
  });

  audio.addEventListener('pause', () => {
    syncPlayingUI(false);
  });

  audio.addEventListener('volumechange', () => {
    if (!audio.muted) {
      syncPlayingUI(!audio.paused);
      if (!audio.paused) showDock(true);
    }
  });

  audio.addEventListener('timeupdate', syncProgressUI);
  audio.addEventListener('loadedmetadata', syncProgressUI);

  window.__TT_music = {
    togglePlay,
    nextTrack,
    prevTrack,
    loadTrack: (i, play = true) => load(i, play),
    isPlaying: () => !audio.paused && !audio.muted
  };

  setTimeout(setupAutoPlay, 100);
}
