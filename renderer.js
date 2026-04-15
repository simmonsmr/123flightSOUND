// ─── STATE ────────────────────────────────────────────────────────────────────
let currentAirline = null;
let audioBasePath   = '';

const layers  = new Map();   // btn → Audio  (toggle / loop tracks)
let current   = null;        // Audio for single-play track
let currentBtn = null;

const volumes = {};
const MIN_DEG = -135, MAX_DEG = 135;

// Blob-URL registry: key = `${airline}_${btnId}` → URL string
// Used to call URL.revokeObjectURL() when a custom file is replaced or reset.
const blobUrls = new Map();

// ─── AIRLINE CONFIG ───────────────────────────────────────────────────────────
const AIRLINES = {
  general: {
    name: 'General',
    audioPath: 'audio/general/',
  },
  indigo: {
    name: 'IndiGo · 6E',
    audioPath: 'audio/indigo/',
  }
};

// ─── VIEW SWITCHING ───────────────────────────────────────────────────────────
function launchBoard(airline) {
  currentAirline = airline;
  audioBasePath  = AIRLINES[airline].audioPath;

  document.body.classList.remove('airline-general', 'airline-locked');
  document.body.classList.add(airline === 'general' ? 'airline-general' : 'airline-locked');

  // Topbar logos
  document.getElementById('logo-general').style.display = airline === 'general' ? 'inline' : 'none';
  const indigoImg  = document.getElementById('logo-indigo');
  const indigoText = document.getElementById('logo-indigo-text');
  if (airline === 'indigo') {
    const ok = window.indigoLogoOk === true;
    indigoImg.style.display  = ok ? 'inline-block' : 'none';
    indigoText.style.display = ok ? 'none'         : 'inline';
  } else {
    indigoImg.style.display  = 'none';
    indigoText.style.display = 'none';
  }

  document.getElementById('footer-airline').textContent =
    `123flightSOUND · ${AIRLINES[airline].name} · © 2025`;

  document.getElementById('view-start').style.display = 'none';
  document.getElementById('view-board').style.display = 'flex';

  stopAll();
  setStatus('SYS READY · STANDBY', false);
  loadVolumes();
  initCustomFiles();
}

function goBack() {
  stopAll();
  document.getElementById('view-board').style.display = 'none';
  document.getElementById('view-start').style.display = 'flex';
  currentAirline = null;
}

// ─── AUDIO PATH ───────────────────────────────────────────────────────────────
function resolveFile(btn, filename) {
  const id = getBtnId(btn);
  if (id) {
    const custom = localStorage.getItem('lhpa_file_' + currentAirline + '_' + id);
    if (custom) return custom;
  }
  return audioBasePath + filename;
}

// ─── PLAYBACK ─────────────────────────────────────────────────────────────────
function toggleLayerBtn(btn) {
  const file = resolveFile(btn, btn.dataset.file);
  const loop = btn.dataset.loop === 'true';

  if (layers.has(btn)) {
    // ── Toggle OFF ──
    const audio = layers.get(btn);
    audio.pause();
    audio.currentTime = 0;
    layers.delete(btn);
    btn.classList.remove('playing', 'ambient-on');
    updateStatusFromState();
    return;
  }

  // ── Toggle ON ──
  const audio = new Audio(file);
  audio.loop   = loop;
  audio.volume = getBtnVol(btn);
  layers.set(btn, audio);
  btn.classList.add('playing');
  if (loop) btn.classList.add('ambient-on');

  audio.addEventListener('ended', () => {
    layers.delete(btn);
    btn.classList.remove('playing', 'ambient-on');
    updateStatusFromState();
  }, { once: true });

  audio.addEventListener('error', () => {
    layers.delete(btn);
    btn.classList.remove('playing', 'ambient-on');
    flashError(btn);
    setStatus('ERR · FILE NOT FOUND · ' + file.split('/').pop(), false);
  }, { once: true });

  audio.play().catch(() => {});
  updateStatusFromState();
}

function playBtn(btn) {
  const file = resolveFile(btn, btn.dataset.file);

  if (currentBtn === btn) {
    stopMain();
    updateStatusFromState();
    return;
  }

  stopMain();

  const audio = new Audio(file);
  audio.volume = getBtnVol(btn);
  current    = audio;
  currentBtn = btn;
  btn.classList.add('playing');
  setStatus('▶  ' + btn.querySelector('.btn-label').textContent.toUpperCase(), true);
  document.getElementById('prog').classList.add('on');

  const onProgress = () => {
    if (audio.duration) {
      document.getElementById('bar').style.width =
        (audio.currentTime / audio.duration * 100) + '%';
    }
  };

  const cleanup = () => {
    audio.removeEventListener('timeupdate', onProgress);
  };

  audio.addEventListener('timeupdate', onProgress);

  audio.addEventListener('ended', () => {
    cleanup();
    btn.classList.remove('playing');
    document.getElementById('prog').classList.remove('on');
    document.getElementById('bar').style.width = '0%';
    current    = null;
    currentBtn = null;
    updateStatusFromState();
  }, { once: true });

  audio.addEventListener('error', () => {
    cleanup();
    btn.classList.remove('playing');
    flashError(btn);
    setStatus('ERR · FILE NOT FOUND · ' + file.split('/').pop(), false);
    current    = null;
    currentBtn = null;
  }, { once: true });

  audio.play().catch(() => {});
}

// ─── ERROR FLASH ──────────────────────────────────────────────────────────────
function flashError(btn) {
  btn.classList.remove('error-flash');
  void btn.offsetWidth; // force reflow – restarts the animation
  btn.classList.add('error-flash');
  btn.addEventListener('animationend', () => btn.classList.remove('error-flash'), { once: true });
}

// ─── STATUS / STOP ────────────────────────────────────────────────────────────
function updateStatusFromState() {
  if (current) return;
  if (layers.size > 0)
    setStatus('LAYER ACTIVE · ' + layers.size + ' TRACK' + (layers.size > 1 ? 'S' : ''), true);
  else
    setStatus('SYS READY · STANDBY', false);
}

function stopMain() {
  if (current)    { current.pause(); current.currentTime = 0; current = null; }
  if (currentBtn) { currentBtn.classList.remove('playing'); currentBtn = null; }
  document.getElementById('prog').classList.remove('on');
  document.getElementById('bar').style.width = '0%';
}

function stopAll() {
  stopMain();
  layers.forEach((audio, btn) => {
    audio.pause();
    audio.currentTime = 0;
    btn.classList.remove('playing', 'ambient-on');
  });
  layers.clear();
  if (document.getElementById('statusText')) setStatus('SYS READY · STANDBY', false);
}

function setStatus(text, active) {
  const st  = document.getElementById('statusText');
  const dot = document.getElementById('dot');
  const sb  = document.getElementById('stopBtn');
  if (st)  st.textContent = text;
  if (dot) dot.className  = 'status-led' + (active ? ' active' : '');
  if (sb)  sb.className   = 'stop-btn'   + (active ? ' on'     : '');
}

// ─── KEYBOARD SHORTCUTS ───────────────────────────────────────────────────────
// One key per sound button. Escape = stop all.
const HOTKEYS = {
  'c': '[data-file="dingdong.mp3"]',
  'a': '[data-file="cabinambient.mp3"]',
  'b': '[data-file="Boarding_Music.mp3"]',
  'w': '[data-file="Welcome_Captain_.mp3"]',
  's': '[data-file="Safety_Video.mp3"]',
  'd': '[data-file="Captain_Prepare_Departure.mp3"]',
  'f': '[data-file="coffe.mp3"]',
  'p': '[data-file="Crew_SeatUpright.mp3"]',
  'x': '[data-file="Captain_Decent.mp3"]',
  'k': '[data-file="arrivalcrosscheck.mp3"]',
  'l': '[data-file="After_landing.mp3"]',
};

document.addEventListener('keydown', (e) => {
  const board = document.getElementById('view-board');
  if (!board || board.style.display === 'none') return;
  if (e.ctrlKey || e.metaKey || e.altKey)       return;

  if (e.key === 'Escape') { stopAll(); return; }

  const selector = HOTKEYS[e.key.toLowerCase()];
  if (!selector) return;
  const btn = document.querySelector('#view-board ' + selector);
  if (!btn) return;
  e.preventDefault();

  if (btn.dataset.handler === 'toggle') toggleLayerBtn(btn);
  else                                  playBtn(btn);
});

// ─── VOLUME ───────────────────────────────────────────────────────────────────
function getBtnId(btn) {
  const knob = btn.querySelector('.knob[data-key]');
  return knob ? knob.dataset.key : null;
}

function loadVolumes() {
  document.querySelectorAll('.knob[data-key]').forEach(knob => {
    const key  = knob.dataset.key;
    const saved = localStorage.getItem('lhpa_' + key);
    const vol   = saved !== null ? parseFloat(saved) : 1.0;
    volumes[key] = vol;
    updateKnobUI(knob, vol);
  });
}

function saveVolume(key, vol) {
  localStorage.setItem('lhpa_' + key, vol.toFixed(3));
}

function updateKnobUI(knob, vol) {
  const deg = MIN_DEG + vol * (MAX_DEG - MIN_DEG);
  knob.querySelector('.knob-dot').style.transform = `translateX(-50%) rotate(${deg}deg)`;
  const lbl = knob.closest('.knob-wrap')?.querySelector('.knob-val');
  if (lbl) lbl.textContent = Math.round(vol * 100) + '%';
}

function getKnobVol(knob) { return volumes[knob.dataset.key] ?? 1.0; }

function setKnobVol(knob, vol) {
  vol = Math.max(0, Math.min(1, vol));
  const key = knob.dataset.key;
  volumes[key] = vol;
  saveVolume(key, vol);
  updateKnobUI(knob, vol);
  const btn = knob.closest('.btn');
  if (btn && btn === currentBtn && current) current.volume = vol;
  if (btn && layers.has(btn))              layers.get(btn).volume = vol;
}

function getBtnVol(btn) {
  const knob = btn.querySelector('.knob[data-key]');
  return knob ? (volumes[knob.dataset.key] ?? 1.0) : 1.0;
}

document.addEventListener('wheel', e => {
  const knob = e.target.closest('.knob');
  if (!knob) return;
  e.preventDefault();
  setKnobVol(knob, getKnobVol(knob) + (e.deltaY < 0 ? 0.05 : -0.05));
}, { passive: false });

let dragging = null, dragStartY = 0, dragStartVol = 0;
document.addEventListener('mousedown', e => {
  const knob = e.target.closest('.knob');
  if (!knob) return;
  dragging = knob; dragStartY = e.clientY; dragStartVol = getKnobVol(knob);
  e.preventDefault();
});
document.addEventListener('mousemove', e => {
  if (!dragging) return;
  setKnobVol(dragging, dragStartVol + (dragStartY - e.clientY) / 120);
});
document.addEventListener('mouseup', () => { dragging = null; });

// ─── CUSTOM FILE LOADER ───────────────────────────────────────────────────────
const fileInput = document.createElement('input');
fileInput.type  = 'file';
fileInput.accept = 'audio/*';
fileInput.style.display = 'none';
document.body.appendChild(fileInput);

let pendingBtn = null;

function openFilePicker(e, btn) {
  e.stopPropagation();
  e.preventDefault();
  pendingBtn = btn;
  fileInput.value = '';
  fileInput.click();
}

fileInput.addEventListener('change', () => {
  const file = fileInput.files[0];
  if (!file || !pendingBtn) return;
  const id = getBtnId(pendingBtn);
  if (!id) return;

  const storageKey = 'lhpa_file_' + currentAirline + '_' + id;
  const blobKey    = currentAirline + '_' + id;

  // ── Revoke previous object URL to prevent memory leak ──
  _revokeCustomUrl(storageKey, blobKey);

  // ── Prefer native path (Electron) → localfile:// protocol ──
  let resolved;
  if (file.path && window.electronAPI) {
    resolved = window.electronAPI.toLocalFileURL(file.path);
    // No blob → nothing to track in blobUrls
  } else {
    resolved = URL.createObjectURL(file);
    blobUrls.set(blobKey, resolved); // track for later revocation
  }

  localStorage.setItem(storageKey, resolved);
  pendingBtn.classList.add('custom-file');
  showTooltip(pendingBtn, '✓ ' + file.name.substring(0, 24));
  pendingBtn = null;
});

function resetFile(e, btn) {
  e.stopPropagation();
  e.preventDefault();
  const id = getBtnId(btn);
  if (!id) return;

  const storageKey = 'lhpa_file_' + currentAirline + '_' + id;
  const blobKey    = currentAirline + '_' + id;

  _revokeCustomUrl(storageKey, blobKey);
  localStorage.removeItem(storageKey);
  btn.classList.remove('custom-file');
  showTooltip(btn, 'DEFAULT RESTORED');
}

/** Revoke a stored blob URL (if any) and remove it from both maps. */
function _revokeCustomUrl(storageKey, blobKey) {
  const stored = localStorage.getItem(storageKey);
  if (stored && stored.startsWith('blob:')) URL.revokeObjectURL(stored);
  if (blobUrls.has(blobKey)) {
    URL.revokeObjectURL(blobUrls.get(blobKey));
    blobUrls.delete(blobKey);
  }
}

function initCustomFiles() {
  document.querySelectorAll('.btn').forEach(btn => {
    const id = getBtnId(btn);
    if (!id) return;
    btn.classList.toggle(
      'custom-file',
      !!localStorage.getItem('lhpa_file_' + currentAirline + '_' + id)
    );
  });
}

// ─── TOOLTIP ─────────────────────────────────────────────────────────────────
const tooltip = document.createElement('div');
tooltip.className = 'load-tooltip';
document.body.appendChild(tooltip);
let tooltipTimer = null;

function showTooltip(btn, text) {
  const r = btn.getBoundingClientRect();
  tooltip.textContent  = text;
  tooltip.style.left   = r.left + 'px';
  tooltip.style.top    = (r.bottom + 4) + 'px';
  tooltip.classList.add('show');
  clearTimeout(tooltipTimer);
  tooltipTimer = setTimeout(() => tooltip.classList.remove('show'), 2000);
}

// ─── EVENT BINDING (replaces all inline onclick / oncontextmenu) ──────────────
document.addEventListener('DOMContentLoaded', () => {

  // Back button
  document.getElementById('backBtn')
    ?.addEventListener('click', goBack);

  // Stop button
  document.getElementById('stopBtn')
    ?.addEventListener('click', stopAll);

  // Pin / stay-on-top toggle
  document.getElementById('pinBtn')
    ?.addEventListener('click', async () => {
      const pinned = await window.electronAPI?.toggleAlwaysOnTop();
      const btn = document.getElementById('pinBtn');
      btn.classList.toggle('active', pinned);
      document.getElementById('pin-label').textContent = pinned ? 'Pinned' : 'Stay on top';
    });

  // Version badge → open changelog
  document.getElementById('version-badge')
    ?.addEventListener('click', () => window.electronAPI?.openChangelog());

  // Airline-select cards
  document.querySelectorAll('.airline-card[data-airline]').forEach(card => {
    card.addEventListener('click', () => launchBoard(card.dataset.airline));
  });

  // Sound buttons
  document.querySelectorAll('#view-board .btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      // Ignore clicks that originated on the knob or file-load icon
      if (e.target.closest('.btn-load') || e.target.closest('.knob-wrap')) return;
      if (btn.dataset.handler === 'toggle') toggleLayerBtn(btn);
      else                                  playBtn(btn);
    });
  });

  // File-load icons (click = pick file, right-click = reset to default)
  document.querySelectorAll('.btn-load').forEach(icon => {
    icon.addEventListener('click', (e) => {
      e.stopPropagation();
      openFilePicker(e, icon.closest('.btn'));
    });
    icon.addEventListener('contextmenu', (e) => {
      e.stopPropagation();
      resetFile(e, icon.closest('.btn'));
    });
  });
});
