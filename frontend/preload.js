const { contextBridge } = require('electron');


contextBridge.exposeInMainWorld('zipqrDesktop', {
  isDesktop: true,
  platform: process.platform,
  electronVersion: process.versions.electron,
  nodeVersion: process.versions.node
});