// main.js - Electron Main Process for ZipQR
const { app, BrowserWindow, dialog, shell, screen } = require('electron');
const path = require('path');
const { spawn, exec } = require('child_process');
const http = require('http');
const fs = require('fs');

// Diagnostics: what happened to api.exe (shown in error dialog and log file)
let startError = '';
let lastExitCode = null;
let outputTail = '';
let restartCount = 0;

function addOutput(text) {
  outputTail = (outputTail + '\n' + text).slice(-1200);
}

function writeLog(extra) {
  try {
    const file = path.join(app.getPath('userData'), 'zipqr-log.txt');
    fs.writeFileSync(file, `${new Date().toISOString()}\n${extra}\n`, { flag: 'a' });
    return file;
  } catch (e) {
    return '';
  }
}

let mainWindow = null;
let loadingWindow = null;
let backendProcess = null;
let isQuitting = false;

const DEV_SERVER_URL = 'http://localhost:5173';

// --------------------------------------------------------------------------
// 0. Dev server probe (prevents the blank white window in dev mode)
// --------------------------------------------------------------------------
function isDevServerRunning() {
  return new Promise((resolve) => {
    const req = http.get(DEV_SERVER_URL, { timeout: 1500 }, (res) => {
      res.resume();
      resolve(true);
    });
    req.on('error', () => resolve(false));
    req.on('timeout', () => {
      req.destroy();
      resolve(false);
    });
  });
}

// --------------------------------------------------------------------------
// 1. Loading Window
// --------------------------------------------------------------------------
function createLoadingWindow() {
  loadingWindow = new BrowserWindow({
    width: 400,
    height: 250,
    frame: false,
    resizable: false,
    alwaysOnTop: true,
    skipTaskbar: true,
    backgroundColor: '#667eea',
    webPreferences: { nodeIntegration: false, contextIsolation: true }
  });

  const loadingHTML = `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body {
          margin: 0; height: 100vh; display: flex; flex-direction: column;
          align-items: center; justify-content: center; user-select: none;
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: #fff;
        }
        .logo { font-size: 44px; font-weight: 800; margin-bottom: 18px; }
        .logo span { color: #99FF00; }
        .spinner {
          width: 38px; height: 38px; border-radius: 50%;
          border: 4px solid rgba(255,255,255,0.3); border-top-color: #99FF00;
          animation: spin 1s linear infinite; margin-bottom: 16px;
        }
        @keyframes spin { to { transform: rotate(360deg); } }
        .msg { font-size: 13px; opacity: 0.9; }
      </style>
    </head>
    <body>
      <div class="logo">Zip<span>QR</span></div>
      <div class="spinner"></div>
      <div class="msg">Starting backend server...</div>
    </body>
    </html>
  `;

  loadingWindow.loadURL(`data:text/html;charset=utf-8,${encodeURIComponent(loadingHTML)}`);
}

function closeLoadingWindow() {
  if (loadingWindow) {
    loadingWindow.close();
    loadingWindow = null;
  }
}

// --------------------------------------------------------------------------
// 2. Wait for backend (90 seconds timeout)
// --------------------------------------------------------------------------
function waitForApi(timeoutMs = 90000) {
  const start = Date.now();
  return new Promise((resolve) => {
    const check = () => {
      const req = http.get('http://127.0.0.1:8000/api/health', { timeout: 2000 }, (res) => {
        res.resume();
        if (res.statusCode === 200) {
          resolve(true);
        } else {
          retry();
        }
      });
      req.on('error', retry);
      req.on('timeout', () => { req.destroy(); retry(); });

      function retry() {
        if (Date.now() - start > timeoutMs) {
          resolve(false);
        } else {
          setTimeout(check, 1000);
        }
      }
    };
    check();
  });
}

// --------------------------------------------------------------------------
// 3. Kill process tree
// --------------------------------------------------------------------------
function killProcessTree(pid) {
  return new Promise((resolve) => {
    if (process.platform === 'win32') {
      exec(`taskkill /pid ${pid} /T /F`, () => resolve());
    } else {
      try { process.kill(-pid, 'SIGTERM'); } catch (e) {}
      resolve();
    }
  });
}

// --------------------------------------------------------------------------
// 4. Start Backend
// --------------------------------------------------------------------------
function startBackend() {
  if (backendProcess != null) return;

  const exePath = app.isPackaged
    ? path.join(process.resourcesPath, 'api', 'api.exe')
    : path.join(__dirname, '..', 'backend', 'dist', 'api', 'api.exe');

  console.log(`🚀 Starting backend from: ${exePath}`);

  if (!fs.existsSync(exePath)) {
    startError = `api.exe not found at:\n${exePath}`;
    writeLog(startError);
    return;
  }

  backendProcess = spawn(exePath, [], {
    detached: false,
    stdio: ['ignore', 'pipe', 'pipe'],
    windowsHide: true
  });

  if (!backendProcess) {
    dialog.showErrorBox('Backend Error', 'Failed to spawn API process.');
    return;
  }

  console.log(`✅ Backend started (PID: ${backendProcess.pid})`);
  backendProcess.stdout.on('data', (d) => {
    addOutput(d.toString().trim());
    console.log(`[API] ${d.toString().trim()}`);
  });
  backendProcess.stderr.on('data', (d) => {
    addOutput(d.toString().trim());
    console.error(`[API] ${d.toString().trim()}`);
  });

  backendProcess.on('error', (err) => {
    console.error('❌ Backend error:', err.message);
    startError = `Could not start api.exe: ${err.message}`;
    writeLog(startError);
    backendProcess = null;
  });

  backendProcess.on('exit', (code) => {
    console.log(`📄 Backend exited with code: ${code}`);
    lastExitCode = code;
    writeLog(`api.exe exited with code ${code}\n${outputTail}`);
    backendProcess = null;
    if (!isQuitting && mainWindow && restartCount < 3) {
      restartCount++;
      console.log('🔄 Backend died, restarting...');
      setTimeout(startBackend, 2000);
    }
  });
}

// --------------------------------------------------------------------------
// 5. Stop Backend
// --------------------------------------------------------------------------
async function stopBackend() {
  if (backendProcess == null) return;
  console.log(`🛑 Stopping backend (PID ${backendProcess.pid})...`);
  await killProcessTree(backendProcess.pid);
  try { backendProcess.kill('SIGKILL'); } catch (e) {}
  backendProcess = null;
  console.log('✅ Backend stopped');
}

// --------------------------------------------------------------------------
// Window State Persistence (remember size, position, maximized state)
// --------------------------------------------------------------------------
function windowStateFile() {
  return path.join(app.getPath('userData'), 'window-state.json');
}

function isVisibleOnAnyDisplay(bounds) {
  return screen.getAllDisplays().some((display) => {
    const { x, y, width, height } = display.bounds;
    return (
      bounds.x < x + width &&
      bounds.x + bounds.width > x &&
      bounds.y < y + height &&
      bounds.y + bounds.height > y
    );
  });
}

function loadWindowState() {
  const defaults = {
    width: 1280,
    height: 800,
    x: undefined,
    y: undefined,
    isMaximized: false
  };
  try {
    const raw = fs.readFileSync(windowStateFile(), 'utf-8');
    const saved = JSON.parse(raw);
    if (typeof saved.width !== 'number' || typeof saved.height !== 'number') {
      return defaults;
    }
    // If saved position is off-screen (monitor unplugged), center instead
    if (saved.x === undefined || saved.y === undefined ||
        !isVisibleOnAnyDisplay({ x: saved.x, y: saved.y, width: saved.width, height: saved.height })) {
      return { ...saved, x: undefined, y: undefined };
    }
    return { ...defaults, ...saved };
  } catch (e) {
    return defaults;
  }
}

function saveWindowState(win) {
  try {
    if (!win || win.isDestroyed()) return;
    const bounds = win.getNormalBounds(); // size/position when NOT maximized
    const state = {
      width: bounds.width,
      height: bounds.height,
      x: bounds.x,
      y: bounds.y,
      isMaximized: win.isMaximized()
    };
    fs.writeFileSync(windowStateFile(), JSON.stringify(state));
  } catch (e) {
    // Ignore write errors (e.g., read-only disk)
  }
}

// --------------------------------------------------------------------------
// 6. Create Main Window
// --------------------------------------------------------------------------
async function createWindow() {
  const winState = loadWindowState();

  mainWindow = new BrowserWindow({
    width: winState.width,
    height: winState.height,
    x: winState.x,
    y: winState.y,
    minWidth: 1024,
    minHeight: 640,
    show: false,
    autoHideMenuBar: true,
    backgroundColor: '#ffffff',
    icon: path.join(__dirname, 'public', 'icon.ico'),
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, 'preload.js')
    }
  });

  // Restore maximized state from last session
  if (winState.isMaximized) {
    mainWindow.maximize();
  }

  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith('http')) shell.openExternal(url);
    return { action: 'deny' };
  });

  // Security: block in-app navigation away from the packaged app
  mainWindow.webContents.on('will-navigate', (e, url) => {
    if (app.isPackaged && !url.startsWith('file://')) {
      e.preventDefault();
    }
  });

  // Friendly error instead of a silent white screen if the UI fails to load
  mainWindow.webContents.on('did-fail-load', (event, code, desc, url) => {
    if (!mainWindow || mainWindow.isDestroyed()) return;
    writeLog(`UI load failed: ${url} (${code}) ${desc}`);
    dialog.showErrorBox(
      'ZipQR - UI failed to load',
      `Could not load: ${url}\n${desc} (code ${code})\n\n` +
      `If you are in development mode, start the Vite dev server FIRST in another terminal:\n` +
      `  cd frontend\n  npm run dev\n` +
      `Then start the app again:\n  npm run electron:dev\n\n` +
      `Or build the UI once:\n  npm run build`
    );
  });

  let loaded = false;

  if (!app.isPackaged) {
    // Development: prefer the Vite dev server, fall back to a built dist/
    const devUp = await isDevServerRunning();
    if (devUp) {
      await mainWindow.loadURL(DEV_SERVER_URL);
      loaded = true;
      // DevTools only when explicitly requested (ZIPQR_DEVTOOLS=1)
      if (process.env.ZIPQR_DEVTOOLS === '1') {
        mainWindow.webContents.openDevTools({ mode: 'detach' });
      }
    } else {
      const distIndex = path.join(__dirname, 'dist', 'index.html');
      if (fs.existsSync(distIndex)) {
        await mainWindow.loadFile(distIndex);
        loaded = true;
      }
    }
  } else {
    await mainWindow.loadFile(path.join(__dirname, 'dist', 'index.html'));
    loaded = true;
  }

  if (!loaded) {
    closeLoadingWindow();
    dialog.showErrorBox(
      'ZipQR - Dev server not running',
      'The Vite dev server is not running on http://localhost:5173 and no built UI was found.\n\n' +
      'Start it in another terminal:\n' +
      '  cd frontend\n' +
      '  npm run dev\n\n' +
      'Then start the app again:\n' +
      '  npm run electron:dev\n\n' +
      'Or build the UI once (after that the app starts without the dev server):\n' +
      '  npm run build'
    );
    if (mainWindow) mainWindow.destroy();
    return;
  }

  mainWindow.once('ready-to-show', () => {
    mainWindow.show();
    mainWindow.focus();
    closeLoadingWindow();
  });

  mainWindow.on('close', (event) => {
    // Remember window state BEFORE closing
    saveWindowState(mainWindow);

    if (!isQuitting) {
      event.preventDefault();
      isQuitting = true;
      stopBackend().then(() => { if (mainWindow) mainWindow.destroy(); });
    }
  });

  mainWindow.on('closed', () => { mainWindow = null; });
}

// --------------------------------------------------------------------------
// 7. App Lifecycle
// --------------------------------------------------------------------------
app.on('ready', async () => {
  console.log('🎬 App ready');

  createLoadingWindow();
  startBackend();

  const ok = await waitForApi(90000);

  if (!ok) {
    closeLoadingWindow();

    const isRunning = backendProcess != null;
    let status = isRunning ? 'api.exe is running but not responding' : 'api.exe failed to start';
    if (startError) status = startError;
    else if (lastExitCode !== null) status = `api.exe exited with code ${lastExitCode}`;
    const logFile = writeLog(`Timeout. ${status}\n${outputTail}`);

    dialog.showErrorBox(
      'Backend Error',
      `API server failed to start within 90 seconds.\n\n` +
      `Status: ${status}\n` +
      (outputTail ? `\nOutput:\n${outputTail.slice(-400)}\n` : '') +
      `\nPlease try:\n` +
      `1. Temporarily disable Antivirus\n` +
      `2. Check if Port 8000 is available\n` +
      `3. Reinstall the application\n\n` +
      (logFile ? `Log file: ${logFile}\n\n` : '') +
      `If problem persists, contact: AHD-Dev`
    );

    app.quit();
    return;
  }

  // Backend is healthy: allow future auto-restarts again
  restartCount = 0;
  createWindow();
});

app.on('before-quit', async (event) => {
  if (!isQuitting) {
    event.preventDefault();
    isQuitting = true;
    await stopBackend();
    app.quit();
  }
});

app.on('window-all-closed', async () => {
  await stopBackend();
  if (process.platform !== 'darwin') app.quit();
});

app.on('will-quit', async (event) => {
  if (backendProcess != null) {
    event.preventDefault();
    await stopBackend();
    app.exit(0);
  }
});

process.on('SIGINT', async () => { isQuitting = true; await stopBackend(); process.exit(0); });
process.on('SIGTERM', async () => { isQuitting = true; await stopBackend(); process.exit(0); });
process.on('uncaughtException', async (err) => {
  console.error('💥 Uncaught:', err);
  isQuitting = true; await stopBackend(); process.exit(1);
});
process.on('unhandledRejection', async (reason) => {
  console.error('💥 Unhandled rejection:', reason);
  isQuitting = true; await stopBackend(); process.exit(1);
});

if (!app.requestSingleInstanceLock()) {
  dialog.showMessageBoxSync({
    type: 'info', title: 'ZipQR',
    message: 'ZipQR is already running.',
    detail: 'Close the existing instance first.'
  });
  app.quit();
} else {
  app.on('second-instance', () => {
    if (mainWindow) {
      if (mainWindow.isMinimized()) mainWindow.restore();
      mainWindow.focus();
    }
  });
}

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) createWindow();
});
