const { contextBridge, ipcRenderer } = require('electron');

// Minimal, safe bridge: only exposes the two things the login screen needs
// for Touch ID, nothing else from Node/Electron is reachable from the page.
contextBridge.exposeInMainWorld('electronAuth', {
  touchIDAvailable: () => ipcRenderer.invoke('touch-id-available'),
  promptTouchID: (reason) => ipcRenderer.invoke('touch-id-prompt', reason),
});
