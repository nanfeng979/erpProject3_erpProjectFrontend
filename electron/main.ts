import { app, BrowserWindow, ipcMain } from 'electron'
import { spawn, ChildProcess } from 'child_process'
import http from 'http'
import path from 'path'

// The built directory structure
//
// ├─┬ dist-electron
// │ ├─┬ main
// │ │ └── index.js    > Electron-Main
// │ └─┬ preload
// │   └── index.js    > Preload-Scripts
// ├─┬ dist
// │ └── index.html    > Electron-Renderer
//
process.env.DIST_ELECTRON = path.join(__dirname, '../dist-electron')
process.env.DIST = path.join(__dirname, '../dist')
process.env.PUBLIC = process.env.VITE_DEV_SERVER_URL
  ? path.join(process.env.DIST_ELECTRON, '../public')
  : process.env.DIST

let win: BrowserWindow | null = null
let backendProcess: ChildProcess | null = null
const preload = path.join(process.env.DIST_ELECTRON, 'preload.js')

const BACKEND_HOST = '127.0.0.1'
const BACKEND_PORT = 8000

function getBackendPath() {
  if (app.isPackaged) {
    return path.join(process.resourcesPath, 'backend_dist', 'server.exe')
  }
  return null
}

function startBackend() {
  if (backendProcess) return

  const backendPath = getBackendPath()
  if (!backendPath) {
    console.log('Development mode: Backend not spawned automatically.')
    return
  }

  console.log('Starting backend from:', backendPath)
  backendProcess = spawn(backendPath, [], {
    cwd: path.dirname(backendPath),
  })

  backendProcess.stdout?.on('data', (data) => {
    console.log(`Backend: ${data}`)
  })

  backendProcess.stderr?.on('data', (data) => {
    console.error(`Backend Error: ${data}`)
  })

  backendProcess.on('close', (code) => {
    console.log(`Backend process exited with code ${code}`)
    backendProcess = null
  })
}

function killBackend() {
  if (backendProcess) {
    backendProcess.kill()
    backendProcess = null
  }
}

async function checkBackendReady(): Promise<boolean> {
  return new Promise((resolve) => {
    const req = http.get(`http://${BACKEND_HOST}:${BACKEND_PORT}/`, (res) => {
      resolve(true)
    })
    req.on('error', () => {
      resolve(false)
    })
    req.end()
  })
}

function createWindow() {
  win = new BrowserWindow({
    width: 1200,
    height: 800,
    webPreferences: {
      preload,
      nodeIntegration: true, // For easier dev, but contextIsolation is safer. User didn't specify security level.
      contextIsolation: true, // Recommended
    },
  })

  // Test active push message to Renderer-process
  win.webContents.on('did-finish-load', () => {
    win?.webContents.send('main-process-message', (new Date).toLocaleString())
  })

  if (process.env.VITE_DEV_SERVER_URL) {
    win.loadURL(process.env.VITE_DEV_SERVER_URL)
    win.webContents.openDevTools()
  } else {
    // win.loadFile('dist/index.html')
    win.loadFile(path.join(process.env.DIST, 'index.html'))
  }
}

app.on('window-all-closed', () => {
  killBackend()
  win = null
  if (process.platform !== 'darwin') app.quit()
})

app.on('before-quit', () => {
  killBackend()
})

ipcMain.handle('check-backend-status', async () => {
  return await checkBackendReady()
})

ipcMain.handle('retry-start-backend', () => {
    startBackend() 
    // In dev this does nothing, in prod it retries spawn if failed/closed
})

app.whenReady().then(() => {
  startBackend()
  createWindow()
})
