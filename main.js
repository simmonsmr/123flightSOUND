const { app, BrowserWindow, protocol, net, ipcMain } = require('electron');
const path = require('path');
const fs   = require('fs');

protocol.registerSchemesAsPrivileged([
  { scheme: 'localfile', privileges: { secure: true, supportFetchAPI: true, stream: true } }
]);

// ─── FIRST-RUN DETECTION ──────────────────────────────────────────────────────
// The flag file is placed next to the .exe (packaged) or in userData (dev).
// When the uninstaller removes the installation directory the flag is gone too,
// so the very next launch after a fresh install is correctly treated as first run.
function getFirstRunFlag() {
  const dir = app.isPackaged
    ? path.dirname(app.getPath('exe'))   // e.g. C:\Users\…\AppData\Local\Programs\123flightSOUND\
    : app.getPath('userData');           // dev fallback
  return path.join(dir, '.123flightsound-started');
}

let isFirstRun = false;
try {
  const flagPath = getFirstRunFlag();
  if (!fs.existsSync(flagPath)) {
    fs.writeFileSync(flagPath, '1');
    isFirstRun = true;
  }
} catch (e) {
  // If writing fails (unlikely with per-user install), still show changelog
  isFirstRun = true;
}

let win = null;

function createWindow() {
  win = new BrowserWindow({
    width: 480,
    height: 720,
    resizable: true,
    title: '123flightSOUND',
    backgroundColor: '#0a0e1a',
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      webSecurity: true,
      preload: path.join(__dirname, 'preload.js')
    },
    autoHideMenuBar: true,
    icon: path.join(__dirname, 'icon.ico')
  });

  win.loadFile('index.html');
  win.setMenu(null);

  // Open changelog automatically on first run (fresh install or after uninstall)
  if (isFirstRun) {
    win.webContents.once('did-finish-load', () => {
      setTimeout(() => openChangelog(), 400);
    });
  }
}

ipcMain.handle('toggle-always-on-top', () => {
  const state = !win.isAlwaysOnTop();
  win.setAlwaysOnTop(state);
  return state;
});

// Opens CHANGELOG.html in a child window.
function openChangelog() {
  const child = new BrowserWindow({
    width: 820,
    height: 680,
    title: "What's New – 123flightSOUND V2.0",
    backgroundColor: '#0B0E14',
    parent: win,
    modal: false,
    autoHideMenuBar: true,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      webSecurity: true,
    }
  });
  child.loadFile('CHANGELOG.html');
  child.setMenu(null);
}

// Opens CHANGELOG.html in a child window — called once on first launch per version.
ipcMain.handle('open-changelog', () => openChangelog());

app.whenReady().then(() => {
  protocol.handle('localfile', (request) => {
    const fileURL = 'file://' + request.url.slice('localfile:'.length);
    return net.fetch(fileURL);
  });
  createWindow();
});

app.on('window-all-closed', () => app.quit());
