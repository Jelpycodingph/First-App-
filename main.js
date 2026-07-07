const { app, BrowserWindow, Menu, shell, ipcMain, systemPreferences } = require('electron');
const path = require('path');

// Keep global references so the windows aren't garbage-collected.
let mainWindow;
let splashWindow;

function createWindow() {
  splashWindow = new BrowserWindow({
    width: 420,
    height: 320,
    frame: false,
    resizable: false,
    movable: false,
    show: true,
    backgroundColor: '#000000',
    icon: path.join(__dirname, 'build', process.platform === 'win32' ? 'icon.ico' : 'icon.png'),
    webPreferences: { nodeIntegration: false, contextIsolation: true },
  });
  splashWindow.loadFile(path.join(__dirname, 'splash.html'));

  mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    minWidth: 980,
    minHeight: 640,
    title: 'Timekeeping System by Clarenceo',
    icon: path.join(__dirname, 'build', process.platform === 'win32' ? 'icon.ico' : 'icon.png'),
    backgroundColor: '#000000',
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, 'preload.js'),
      // All data the app stores (localStorage/IndexedDB) lives in this profile's
      // userData folder on the local device — nothing leaves the machine.
    },
    show: false,
  });

  // The web app internally sets document.title in a couple of places (e.g. tab
  // titles). Keep the actual OS window/title-bar text fixed regardless.
  mainWindow.on('page-title-updated', (e) => { e.preventDefault(); });

  mainWindow.loadFile(path.join(__dirname, 'index.html'));

  // Swap splash -> main once the real app has actually finished rendering,
  // with a small minimum-display time so the splash doesn't just flash by.
  const splashStartedAt = Date.now();
  const SPLASH_MIN_DURATION_MS = 3300; // matches splash.html's ~3.2s reveal + credit animation
  mainWindow.once('ready-to-show', () => {
    const elapsed = Date.now() - splashStartedAt;
    const remaining = Math.max(0, SPLASH_MIN_DURATION_MS - elapsed);
    setTimeout(() => {
      if (splashWindow) { splashWindow.close(); splashWindow = null; }
      mainWindow.show();
    }, remaining);
  });

  // Open any target="_blank"/external links in the OS browser instead of a new
  // Electron window (the app itself never needs the internet to function).
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    shell.openExternal(url);
    return { action: 'deny' };
  });

  mainWindow.on('closed', () => { mainWindow = null; });
}

const menuTemplate = [
  {
    label: 'File',
    submenu: [
      { role: 'reload' },
      { type: 'separator' },
      { role: 'quit' },
    ],
  },
  {
    label: 'Edit',
    submenu: [
      { role: 'undo' }, { role: 'redo' }, { type: 'separator' },
      { role: 'cut' }, { role: 'copy' }, { role: 'paste' }, { role: 'selectAll' },
    ],
  },
  {
    label: 'View',
    submenu: [
      { role: 'resetZoom' }, { role: 'zoomIn' }, { role: 'zoomOut' },
      { type: 'separator' },
      { role: 'togglefullscreen' },
      { role: 'toggleDevTools' },
    ],
  },
  {
    label: 'Help',
    submenu: [
      {
        label: 'About Timekeeping System by Clarenceo',
        click: () => {
          const { dialog } = require('electron');
          dialog.showMessageBox(mainWindow, {
            title: 'About',
            message: 'Timekeeping System by Clarenceo',
            detail: `Version ${app.getVersion()}\nAll data is stored locally on this device.`,
          });
        },
      },
    ],
  },
];

app.whenReady().then(() => {
  Menu.setApplicationMenu(Menu.buildFromTemplate(menuTemplate));
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

// ---- Touch ID (macOS only) ----
// This uses macOS's own Touch ID prompt (via the LocalAuthentication
// framework). It confirms "this is the logged-in Mac user" -- it is NOT
// checking the app's own username/password, since Electron has no access to
// that; it's the same tradeoff apps like 1Password/Bitwarden make on macOS.
// On Windows, or a Mac without Touch ID hardware, this simply reports
// unavailable and the renderer falls back to the password field only.
ipcMain.handle('touch-id-available', () => {
  if (process.platform !== 'darwin') return false;
  try { return systemPreferences.canPromptTouchID(); } catch (e) { return false; }
});
ipcMain.handle('touch-id-prompt', async (event, reason) => {
  if (process.platform !== 'darwin') return false;
  try {
    await systemPreferences.promptTouchID(reason || 'unlock Timekeeping System by Clarenceo');
    return true;
  } catch (e) {
    return false; // user cancelled, failed, or Touch ID unavailable
  }
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
