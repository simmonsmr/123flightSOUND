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

// ─── LANGUAGE CONFIG ──────────────────────────────────────────────────────────
const LANGUAGES = {
  en:    { name: 'English',         audioPath: 'audio/en/',    flag: 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCA2MCAzMCI+CiAgPGRlZnM+CiAgICA8Y2xpcFBhdGggaWQ9ImNsIj48cmVjdCB3aWR0aD0iMzAiIGhlaWdodD0iMzAiLz48L2NsaXBQYXRoPgogICAgPGNsaXBQYXRoIGlkPSJjciI+PHJlY3QgeD0iMzAiIHdpZHRoPSIzMCIgaGVpZ2h0PSIzMCIvPjwvY2xpcFBhdGg+CiAgPC9kZWZzPgogIDxnIGNsaXAtcGF0aD0idXJsKCNjbCkiPgogICAgPHJlY3Qgd2lkdGg9IjYwIiBoZWlnaHQ9IjMwIiBmaWxsPSIjMDEyMTY5Ii8+CiAgICA8cGF0aCBkPSJNMCwwIEw2MCwzMCBNNjAsMCBMMCwzMCIgc3Ryb2tlPSIjZmZmIiBzdHJva2Utd2lkdGg9IjYiLz4KICAgIDxwYXRoIGQ9Ik0wLDAgTDYwLDMwIE02MCwwIEwwLDMwIiBzdHJva2U9IiNDODEwMkUiIHN0cm9rZS13aWR0aD0iNCIvPgogICAgPHBhdGggZD0iTTMwLDAgVjMwIE0wLDE1IEg2MCIgc3Ryb2tlPSIjZmZmIiBzdHJva2Utd2lkdGg9IjEwIi8+CiAgICA8cGF0aCBkPSJNMzAsMCBWMzAgTTAsMTUgSDYwIiBzdHJva2U9IiNDODEwMkUiIHN0cm9rZS13aWR0aD0iNiIvPgogIDwvZz4KICA8ZyBjbGlwLXBhdGg9InVybCgjY3IpIj4KICAgIDxyZWN0IHg9IjMwIiB3aWR0aD0iMzAiIGhlaWdodD0iMzAiIGZpbGw9IiNCMjIyMzQiLz4KICAgIDxyZWN0IHg9IjMwIiB5PSIyLjMwNzciIHdpZHRoPSIzMCIgaGVpZ2h0PSIyLjMwNzciIGZpbGw9IiNmZmYiLz4KICAgIDxyZWN0IHg9IjMwIiB5PSI2LjkyMzEiIHdpZHRoPSIzMCIgaGVpZ2h0PSIyLjMwNzciIGZpbGw9IiNmZmYiLz4KICAgIDxyZWN0IHg9IjMwIiB5PSIxMS41Mzg1IiB3aWR0aD0iMzAiIGhlaWdodD0iMi4zMDc3IiBmaWxsPSIjZmZmIi8+CiAgICA8cmVjdCB4PSIzMCIgeT0iMTYuMTUzOCIgd2lkdGg9IjMwIiBoZWlnaHQ9IjIuMzA3NyIgZmlsbD0iI2ZmZiIvPgogICAgPHJlY3QgeD0iMzAiIHk9IjIwLjc2OTIiIHdpZHRoPSIzMCIgaGVpZ2h0PSIyLjMwNzciIGZpbGw9IiNmZmYiLz4KICAgIDxyZWN0IHg9IjMwIiB5PSIyNS4zODQ2IiB3aWR0aD0iMzAiIGhlaWdodD0iMi4zMDc3IiBmaWxsPSIjZmZmIi8+CiAgICAKICAgIDxyZWN0IHg9IjMwIiB3aWR0aD0iMTYiIGhlaWdodD0iMTYuMTUzOCIgZmlsbD0iIzNDM0I2RSIvPgogICAgPGNpcmNsZSBjeD0iMzEuMzMiIGN5PSIwLjkwIiByPSIwLjYiIGZpbGw9IiNmZmYiLz4KICAgIDxjaXJjbGUgY3g9IjM0LjAwIiBjeT0iMC45MCIgcj0iMC42IiBmaWxsPSIjZmZmIi8+CiAgICA8Y2lyY2xlIGN4PSIzNi42NyIgY3k9IjAuOTAiIHI9IjAuNiIgZmlsbD0iI2ZmZiIvPgogICAgPGNpcmNsZSBjeD0iMzkuMzMiIGN5PSIwLjkwIiByPSIwLjYiIGZpbGw9IiNmZmYiLz4KICAgIDxjaXJjbGUgY3g9IjQyLjAwIiBjeT0iMC45MCIgcj0iMC42IiBmaWxsPSIjZmZmIi8+CiAgICA8Y2lyY2xlIGN4PSI0NC42NyIgY3k9IjAuOTAiIHI9IjAuNiIgZmlsbD0iI2ZmZiIvPgogICAgPGNpcmNsZSBjeD0iMzIuNjciIGN5PSIyLjY5IiByPSIwLjYiIGZpbGw9IiNmZmYiLz4KICAgIDxjaXJjbGUgY3g9IjM1LjMzIiBjeT0iMi42OSIgcj0iMC42IiBmaWxsPSIjZmZmIi8+CiAgICA8Y2lyY2xlIGN4PSIzOC4wMCIgY3k9IjIuNjkiIHI9IjAuNiIgZmlsbD0iI2ZmZiIvPgogICAgPGNpcmNsZSBjeD0iNDAuNjciIGN5PSIyLjY5IiByPSIwLjYiIGZpbGw9IiNmZmYiLz4KICAgIDxjaXJjbGUgY3g9IjQzLjMzIiBjeT0iMi42OSIgcj0iMC42IiBmaWxsPSIjZmZmIi8+CiAgICA8Y2lyY2xlIGN4PSIzMS4zMyIgY3k9IjQuNDkiIHI9IjAuNiIgZmlsbD0iI2ZmZiIvPgogICAgPGNpcmNsZSBjeD0iMzQuMDAiIGN5PSI0LjQ5IiByPSIwLjYiIGZpbGw9IiNmZmYiLz4KICAgIDxjaXJjbGUgY3g9IjM2LjY3IiBjeT0iNC40OSIgcj0iMC42IiBmaWxsPSIjZmZmIi8+CiAgICA8Y2lyY2xlIGN4PSIzOS4zMyIgY3k9IjQuNDkiIHI9IjAuNiIgZmlsbD0iI2ZmZiIvPgogICAgPGNpcmNsZSBjeD0iNDIuMDAiIGN5PSI0LjQ5IiByPSIwLjYiIGZpbGw9IiNmZmYiLz4KICAgIDxjaXJjbGUgY3g9IjQ0LjY3IiBjeT0iNC40OSIgcj0iMC42IiBmaWxsPSIjZmZmIi8+CiAgICA8Y2lyY2xlIGN4PSIzMi42NyIgY3k9IjYuMjgiIHI9IjAuNiIgZmlsbD0iI2ZmZiIvPgogICAgPGNpcmNsZSBjeD0iMzUuMzMiIGN5PSI2LjI4IiByPSIwLjYiIGZpbGw9IiNmZmYiLz4KICAgIDxjaXJjbGUgY3g9IjM4LjAwIiBjeT0iNi4yOCIgcj0iMC42IiBmaWxsPSIjZmZmIi8+CiAgICA8Y2lyY2xlIGN4PSI0MC42NyIgY3k9IjYuMjgiIHI9IjAuNiIgZmlsbD0iI2ZmZiIvPgogICAgPGNpcmNsZSBjeD0iNDMuMzMiIGN5PSI2LjI4IiByPSIwLjYiIGZpbGw9IiNmZmYiLz4KICAgIDxjaXJjbGUgY3g9IjMxLjMzIiBjeT0iOC4wOCIgcj0iMC42IiBmaWxsPSIjZmZmIi8+CiAgICA8Y2lyY2xlIGN4PSIzNC4wMCIgY3k9IjguMDgiIHI9IjAuNiIgZmlsbD0iI2ZmZiIvPgogICAgPGNpcmNsZSBjeD0iMzYuNjciIGN5PSI4LjA4IiByPSIwLjYiIGZpbGw9IiNmZmYiLz4KICAgIDxjaXJjbGUgY3g9IjM5LjMzIiBjeT0iOC4wOCIgcj0iMC42IiBmaWxsPSIjZmZmIi8+CiAgICA8Y2lyY2xlIGN4PSI0Mi4wMCIgY3k9IjguMDgiIHI9IjAuNiIgZmlsbD0iI2ZmZiIvPgogICAgPGNpcmNsZSBjeD0iNDQuNjciIGN5PSI4LjA4IiByPSIwLjYiIGZpbGw9IiNmZmYiLz4KICAgIDxjaXJjbGUgY3g9IjMyLjY3IiBjeT0iOS44NyIgcj0iMC42IiBmaWxsPSIjZmZmIi8+CiAgICA8Y2lyY2xlIGN4PSIzNS4zMyIgY3k9IjkuODciIHI9IjAuNiIgZmlsbD0iI2ZmZiIvPgogICAgPGNpcmNsZSBjeD0iMzguMDAiIGN5PSI5Ljg3IiByPSIwLjYiIGZpbGw9IiNmZmYiLz4KICAgIDxjaXJjbGUgY3g9IjQwLjY3IiBjeT0iOS44NyIgcj0iMC42IiBmaWxsPSIjZmZmIi8+CiAgICA8Y2lyY2xlIGN4PSI0My4zMyIgY3k9IjkuODciIHI9IjAuNiIgZmlsbD0iI2ZmZiIvPgogICAgPGNpcmNsZSBjeD0iMzEuMzMiIGN5PSIxMS42NyIgcj0iMC42IiBmaWxsPSIjZmZmIi8+CiAgICA8Y2lyY2xlIGN4PSIzNC4wMCIgY3k9IjExLjY3IiByPSIwLjYiIGZpbGw9IiNmZmYiLz4KICAgIDxjaXJjbGUgY3g9IjM2LjY3IiBjeT0iMTEuNjciIHI9IjAuNiIgZmlsbD0iI2ZmZiIvPgogICAgPGNpcmNsZSBjeD0iMzkuMzMiIGN5PSIxMS42NyIgcj0iMC42IiBmaWxsPSIjZmZmIi8+CiAgICA8Y2lyY2xlIGN4PSI0Mi4wMCIgY3k9IjExLjY3IiByPSIwLjYiIGZpbGw9IiNmZmYiLz4KICAgIDxjaXJjbGUgY3g9IjQ0LjY3IiBjeT0iMTEuNjciIHI9IjAuNiIgZmlsbD0iI2ZmZiIvPgogICAgPGNpcmNsZSBjeD0iMzIuNjciIGN5PSIxMy40NiIgcj0iMC42IiBmaWxsPSIjZmZmIi8+CiAgICA8Y2lyY2xlIGN4PSIzNS4zMyIgY3k9IjEzLjQ2IiByPSIwLjYiIGZpbGw9IiNmZmYiLz4KICAgIDxjaXJjbGUgY3g9IjM4LjAwIiBjeT0iMTMuNDYiIHI9IjAuNiIgZmlsbD0iI2ZmZiIvPgogICAgPGNpcmNsZSBjeD0iNDAuNjciIGN5PSIxMy40NiIgcj0iMC42IiBmaWxsPSIjZmZmIi8+CiAgICA8Y2lyY2xlIGN4PSI0My4zMyIgY3k9IjEzLjQ2IiByPSIwLjYiIGZpbGw9IiNmZmYiLz4KICAgIDxjaXJjbGUgY3g9IjMxLjMzIiBjeT0iMTUuMjYiIHI9IjAuNiIgZmlsbD0iI2ZmZiIvPgogICAgPGNpcmNsZSBjeD0iMzQuMDAiIGN5PSIxNS4yNiIgcj0iMC42IiBmaWxsPSIjZmZmIi8+CiAgICA8Y2lyY2xlIGN4PSIzNi42NyIgY3k9IjE1LjI2IiByPSIwLjYiIGZpbGw9IiNmZmYiLz4KICAgIDxjaXJjbGUgY3g9IjM5LjMzIiBjeT0iMTUuMjYiIHI9IjAuNiIgZmlsbD0iI2ZmZiIvPgogICAgPGNpcmNsZSBjeD0iNDIuMDAiIGN5PSIxNS4yNiIgcj0iMC42IiBmaWxsPSIjZmZmIi8+CiAgICA8Y2lyY2xlIGN4PSI0NC42NyIgY3k9IjE1LjI2IiByPSIwLjYiIGZpbGw9IiNmZmYiLz4KICAgIAogIDwvZz4KICA8bGluZSB4MT0iMzAiIHkxPSIwIiB4Mj0iMzAiIHkyPSIzMCIgc3Ryb2tlPSIjY2NjIiBzdHJva2Utd2lkdGg9IjAuNCIvPgo8L3N2Zz4=' },
  de:    { name: 'Deutsch',         audioPath: 'audio/de/',    flag: 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCA1IDMiPjxyZWN0IHdpZHRoPSI1IiBoZWlnaHQ9IjEiIGZpbGw9IiMwMDAiLz48cmVjdCB3aWR0aD0iNSIgaGVpZ2h0PSIxIiB5PSIxIiBmaWxsPSIjRDAwIi8+PHJlY3Qgd2lkdGg9IjUiIGhlaWdodD0iMSIgeT0iMiIgZmlsbD0iI0ZGQ0UwMCIvPjwvc3ZnPg==' },
  hindi: { name: 'Hindi',           audioPath: 'audio/hindi/', flag: 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCA5MDAgNjAwIj48cmVjdCB3aWR0aD0iOTAwIiBoZWlnaHQ9IjIwMCIgZmlsbD0iI0ZGOTkzMyIvPjxyZWN0IHdpZHRoPSI5MDAiIGhlaWdodD0iMjAwIiB5PSIyMDAiIGZpbGw9IiNmZmYiLz48cmVjdCB3aWR0aD0iOTAwIiBoZWlnaHQ9IjIwMCIgeT0iNDAwIiBmaWxsPSIjMTM4ODA4Ii8+PGNpcmNsZSBjeD0iNDUwIiBjeT0iMzAwIiByPSI3NSIgZmlsbD0ibm9uZSIgc3Ryb2tlPSIjMDAwMDgwIiBzdHJva2Utd2lkdGg9IjgiLz48Y2lyY2xlIGN4PSI0NTAiIGN5PSIzMDAiIHI9IjEyIiBmaWxsPSIjMDAwMDgwIi8+PGcgc3Ryb2tlPSIjMDAwMDgwIiBzdHJva2Utd2lkdGg9IjMiPjxsaW5lIHgxPSI0NjIuMCIgeTE9IjMwMC4wIiB4Mj0iNTI1LjAiIHkyPSIzMDAuMCIvPjxsaW5lIHgxPSI0NjEuNiIgeTE9IjMwMy4xIiB4Mj0iNTIyLjQiIHkyPSIzMTkuNCIvPjxsaW5lIHgxPSI0NjAuNCIgeTE9IjMwNi4wIiB4Mj0iNTE1LjAiIHkyPSIzMzcuNSIvPjxsaW5lIHgxPSI0NTguNSIgeTE9IjMwOC41IiB4Mj0iNTAzLjAiIHkyPSIzNTMuMCIvPjxsaW5lIHgxPSI0NTYuMCIgeTE9IjMxMC40IiB4Mj0iNDg3LjUiIHkyPSIzNjUuMCIvPjxsaW5lIHgxPSI0NTMuMSIgeTE9IjMxMS42IiB4Mj0iNDY5LjQiIHkyPSIzNzIuNCIvPjxsaW5lIHgxPSI0NTAuMCIgeTE9IjMxMi4wIiB4Mj0iNDUwLjAiIHkyPSIzNzUuMCIvPjxsaW5lIHgxPSI0NDYuOSIgeTE9IjMxMS42IiB4Mj0iNDMwLjYiIHkyPSIzNzIuNCIvPjxsaW5lIHgxPSI0NDQuMCIgeTE9IjMxMC40IiB4Mj0iNDEyLjUiIHkyPSIzNjUuMCIvPjxsaW5lIHgxPSI0NDEuNSIgeTE9IjMwOC41IiB4Mj0iMzk3LjAiIHkyPSIzNTMuMCIvPjxsaW5lIHgxPSI0MzkuNiIgeTE9IjMwNi4wIiB4Mj0iMzg1LjAiIHkyPSIzMzcuNSIvPjxsaW5lIHgxPSI0MzguNCIgeTE9IjMwMy4xIiB4Mj0iMzc3LjYiIHkyPSIzMTkuNCIvPjxsaW5lIHgxPSI0MzguMCIgeTE9IjMwMC4wIiB4Mj0iMzc1LjAiIHkyPSIzMDAuMCIvPjxsaW5lIHgxPSI0MzguNCIgeTE9IjI5Ni45IiB4Mj0iMzc3LjYiIHkyPSIyODAuNiIvPjxsaW5lIHgxPSI0MzkuNiIgeTE9IjI5NC4wIiB4Mj0iMzg1LjAiIHkyPSIyNjIuNSIvPjxsaW5lIHgxPSI0NDEuNSIgeTE9IjI5MS41IiB4Mj0iMzk3LjAiIHkyPSIyNDcuMCIvPjxsaW5lIHgxPSI0NDQuMCIgeTE9IjI4OS42IiB4Mj0iNDEyLjUiIHkyPSIyMzUuMCIvPjxsaW5lIHgxPSI0NDYuOSIgeTE9IjI4OC40IiB4Mj0iNDMwLjYiIHkyPSIyMjcuNiIvPjxsaW5lIHgxPSI0NTAuMCIgeTE9IjI4OC4wIiB4Mj0iNDUwLjAiIHkyPSIyMjUuMCIvPjxsaW5lIHgxPSI0NTMuMSIgeTE9IjI4OC40IiB4Mj0iNDY5LjQiIHkyPSIyMjcuNiIvPjxsaW5lIHgxPSI0NTYuMCIgeTE9IjI4OS42IiB4Mj0iNDg3LjUiIHkyPSIyMzUuMCIvPjxsaW5lIHgxPSI0NTguNSIgeTE9IjI5MS41IiB4Mj0iNTAzLjAiIHkyPSIyNDcuMCIvPjxsaW5lIHgxPSI0NjAuNCIgeTE9IjI5NC4wIiB4Mj0iNTE1LjAiIHkyPSIyNjIuNSIvPjxsaW5lIHgxPSI0NjEuNiIgeTE9IjI5Ni45IiB4Mj0iNTIyLjQiIHkyPSIyODAuNiIvPjwvZz48L3N2Zz4=' },
  hawai: { name: 'ʻŌlelo Hawaiʻi',  audioPath: 'audio/hawai/', flag: null, flagEmoji: '🌺' },
};

// ─── VIEW SWITCHING ───────────────────────────────────────────────────────────
function launchBoard(airline) {
  currentAirline = airline;
  audioBasePath  = LANGUAGES[airline].audioPath;

  document.body.classList.remove('airline-general', 'airline-locked');
  document.body.classList.add('airline-general'); // custom files enabled for all language profiles

  // Topbar language display
  const langDisplay = document.getElementById('lang-display');
  const langFlag    = document.getElementById('lang-flag');
  const langName    = document.getElementById('lang-name');
  if (langDisplay) {
    const lang = LANGUAGES[airline];
    if (lang.flag) {
      langFlag.innerHTML = `<img src="${lang.flag}" style="height:18px;border-radius:2px;display:block;">`;
    } else {
      langFlag.textContent = lang.flagEmoji || '';
    }
    langName.textContent = lang.name;
    langDisplay.style.display = 'flex';
  }

  document.getElementById('footer-airline').textContent =
    `123flightSOUND · ${LANGUAGES[airline].name} · © 2025`;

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
  const langDisplay = document.getElementById('lang-display');
  if (langDisplay) langDisplay.style.display = 'none';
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

// ─── SMOOTH AMBIENT LOOP (Web Audio crossfade – eliminates MP3 loop seam) ────
// Two BufferSource instances overlap by `xfade` seconds. When one is fading
// out, the next is already fading in, so there's no gap or click at the seam.
class SmoothLoop {
  constructor(url, initialVolume) {
    const AC = window.AudioContext || window.webkitAudioContext;
    this.ctx     = new AC();
    this.master  = this.ctx.createGain();
    this.master.gain.value = initialVolume;
    this.master.connect(this.ctx.destination);
    this.url     = url;
    this.buffer  = null;
    this.stopped = false;
    this.xfade   = 2.0;
    this.active  = new Set();
    this.timer   = null;
  }

  async start() {
    const resp = await fetch(this.url);
    const arr  = await resp.arrayBuffer();
    this.buffer = await this.ctx.decodeAudioData(arr);
    // Clamp xfade to something sane relative to file length
    this.xfade = Math.min(this.xfade, Math.max(0.3, this.buffer.duration / 4));
    if (this.stopped) return;
    this._schedule(this.ctx.currentTime, true);
  }

  _schedule(when, first) {
    if (this.stopped || !this.buffer) return;
    const src = this.ctx.createBufferSource();
    src.buffer = this.buffer;
    const g = this.ctx.createGain();
    src.connect(g).connect(this.master);
    const dur = this.buffer.duration;

    if (first) {
      g.gain.setValueAtTime(1, when);
    } else {
      g.gain.setValueAtTime(0, when);
      g.gain.linearRampToValueAtTime(1, when + this.xfade);
    }
    const fadeOutStart = when + dur - this.xfade;
    g.gain.setValueAtTime(1, fadeOutStart);
    g.gain.linearRampToValueAtTime(0, when + dur);
    src.start(when);
    src.stop(when + dur + 0.05);
    src.onended = () => {
      try { src.disconnect(); g.disconnect(); } catch (_) {}
      this.active.delete(src);
    };
    this.active.add(src);

    const msUntilOverlap = Math.max(0, (fadeOutStart - this.ctx.currentTime) * 1000);
    clearTimeout(this.timer);
    this.timer = setTimeout(() => {
      if (!this.stopped) this._schedule(fadeOutStart, false);
    }, msUntilOverlap);
  }

  setVolume(v) {
    const t = this.ctx.currentTime;
    this.master.gain.cancelScheduledValues(t);
    this.master.gain.setTargetAtTime(v, t, 0.05);
  }

  stop() {
    this.stopped = true;
    clearTimeout(this.timer);
    const t = this.ctx.currentTime;
    this.master.gain.cancelScheduledValues(t);
    this.master.gain.setValueAtTime(this.master.gain.value, t);
    this.master.gain.linearRampToValueAtTime(0, t + 0.25);
    setTimeout(() => {
      this.active.forEach(s => { try { s.stop(); s.disconnect(); } catch (_) {} });
      this.active.clear();
      try { this.ctx.close(); } catch (_) {}
    }, 350);
  }
}

let ambientLoopPlayer = null;

async function toggleAmbientLoop(btn, file) {
  // Toggle OFF
  if (ambientLoopPlayer) {
    ambientLoopPlayer.stop();
    ambientLoopPlayer = null;
    layers.delete(btn);
    btn.classList.remove('playing', 'ambient-on');
    updateStatusFromState();
    return;
  }
  // Toggle ON
  const vol = getBtnVol(btn);
  const player = new SmoothLoop(file, vol);
  ambientLoopPlayer = player;

  // Proxy so existing code (volume knob, stopAll) keeps working
  const proxy = {
    _smooth: true,
    get volume() { return player.master.gain.value; },
    set volume(v) { player.setVolume(v); },
    pause() {
      if (ambientLoopPlayer === player) {
        player.stop();
        ambientLoopPlayer = null;
      }
    },
    play() { return Promise.resolve(); },
    set currentTime(_) {},
  };
  layers.set(btn, proxy);
  btn.classList.add('playing', 'ambient-on');
  updateStatusFromState();

  try {
    await player.start();
  } catch (e) {
    // Decode / fetch failed – roll back cleanly
    if (ambientLoopPlayer === player) {
      player.stop();
      ambientLoopPlayer = null;
      layers.delete(btn);
      btn.classList.remove('playing', 'ambient-on');
      flashError(btn);
      setStatus('ERR · AMBIENT DECODE', false);
      updateStatusFromState();
    }
  }
}

// ─── PLAYBACK ─────────────────────────────────────────────────────────────────
function toggleLayerBtn(btn) {
  const file = resolveFile(btn, btn.dataset.file);
  const loop = btn.dataset.loop === 'true';

  // Cabin Ambient (002.mp3) uses a Web-Audio crossfade loop to eliminate the
  // MP3 encoder-padding gap at the loop seam. All other loops use <audio loop>.
  if (btn.dataset.file === '002.mp3') {
    return toggleAmbientLoop(btn, file);
  }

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
  'c': '[data-file="001.mp3"]',
  'a': '[data-file="002.mp3"]',
  'b': '[data-file="003.mp3"]',
  'w': '[data-file="004.mp3"]',
  's': '[data-file="005.mp3"]',
  'd': '[data-file="006.mp3"]',
  'f': '[data-file="007.mp3"]',
  'p': '[data-file="008.mp3"]',
  'x': '[data-file="009.mp3"]',
  'k': '[data-file="010.mp3"]',
  'l': '[data-file="011.mp3"]',
};

document.addEventListener('keydown', (e) => {
  const board = document.getElementById('view-board');
  if (!board || board.style.display === 'none') return;
  if (e.ctrlKey || e.metaKey || e.altKey)       return;

  // Disable hotkeys while feedback form is open
  const overlay = document.getElementById('feedback-overlay');
  if (overlay && overlay.style.display !== 'none') return;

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


// ═══════════════════════════════════════════════════════════════════════════════
// SIMCONNECT + AUTO-PLAY  (V4.0 – cue-based engine)
// ═══════════════════════════════════════════════════════════════════════════════
//
//  Two-layer architecture:
//    1. PHASE DETECTOR   — reads SimConnect data, emits phase-enter + touchdown
//    2. CUE SEQUENCER    — fires cues on triggers; PAs are serialized through a
//                          single queue (never two PAs at once)
//
//  Triggers:
//    'autoplay'                  — fires once when user toggles Autoplay ON
//    'phase:<PHASE>'             — fires when flight phase changes to <PHASE>
//    'event:<name>'              — fires when an internal event is emitted
//    'touchdown'                 — fires on onGround false→true edge
//
//  Phases (ICAO / airline ops):
//    BOARDING → TAXI_OUT → TAKEOFF → CLIMB → CRUISE → DESCENT
//             → APPROACH → ROLLOUT → TAXI_IN → ARRIVAL
//

// ─── FLIGHT PHASES ───────────────────────────────────────────────────────────
const FLIGHT_PHASE = {
  BOARDING: 'BOARDING',
  TAXI_OUT: 'TAXI OUT',
  TAKEOFF:  'TAKEOFF',
  CLIMB:    'CLIMB',
  CRUISE:   'CRUISE',
  DESCENT:  'DESCENT',
  APPROACH: 'APPROACH',
  ROLLOUT:  'ROLLOUT',
  TAXI_IN:  'TAXI IN',
  ARRIVAL:  'ARRIVAL',
};

const PHASE_ORDER = [
  FLIGHT_PHASE.BOARDING,
  FLIGHT_PHASE.TAXI_OUT,
  FLIGHT_PHASE.TAKEOFF,
  FLIGHT_PHASE.CLIMB,
  FLIGHT_PHASE.CRUISE,
  FLIGHT_PHASE.DESCENT,
  FLIGHT_PHASE.APPROACH,
  FLIGHT_PHASE.ROLLOUT,
  FLIGHT_PHASE.TAXI_IN,
  FLIGHT_PHASE.ARRIVAL,
];

function phaseIndex(p) { return PHASE_ORDER.indexOf(p); }

// ─── AUDIO FILE MAP ──────────────────────────────────────────────────────────
const F = {
  INTERCOM:        '001.mp3',
  AMBIENT:         '002.mp3',
  BOARDING_MUSIC:  '003.mp3',
  WELCOME:         '004.mp3',
  SAFETY:          '005.mp3',
  DEPARTURE:       '006.mp3',
  COFFEE:          '007.mp3',
  PREPARE_LANDING: '008.mp3',
  CAPTAIN_DESCENT: '009.mp3',
  ARRIVAL_CHIME:   '010.mp3',
  AFTER_LANDING:   '011.mp3',
};

// ─── CUE DEFINITIONS ─────────────────────────────────────────────────────────
//   action: 'loop_start' | 'loop_stop' | 'pa'
//   PA flags:
//     duckMusic      — duck boarding music to 5% before intercom/PA starts
//     unduckAfter    — fade boarding music back up after PA ends
//     stopMusicAfter — hard-stop boarding music after PA ends
//     noIntercom     — skip intercom chime before PA (only Arrival Crosscheck)
//     emitAfter      — emit event:<name> after PA ends
//     requirePhase   — only fire if autoplay was started in this phase
//
const CUES = [
  // ── Autoplay start (Cabin Ambient always; gate sequence only if BOARDING) ─
  { id:'c_ambient',          trigger:'autoplay',             delay:     0, action:'loop_start', file: F.AMBIENT        },
  { id:'c_board_music',      trigger:'autoplay',             delay: 15000, action:'loop_start', file: F.BOARDING_MUSIC, requirePhase: FLIGHT_PHASE.BOARDING },
  { id:'c_welcome',          trigger:'autoplay',             delay: 25000, action:'pa',         file: F.WELCOME,        duckMusic: true, unduckAfter: true,  emitAfter: 'welcome_ended',        requirePhase: FLIGHT_PHASE.BOARDING },
  { id:'c_departure',        trigger:'event:welcome_ended',  delay: 25000, action:'pa',         file: F.DEPARTURE,      duckMusic: true, stopMusicAfter: true, emitAfter: 'departure_ended'                                          },

  // ── Phase-driven cues ────────────────────────────────────────────────────
  { id:'c_safety',           trigger:'phase:TAXI OUT',       delay: 10000, action:'pa',         file: F.SAFETY          },
  { id:'c_coffee',           trigger:'phase:CRUISE',         delay: 30000, action:'pa',         file: F.COFFEE          },
  { id:'c_captain_descent',  trigger:'phase:DESCENT',        delay: 15000, action:'pa',         file: F.CAPTAIN_DESCENT },
  { id:'c_prepare_landing',  trigger:'phase:APPROACH',       delay:  5000, action:'pa',         file: F.PREPARE_LANDING },
  { id:'c_crosscheck',       trigger:'touchdown',            delay:  6000, action:'pa',         file: F.ARRIVAL_CHIME,  noIntercom: true                                                       },
  { id:'c_after_landing',    trigger:'phase:TAXI IN',        delay:  5000, action:'pa',         file: F.AFTER_LANDING,  emitAfter: 'after_landing_ended'                                      },
  // Boarding-music restart is handled by checkBoardingRestart() — it requires
  // BOTH 'after_landing_ended' emitted AND phase === ARRIVAL (aircraft parked).
];

// ─── STATE ───────────────────────────────────────────────────────────────────
let autoPlayActive        = false;
let currentFlightPhase    = FLIGHT_PHASE.BOARDING;
let autoplayStartPhase    = FLIGHT_PHASE.BOARDING;
let firedCueIds           = new Set();
let firedEvents           = new Set();
let pendingTimers         = new Set();
let paQueue               = [];
let paPlaying             = null;
let lastOnGround          = true;
let firstSimDataReceived  = false;

const HYSTERESIS_COUNT = 3;
let hysteresisBuf = [];

// ─── HELPER: button lookup ───────────────────────────────────────────────────
function _btnFor(file) { return document.querySelector('#view-board [data-file="' + file + '"]'); }

// ─── BOARDING MUSIC DUCK / STOP ──────────────────────────────────────────────
const DUCK_FACTOR = 0.05;
let fadeTimer = null;

function fadeAudioTo(audio, target, durationMs) {
  clearInterval(fadeTimer);
  const stepMs = 50;
  const steps  = Math.max(1, Math.round(durationMs / stepMs));
  const start  = audio.volume;
  let i = 0;
  fadeTimer = setInterval(() => {
    i++;
    const v = start + (target - start) * (i / steps);
    audio.volume = Math.max(0, Math.min(1, v));
    if (i >= steps) { clearInterval(fadeTimer); audio.volume = Math.max(0, Math.min(1, target)); }
  }, stepMs);
}

function duckBoardingMusic() {
  const btn = _btnFor(F.BOARDING_MUSIC);
  if (!btn || !layers.has(btn)) return;
  fadeAudioTo(layers.get(btn), getBtnVol(btn) * DUCK_FACTOR, 1200);
}

function unduckBoardingMusic() {
  const btn = _btnFor(F.BOARDING_MUSIC);
  if (!btn || !layers.has(btn)) return;
  fadeAudioTo(layers.get(btn), getBtnVol(btn), 1500);
}

function stopBoardingMusic() {
  clearInterval(fadeTimer);
  const btn = _btnFor(F.BOARDING_MUSIC);
  if (btn && layers.has(btn)) toggleLayerBtn(btn);
}

function startLoop(file) {
  const btn = _btnFor(file);
  if (btn && !layers.has(btn)) toggleLayerBtn(btn);
}

function stopLoop(file) {
  const btn = _btnFor(file);
  if (btn && layers.has(btn)) toggleLayerBtn(btn);
}

// ─── INTERCOM CHIME (played before every PA except Arrival Crosscheck) ───────
function playIntercomThen(cb) {
  const btn = _btnFor(F.INTERCOM);
  if (!btn) { cb(); return; }
  const file  = resolveFile(btn, F.INTERCOM);
  const audio = new Audio(file);
  audio.volume = getBtnVol(btn);
  audio.addEventListener('ended', cb, { once: true });
  audio.addEventListener('error', cb, { once: true });
  audio.play().catch(cb);
}

function waitForPAEnd(btn, cb) {
  const iv = setInterval(() => {
    if (!autoPlayActive) { clearInterval(iv); return; }
    if (currentBtn !== btn) { clearInterval(iv); cb(); }
  }, 200);
}

// ─── CUE RUNNER ──────────────────────────────────────────────────────────────
function fireCue(cue) {
  if (!autoPlayActive) return;
  if (firedCueIds.has(cue.id)) return;
  if (cue.requirePhase && autoplayStartPhase !== cue.requirePhase) {
    firedCueIds.add(cue.id); // block permanently for this run
    return;
  }
  firedCueIds.add(cue.id);
  const t = setTimeout(() => {
    pendingTimers.delete(t);
    if (!autoPlayActive) return;
    runCueAction(cue);
  }, cue.delay);
  pendingTimers.add(t);
}

function runCueAction(cue) {
  if (cue.action === 'loop_start') { startLoop(cue.file); return; }
  if (cue.action === 'loop_stop')  { stopLoop(cue.file);  return; }
  if (cue.action === 'pa')         { paQueue.push(cue); processPAQueue(); }
}

function processPAQueue() {
  if (!autoPlayActive) { paQueue = []; paPlaying = null; return; }
  if (paPlaying) return;
  const cue = paQueue.shift();
  if (!cue) return;
  paPlaying = cue;

  const btn = _btnFor(cue.file);
  if (!btn) { paPlaying = null; processPAQueue(); return; }

  const afterPA = () => {
    if (cue.unduckAfter)    unduckBoardingMusic();
    if (cue.stopMusicAfter) stopBoardingMusic();
    if (cue.emitAfter)      emitEvent(cue.emitAfter);
    paPlaying = null;
    processPAQueue();
  };

  if (cue.duckMusic) duckBoardingMusic();

  const startPA = () => {
    playBtn(btn);
    waitForPAEnd(btn, afterPA);
  };

  if (cue.noIntercom) startPA();
  else                playIntercomThen(startPA);
}

// ─── EVENT EMITTERS ──────────────────────────────────────────────────────────
function emitEvent(name) {
  if (firedEvents.has(name)) return;
  firedEvents.add(name);
  CUES.filter(c => c.trigger === 'event:' + name).forEach(fireCue);
  if (name === 'after_landing_ended') checkBoardingRestart();
}

function emitPhase(phase) {
  CUES.filter(c => c.trigger === 'phase:' + phase).forEach(fireCue);
}

function emitAutoplayStart() {
  CUES.filter(c => c.trigger === 'autoplay').forEach(fireCue);
}

function emitTouchdown() {
  CUES.filter(c => c.trigger === 'touchdown').forEach(fireCue);
}

// ─── PHASE DETECTOR ──────────────────────────────────────────────────────────
function detectRawPhase(d) {
  const { onGround, airspeed, altAboveGround, verticalSpeed, gearDown } = d;
  // Ground-phase decisions use GROUND VELOCITY (wind-independent).
  // Fallback to airspeed if groundSpeed is not provided (older main.js).
  const gs = (typeof d.groundSpeed === 'number') ? d.groundSpeed : airspeed;
  const curIdx = phaseIndex(currentFlightPhase);

  if (onGround) {
    // < 1 kt = truly parked. Pushback (2–4 kt) correctly reads as TAXI.
    if (gs < 1) {
      return curIdx >= phaseIndex(FLIGHT_PHASE.ROLLOUT) ? FLIGHT_PHASE.ARRIVAL : FLIGHT_PHASE.BOARDING;
    }
    if (gs < 40) {
      return curIdx >= phaseIndex(FLIGHT_PHASE.ROLLOUT) ? FLIGHT_PHASE.TAXI_IN : FLIGHT_PHASE.TAXI_OUT;
    }
    // gs >= 40 kt on ground
    return curIdx >= phaseIndex(FLIGHT_PHASE.APPROACH) ? FLIGHT_PHASE.ROLLOUT : FLIGHT_PHASE.TAKEOFF;
  }
  // airborne
  if (altAboveGround < 2500 && gearDown && curIdx >= phaseIndex(FLIGHT_PHASE.DESCENT)) {
    return FLIGHT_PHASE.APPROACH;
  }
  if (verticalSpeed < -500 && curIdx >= phaseIndex(FLIGHT_PHASE.CRUISE)) {
    return FLIGHT_PHASE.DESCENT;
  }
  if (altAboveGround >= 5000 && Math.abs(verticalSpeed) <= 800) {
    return FLIGHT_PHASE.CRUISE;
  }
  return FLIGHT_PHASE.CLIMB;
}

function stablePhase(raw) {
  hysteresisBuf.push(raw);
  if (hysteresisBuf.length > HYSTERESIS_COUNT) hysteresisBuf.shift();
  if (hysteresisBuf.length < HYSTERESIS_COUNT) return currentFlightPhase;
  if (hysteresisBuf.every(p => p === raw)) return raw;
  return currentFlightPhase;
}

function handlePhaseChange(newPhase) {
  if (newPhase === currentFlightPhase) return;
  if (phaseIndex(newPhase) < phaseIndex(currentFlightPhase)) return; // forward only
  currentFlightPhase = newPhase;
  updateSimPhaseDisplay(newPhase);
  updateAutoPlayPhaseHighlight(newPhase);
  if (autoPlayActive) emitPhase(newPhase);

  // Parked at gate after flight → restart boarding music (if After-Landing PA already ended)
  if (newPhase === FLIGHT_PHASE.ARRIVAL) {
    checkBoardingRestart();
    armArrivalReset();
  }
}

// ─── ARRIVAL → BOARDING AUTO-RESET ───────────────────────────────────────────
// After the flight ends and the aircraft sits parked for 30 s, reset the
// displayed phase to BOARDING so the UI is ready for the next flight.
// Cue state is NOT cleared — to re-arm the gate sequence, user toggles Autoplay.
let arrivalResetTimer = null;

function armArrivalReset() {
  clearTimeout(arrivalResetTimer);
  arrivalResetTimer = setTimeout(() => {
    arrivalResetTimer = null;
    if (currentFlightPhase !== FLIGHT_PHASE.ARRIVAL) return;
    currentFlightPhase = FLIGHT_PHASE.BOARDING;
    hysteresisBuf = [];
    updateSimPhaseDisplay(FLIGHT_PHASE.BOARDING);
    updateAutoPlayPhaseHighlight(FLIGHT_PHASE.BOARDING);
  }, 15000);
}

// ─── BOARDING MUSIC RESTART (gated) ──────────────────────────────────────────
// Requires BOTH:
//   1. After-Landing PA has ended (firedEvents has 'after_landing_ended')
//   2. Phase has reached ARRIVAL (aircraft is parked at the gate)
// This prevents boarding music from starting while still taxiing in.
function checkBoardingRestart() {
  if (!autoPlayActive) return;
  if (firedCueIds.has('c_board_restart')) return;
  if (!firedEvents.has('after_landing_ended')) return;
  if (currentFlightPhase !== FLIGHT_PHASE.ARRIVAL) return;
  firedCueIds.add('c_board_restart');
  const t = setTimeout(() => {
    pendingTimers.delete(t);
    if (autoPlayActive) startLoop(F.BOARDING_MUSIC);
  }, 3000);
  pendingTimers.add(t);
}

function detectTouchdown(onGround) {
  if (lastOnGround === false && onGround === true) {
    if (autoPlayActive) emitTouchdown();
  }
  lastOnGround = onGround;
}

// ─── UI HELPERS ──────────────────────────────────────────────────────────────
function updateSimPhaseDisplay(phase) {
  const el = document.getElementById('sim-phase-text');
  if (el) el.textContent = phase;
}

function setSimLed(state) {
  const led = document.getElementById('sim-led');
  if (!led) return;
  led.className = 'sim-led sim-led-' + state;
}

function updateAutoPlayPhaseHighlight(phase) {
  document.querySelectorAll('.section').forEach(s => s.classList.remove('sim-active-phase'));
  const map = {
    [FLIGHT_PHASE.BOARDING]: 'section-boarding',
    [FLIGHT_PHASE.TAXI_OUT]: 'section-preflight',
    [FLIGHT_PHASE.CRUISE]:   'section-inflight',
    [FLIGHT_PHASE.DESCENT]:  'section-descent',
    [FLIGHT_PHASE.APPROACH]: 'section-descent',
    [FLIGHT_PHASE.ROLLOUT]:  'section-descent',
    [FLIGHT_PHASE.TAXI_IN]:  'section-descent',
    [FLIGHT_PHASE.ARRIVAL]:  'section-descent',
  };
  const id = map[phase];
  if (id) document.getElementById(id)?.classList.add('sim-active-phase');
}

// ─── AUTOPLAY CONTROL ────────────────────────────────────────────────────────
function startAutoplay() {
  autoPlayActive     = true;
  autoplayStartPhase = currentFlightPhase;
  firedCueIds.clear();
  firedEvents.clear();
  paQueue   = [];
  paPlaying = null;

  setStatus('AUTO-PLAY · AKTIV · ' + currentFlightPhase, true);

  // Always fire autoplay-trigger cues (Cabin Ambient + gate sequence).
  // Gate-only cues are blocked via `requirePhase` if starting mid-flight.
  emitAutoplayStart();

  // If Autoplay starts mid-flight, also fire phase-enter cues for the
  // current phase so user doesn't have to wait for the next transition.
  if (currentFlightPhase !== FLIGHT_PHASE.BOARDING) {
    emitPhase(currentFlightPhase);
  }
}

function stopAutoplay() {
  autoPlayActive = false;

  // Cancel all pending cue timers + fade + PA wait loop
  pendingTimers.forEach(t => clearTimeout(t));
  pendingTimers.clear();
  clearInterval(fadeTimer);
  clearTimeout(arrivalResetTimer); arrivalResetTimer = null;

  // Drain queue + stop any currently playing PA
  paQueue   = [];
  paPlaying = null;
  stopMain();

  // Stop loops
  stopLoop(F.AMBIENT);
  stopLoop(F.BOARDING_MUSIC);

  setStatus('AUTO-PLAY · GESTOPPT', false);
}

// ─── SIM DATA HANDLER ────────────────────────────────────────────────────────
window.electronAPI?.onSimData?.((data) => {
  if (!firstSimDataReceived) { lastOnGround = data.onGround; firstSimDataReceived = true; }
  detectTouchdown(data.onGround);

  const raw    = detectRawPhase(data);
  const stable = stablePhase(raw);
  handlePhaseChange(stable);

  const spd = document.getElementById('sim-val-spd');
  const alt = document.getElementById('sim-val-alt');
  const vsi = document.getElementById('sim-val-vsi');
  if (spd) spd.textContent = Math.round(data.airspeed)      + ' kt';
  if (alt) alt.textContent = Math.round(data.altitude)      + ' ft';
  if (vsi) vsi.textContent = Math.round(data.verticalSpeed) + ' fpm';
});

window.electronAPI?.onSimDisconnected?.(() => {
  setSimLed('off');
  const btn = document.getElementById('simConnectBtn');
  if (btn) { btn.classList.remove('active'); btn.title = 'SimConnect: Nicht verbunden'; }
  const panel = document.getElementById('sim-panel');
  if (panel) panel.classList.remove('sim-connected');
  updateSimPhaseDisplay('DISCONNECTED');
  currentFlightPhase   = FLIGHT_PHASE.BOARDING;
  hysteresisBuf        = [];
  firstSimDataReceived = false;
});

window.electronAPI?.onSimAutoConnecting?.(() => {
  setSimLed('connecting');
  const btn = document.getElementById('simConnectBtn');
  if (btn) { btn.classList.remove('active'); btn.title = 'SimConnect: Suche MSFS…'; }
  const label = document.getElementById('sim-connect-label');
  if (label) label.textContent = 'Auto-connecting…';
  updateSimPhaseDisplay('SEARCHING…');
});

window.electronAPI?.onSimAutoConnected?.(() => {
  const btn   = document.getElementById('simConnectBtn');
  const panel = document.getElementById('sim-panel');
  if (btn) { btn.classList.add('active'); btn.title = 'SimConnect: Verbunden – klicken zum Trennen'; }
  panel?.classList.add('sim-connected');
  setSimLed('on');
  const label = document.getElementById('sim-connect-label');
  if (label) label.textContent = 'SimConnect ✓';
  currentFlightPhase   = FLIGHT_PHASE.BOARDING;
  hysteresisBuf        = [];
  firstSimDataReceived = false;
  updateSimPhaseDisplay(FLIGHT_PHASE.BOARDING);
});

// ─── BUTTON BINDINGS (wired in DOMContentLoaded below) ───────────────────────
document.addEventListener('DOMContentLoaded', () => {


  // ── FEEDBACK MODAL ──────────────────────────────────────────────────────────
  const _fbOverlay   = document.getElementById('feedback-overlay');
  const _fbBody      = document.getElementById('feedback-body');
  const _fbSuccess   = document.getElementById('feedback-success');
  const _fbError     = document.getElementById('feedback-error');
  const _fbErrorMsg  = document.getElementById('feedback-error-msg');
  const _fbSendBtn   = document.getElementById('feedbackSend');

  function openFeedback() {
    const meta = document.getElementById('feedback-meta');
    if (meta) meta.innerHTML =
      `<div class="feedback-meta-item"><span class="feedback-meta-label">Version</span><span class="feedback-meta-val">V3.0</span></div>` +
      `<div class="feedback-meta-item"><span class="feedback-meta-label">Phase</span><span class="feedback-meta-val">${currentFlightPhase}</span></div>` +
      `<div class="feedback-meta-item"><span class="feedback-meta-label">Auto-Play</span><span class="feedback-meta-val">${autoPlayActive ? 'ON' : 'OFF'}</span></div>`;
    if (_fbBody)    _fbBody.style.display    = 'flex';
    if (_fbSuccess) _fbSuccess.style.display = 'none';
    if (_fbError)   _fbError.style.display   = 'none';
    const t = document.getElementById('feedback-text');
    const e = document.getElementById('feedback-email');
    if (t) t.value = '';
    if (e) e.value = '';
    if (_fbSendBtn) { _fbSendBtn.disabled = false; _fbSendBtn.innerHTML = '<svg viewBox="0 0 24 24" style="width:10px;height:10px;stroke:currentColor;fill:none;stroke-width:2;stroke-linecap:round;stroke-linejoin:round;"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg> Send'; }
    if (_fbOverlay) _fbOverlay.style.display = 'flex';
    if (t) t.focus();
  }

  function closeFeedback() {
    if (_fbOverlay) _fbOverlay.style.display = 'none';
  }

  document.getElementById('feedbackBtn')?.addEventListener('click', openFeedback);
  document.getElementById('feedbackClose')?.addEventListener('click', closeFeedback);
  document.getElementById('feedbackCancel')?.addEventListener('click', closeFeedback);
  _fbOverlay?.addEventListener('click', (e) => { if (e.target === _fbOverlay) closeFeedback(); });

  _fbSendBtn?.addEventListener('click', async () => {
    const text  = (document.getElementById('feedback-text')?.value || '').trim();
    const email = (document.getElementById('feedback-email')?.value || '').trim();
    if (!text) {
      if (_fbError) _fbError.style.display = 'block';
      if (_fbErrorMsg) _fbErrorMsg.textContent = 'Please enter your feedback.';
      return;
    }
    if (_fbError) _fbError.style.display = 'none';
    if (_fbSendBtn) { _fbSendBtn.disabled = true; _fbSendBtn.textContent = 'Sending…'; }

    const result = await window.electronAPI?.sendFeedback?.({
      message:  text,
      email,
      phase:    currentFlightPhase,
      autoPlay: autoPlayActive ? 'ON' : 'OFF',
    });

    if (result?.ok) {
      if (_fbBody)    _fbBody.style.display    = 'none';
      if (_fbSuccess) _fbSuccess.style.display = 'flex';
      setTimeout(closeFeedback, 3000);
    } else {
      if (_fbError)    _fbError.style.display  = 'block';
      if (_fbErrorMsg) _fbErrorMsg.textContent = result?.error || 'Sending failed. Please try again.';
      if (_fbSendBtn)  { _fbSendBtn.disabled = false; _fbSendBtn.innerHTML = '<svg viewBox="0 0 24 24" style="width:10px;height:10px;stroke:currentColor;fill:none;stroke-width:2;stroke-linecap:round;stroke-linejoin:round;"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg> Send'; }
    }
  });

  // SimConnect toggle button
  document.getElementById('simConnectBtn')?.addEventListener('click', async () => {
    const btn   = document.getElementById('simConnectBtn');
    const panel = document.getElementById('sim-panel');
    const isConn = btn.classList.contains('active');

    if (isConn) {
      // Disconnect
      await window.electronAPI?.simConnectDisconnect?.();
      btn.classList.remove('active');
      panel?.classList.remove('sim-connected');
      setSimLed('off');
      updateSimPhaseDisplay('DISCONNECTED');
      document.getElementById('sim-connect-label').textContent = 'SimConnect';
    } else {
      // Connect
      setSimLed('connecting');
      document.getElementById('sim-connect-label').textContent = 'Connecting…';
      const result = await window.electronAPI?.simConnectConnect?.();
      if (result?.ok) {
        btn.classList.add('active');
        panel?.classList.add('sim-connected');
        setSimLed('on');
        document.getElementById('sim-connect-label').textContent = 'SimConnect ✓';
        currentFlightPhase   = FLIGHT_PHASE.BOARDING;
        hysteresisBuf        = [];
        firstSimDataReceived = false;
        updateSimPhaseDisplay(FLIGHT_PHASE.BOARDING);
      } else {
        setSimLed('off');
        document.getElementById('sim-connect-label').textContent = 'SimConnect';
        setStatus('SIMCONNECT ERR · ' + (result?.error || 'MSFS nicht geöffnet?'), false);
      }
    }
  });

  // Auto-Play toggle button
  document.getElementById('autoPlayBtn')?.addEventListener('click', () => {
    const btn = document.getElementById('autoPlayBtn');
    const lbl = document.getElementById('autoplay-label');
    if (!autoPlayActive) {
      startAutoplay();
      btn.classList.add('active');
      lbl.textContent = 'Auto ON';
    } else {
      stopAutoplay();
      btn.classList.remove('active');
      lbl.textContent = 'Auto-Play';
    }
  });
});
