import { app, BrowserWindow, ipcMain } from 'electron'
import { spawn, ChildProcess } from 'child_process'
import http from 'http'
import path from 'path'
import fs from 'fs'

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
const FRONTEND_BROWSER_PORT = 3000 // Port for external browser access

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

/**
 * Starts a simple HTTP server to serve the frontend dist folder.
 * This allows browser access at http://localhost:FRONTEND_BROWSER_PORT
 */
function startFrontendServer() {
  const server = http.createServer((req, res) => {
    // Resolve file path, default to index.html for root or SPA routing
    const urlPath = req.url?.split('?')[0] || '/'
    let filePath = path.join(process.env.DIST!, urlPath === '/' ? 'index.html' : urlPath)
    
    // Safety check
    if (!filePath.startsWith(process.env.DIST!)) {
      res.statusCode = 403
      res.end('Forbidden')
      return
    }

    const extname = path.extname(filePath)
    const mimeTypes: Record<string, string> = {
      '.html': 'text/html',
      '.js': 'text/javascript',
      '.css': 'text/css',
      '.json': 'application/json',
      '.png': 'image/png',
      '.jpg': 'image/jpg',
      '.gif': 'image/gif',
      '.svg': 'image/svg+xml',
      '.wav': 'audio/wav',
      '.mp4': 'video/mp4',
      '.woff': 'application/font-woff',
      '.ttf': 'application/font-ttf',
      '.eot': 'application/vnd.ms-fontobject',
      '.otf': 'application/font-otf',
      '.wasm': 'application/wasm'
    }

    const contentType = mimeTypes[extname] || 'application/octet-stream'

    fs.readFile(filePath, (error, content) => {
      if (error) {
        // SPA Fallback: serve index.html for any route that doesn't have a file extension
        // or explicitly accepts HTML. This prevents serving HTML when JS/CSS is missing.
        const isNotFile = !path.extname(urlPath)
        const acceptsHtml = req.headers.accept?.includes('text/html')

        if (isNotFile || acceptsHtml) {
          fs.readFile(path.join(process.env.DIST!, 'index.html'), (err, indexContent) => {
             res.writeHead(200, { 'Content-Type': 'text/html' })
             res.end(indexContent, 'utf-8')
          })
        } else {
          res.writeHead(404)
          res.end('Not Found')
        }
      } else {
        res.writeHead(200, { 'Content-Type': contentType })
        res.end(content, 'utf-8')
      }
    })
  })

  server.listen(FRONTEND_BROWSER_PORT, '0.0.0.0', () => {
    console.log(`Frontend accessible via browser at http://localhost:${FRONTEND_BROWSER_PORT}/`)
  })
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
    // In production, we load from our local static server instead of file://
    // This ensures consistent behavior and fixes SPA refresh issues
    win.loadURL(`http://localhost:${FRONTEND_BROWSER_PORT}`)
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
  if (!process.env.VITE_DEV_SERVER_URL) {
    startFrontendServer()
  }
  createWindow()
})
