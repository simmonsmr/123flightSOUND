const { app, BrowserWindow, protocol, net, ipcMain, shell } = require('electron');
const path = require('path');
const fs   = require('fs');

protocol.registerSchemesAsPrivileged([
  { scheme: 'localfile', privileges: { secure: true, supportFetchAPI: true, stream: true } }
]);

// ─── FIRST-RUN DETECTION ──────────────────────────────────────────────────────
function getFirstRunFlag() {
  const dir = app.isPackaged
    ? path.dirname(app.getPath('exe'))
    : app.getPath('userData');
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
  isFirstRun = true;
}

let win = null;

function createWindow() {
  win = new BrowserWindow({
    width: 520,
    height: 900,
    minWidth: 480,
    minHeight: 860,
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

  win.webContents.once('did-finish-load', () => {
    if (isFirstRun) setTimeout(() => openChangelog(), 400);
    // Begin auto-connect loop so MSFS is picked up automatically once ready
    setTimeout(() => startAutoConnect(), 800);
  });
}

ipcMain.handle('toggle-always-on-top', () => {
  const state = !win.isAlwaysOnTop();
  win.setAlwaysOnTop(state);
  return state;
});

function openChangelog() {
  const child = new BrowserWindow({
    width: 820,
    height: 680,
    title: "What's New – 123flightSOUND V3.0",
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

ipcMain.handle('open-external', (_, url) => shell.openExternal(url));

// ─── FEEDBACK (POST → mail.php) ───────────────────────────────────────────────
ipcMain.handle('send-feedback', async (_, { message, email, phase, autoPlay }) => {
  const https = require('https');
  const body  = new URLSearchParams({
    to:      'go@123internetseite.de',
    subject: '[123flightSOUND V3.0] Auto-Play Feedback',
    name:    email || 'Anonymous',
    email:   email || 'noreply@123flightsound.app',
    message: `Auto-Play Feedback — V3.0\n\nPhase: ${phase}\nAuto-Play: ${autoPlay}\n\n${message}`,
  }).toString();

  return new Promise((resolve) => {
    const req = https.request({
      hostname: '123internetseite.de',
      path:     '/mail.php',
      method:   'POST',
      headers:  {
        'Content-Type':   'application/x-www-form-urlencoded',
        'Content-Length': Buffer.byteLength(body),
      },
      timeout: 8000,
    }, (res) => {
      let data = '';
      res.on('data', c => { data += c; });
      res.on('end', () => {
        if (res.statusCode >= 200 && res.statusCode < 300) {
          resolve({ ok: true });
        } else {
          resolve({ ok: false, error: `Server: HTTP ${res.statusCode}` });
        }
      });
    });
    req.on('error', (e) => resolve({ ok: false, error: e.message }));
    req.on('timeout', ()  => { req.destroy(); resolve({ ok: false, error: 'Timeout' }); });
    req.write(body);
    req.end();
  });
});

ipcMain.handle('open-changelog', () => openChangelog());

// ─── SIMCONNECT ───────────────────────────────────────────────────────────────
let simHandle        = null;
let autoConnTimer    = null;   // setInterval handle for auto-retry
let userDisconnected = false;  // true when user manually clicked Disconnect

/** Close any open handle without touching autoConnect state. */
function closeSimHandle() {
  if (simHandle) {
    try { simHandle.close(); } catch (_) {}
    simHandle = null;
  }
}

/** Core connect routine – shared by manual button and auto-retry. */
async function doSimConnect() {
  closeSimHandle();
  try {
    const {
      open,
      Protocol,
      SimConnectDataType,
      SimConnectPeriod
    } = require('node-simconnect');

    const { handle } = await open('123flightSOUND', Protocol.KittyHawk);
    simHandle = handle;

    handle.addToDataDefinition(1, 'SIM ON GROUND',          null,              SimConnectDataType.INT32);
    handle.addToDataDefinition(1, 'AIRSPEED TRUE',          'knots',           SimConnectDataType.FLOAT64);
    handle.addToDataDefinition(1, 'GROUND VELOCITY',        'knots',           SimConnectDataType.FLOAT64);
    handle.addToDataDefinition(1, 'PLANE ALT ABOVE GROUND', 'feet',            SimConnectDataType.FLOAT64);
    handle.addToDataDefinition(1, 'VERTICAL SPEED',         'feet per minute', SimConnectDataType.FLOAT64);
    handle.addToDataDefinition(1, 'GEAR HANDLE POSITION',   'bool',            SimConnectDataType.INT32);
    handle.addToDataDefinition(1, 'PLANE ALTITUDE',         'feet',            SimConnectDataType.FLOAT64);

    handle.requestDataOnSimObject(1, 1, 0, SimConnectPeriod.SECOND);

    handle.on('simObjectData', (recv) => {
      if (!win || !recv.data) return;
      try {
        const onGround       = recv.data.readInt32();
        const airspeed       = recv.data.readFloat64();
        const groundSpeed    = recv.data.readFloat64();
        const altAboveGround = recv.data.readFloat64();
        const verticalSpeed  = recv.data.readFloat64();
        const gearDown       = recv.data.readInt32();
        const altitude       = recv.data.readFloat64();
        win.webContents.send('sim-data', {
          onGround: !!onGround, airspeed, groundSpeed, altAboveGround,
          verticalSpeed, gearDown: !!gearDown, altitude,
        });
      } catch (_) {}
    });

    const onDrop = () => {
      simHandle = null;
      if (!win) return;
      win.webContents.send('sim-disconnected');
      // Auto-reconnect unless the user intentionally disconnected
      if (!userDisconnected) startAutoConnect();
    };
    handle.on('quit',  onDrop);
    handle.on('error', onDrop);

    return { ok: true };
  } catch (e) {
    return { ok: false, error: e.message };
  }
}

/** Start the auto-retry loop (tries immediately, then every 5 s). */
function startAutoConnect() {
  stopAutoConnect(); // clear any existing timer first
  if (!win) return;
  win.webContents.send('sim-autoconnecting'); // tell renderer we're retrying

  async function attempt() {
    if (userDisconnected || simHandle) { stopAutoConnect(); return; }
    const result = await doSimConnect();
    if (result.ok) {
      stopAutoConnect();
      if (win) win.webContents.send('sim-autoconnected');
    }
    // on failure the interval will try again automatically
  }

  attempt(); // immediate first try
  autoConnTimer = setInterval(attempt, 5000);
}

function stopAutoConnect() {
  if (autoConnTimer) { clearInterval(autoConnTimer); autoConnTimer = null; }
}

// ── IPC handlers ──────────────────────────────────────────────────────────────

ipcMain.handle('simconnect-connect', async () => {
  // Manual connect: stop auto-retry, connect once, return result to renderer
  userDisconnected = false;
  stopAutoConnect();
  return await doSimConnect();
});

ipcMain.handle('simconnect-disconnect', () => {
  userDisconnected = true;
  stopAutoConnect();
  closeSimHandle();
  return { ok: true };
});

// ─── APP LIFECYCLE ────────────────────────────────────────────────────────────
app.whenReady().then(() => {
  protocol.handle('localfile', (request) => {
    const fileURL = 'file://' + request.url.slice('localfile:'.length);
    return net.fetch(fileURL);
  });
  createWindow();
});

app.on('window-all-closed', () => {
  stopAutoConnect();
  closeSimHandle();
  app.quit();
});
