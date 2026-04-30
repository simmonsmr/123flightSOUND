const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  /**
   * Converts an absolute local file path into a localfile:// URL.
   */
  toLocalFileURL: (filePath) => {
    if (!filePath) return null;
    const normalized = filePath.replace(/\\/g, '/');
    const prefixed = normalized.startsWith('/') ? normalized : '/' + normalized;
    return 'localfile://' + prefixed;
  },

  /** Opens a URL in the system default browser. */
  openExternal: (url) => ipcRenderer.invoke('open-external', url),

  /** Sends Auto-Play feedback via mail.php. */
  sendFeedback: (data) => ipcRenderer.invoke('send-feedback', data),

  /** Opens CHANGELOG.html in a child window. */
  openChangelog: () => ipcRenderer.invoke('open-changelog'),

  /** Toggles always-on-top for the main window. Returns new state (bool). */
  toggleAlwaysOnTop: () => ipcRenderer.invoke('toggle-always-on-top'),

  // ── SimConnect ──────────────────────────────────────────────────────────────

  /** Connect to MSFS via SimConnect. Returns { ok, error? }. */
  simConnectConnect: () => ipcRenderer.invoke('simconnect-connect'),

  /** Disconnect from SimConnect. */
  simConnectDisconnect: () => ipcRenderer.invoke('simconnect-disconnect'),

  /**
   * Register a callback for incoming sim data.
   * Called ~1×/sec when connected.
   * @param {(data: SimData) => void} cb
   */
  onSimData: (cb) => {
    ipcRenderer.on('sim-data', (_, data) => cb(data));
  },

  /** Called when MSFS quits or SimConnect drops. */
  onSimDisconnected: (cb) => {
    ipcRenderer.on('sim-disconnected', () => cb());
  },

  /** Called when the auto-retry loop starts (= trying to reach MSFS). */
  onSimAutoConnecting: (cb) => {
    ipcRenderer.on('sim-autoconnecting', () => cb());
  },

  /** Called when the auto-retry loop successfully established a connection. */
  onSimAutoConnected: (cb) => {
    ipcRenderer.on('sim-autoconnected', () => cb());
  },
});

/**
 * @typedef {Object} SimData
 * @property {boolean} onGround
 * @property {number}  airspeed        – knots
 * @property {number}  altAboveGround  – feet AGL
 * @property {number}  verticalSpeed   – ft/min (+ climb, - sink)
 * @property {boolean} gearDown
 * @property {number}  altitude        – feet MSL
 */
