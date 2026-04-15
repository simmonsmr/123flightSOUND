const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  /**
   * Converts an absolute local file path (from file picker's file.path)
   * into a  localfile://  URL that the registered protocol handler can serve.
   * Works on both Windows (C:\...) and Unix (/home/...).
   */
  toLocalFileURL: (filePath) => {
    if (!filePath) return null;
    const normalized = filePath.replace(/\\/g, '/');
    const prefixed = normalized.startsWith('/') ? normalized : '/' + normalized;
    return 'localfile://' + prefixed;
  },

  /** Opens CHANGELOG.html in a child window. */
  openChangelog: () => ipcRenderer.invoke('open-changelog'),

  /** Toggles always-on-top for the main window. Returns new state (bool). */
  toggleAlwaysOnTop: () => ipcRenderer.invoke('toggle-always-on-top')
});
