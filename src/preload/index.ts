import { contextBridge, ipcRenderer } from 'electron'
import { electronAPI } from '@electron-toolkit/preload'

// Custom APIs for renderer
const api = {
  getPages: () => ipcRenderer.invoke('get-pages'),
  savePages: (pages) => ipcRenderer.invoke('save-pages', pages),
  getPage: (pageId) => ipcRenderer.invoke('get-page', pageId),
  savePage: (page) => ipcRenderer.invoke('save-page', page),
  deletePage: (pageId) => ipcRenderer.invoke('delete-page', pageId)
}

// Use `contextBridge` APIs to expose Electron APIs to
// renderer only if context isolation is enabled, otherwise
// just add to the DOM global.
if (process.contextIsolated) {
  try {
    contextBridge.exposeInMainWorld('electron', electronAPI)
    contextBridge.exposeInMainWorld('api', api)
  } catch (error) {
    console.error(error)
  }
} else {
  // @ts-ignore (define in dts)
  window.electron = electronAPI
  // @ts-ignore (define in dts)
  window.api = api
}
