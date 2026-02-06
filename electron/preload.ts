import { contextBridge, ipcRenderer } from 'electron'

// See the Electron documentation for details on how to use preload scripts:
// https://www.electronjs.org/docs/latest/tutorial/process-model#preload-scripts
window.addEventListener('DOMContentLoaded', () => {
    const replaceText = (selector: string, text: string) => {
      const element = document.getElementById(selector)
      if (element) element.innerText = text
    }
  
    for (const type of ['chrome', 'node', 'electron']) {
      replaceText(`${type}-version`, process.versions[type as keyof NodeJS.ProcessVersions]!)
    }
})

contextBridge.exposeInMainWorld('electronAPI', {
  checkBackendStatus: () => ipcRenderer.invoke('check-backend-status'),
  retryStartBackend: () => ipcRenderer.invoke('retry-start-backend')
})

