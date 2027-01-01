'use strict';

const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('SecondHomeDeckNative', {
  isNative: true,
  version: '5.15.0',
  getTelemetry: () => ipcRenderer.invoke('deck:getTelemetry'),
  savePhoto: (dataUrl, filename) => ipcRenderer.invoke('deck:savePhoto', { dataUrl, filename }),
  openPicturesFolder: () => ipcRenderer.invoke('deck:openPicturesFolder'),
  toggleFullscreen: () => ipcRenderer.invoke('deck:toggleFullscreen'),
  quit: () => ipcRenderer.invoke('deck:quit'),
});
