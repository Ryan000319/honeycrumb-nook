'use strict';

const { app, BrowserWindow, ipcMain, screen, session, shell } = require('electron');
const http = require('http');
const https = require('https');
const fs = require('fs');
const path = require('path');
const os = require('os');

const APP_VERSION = '5.15.0';
const CLOUD_ORIGIN = 'https://honeycrumb-nook.honeycrumb.workers.dev';
const HEALTH_URL = `${CLOUD_ORIGIN}/api/health`;
const MAX_PHOTO_BYTES = 12 * 1024 * 1024;
const SAFE_FILENAME_RE = /[^A-Za-z0-9._-]+/g;

const CANONICAL_MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.mp3': 'audio/mpeg',
  '.wav': 'audio/wav',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
};

const ALLOWED_PERMISSIONS = new Set([
  'media',
  'camera',
  'microphone',
  'audioCapture',
  'videoCapture',
  'fullscreen',
  'pointerLock',
  'clipboard-sanitized-write',
  'clipboard-read',
]);

const THERMAL_SENSORS = new Set(['k10temp', 'amdgpu', 'acpitz', 'zenpower']);

// Parse CLI flags
const cliArgs = process.argv.slice(1);
const isSmokeTest = cliArgs.includes('--smoke-test');
const forceOffline = cliArgs.includes('--offline');
const devUrlArg = cliArgs.find((arg) => arg.startsWith('--dev-url='));
const devUrl = devUrlArg ? devUrlArg.slice('--dev-url='.length).trim() : '';

// Detect Gamescope / Steam Gaming Mode
const isGamescope = Boolean(
  process.env.GAMESCOPE_WAYLAND_DISPLAY ||
  process.env.SteamGamepadUI ||
  process.env.SteamTenfoot ||
  (process.env.DESKTOP_SESSION || '').toLowerCase().includes('gamescope')
);

// App identity and RDNA 2 Steam Deck GPU/media switches before app.whenReady()
app.setName('Second Home');
if (typeof app.setAppUserModelId === 'function') {
  app.setAppUserModelId('SecondHome');
}
if (typeof app.setDesktopName === 'function') {
  app.setDesktopName('second-home.desktop');
}

app.commandLine.appendSwitch('enable-gpu-rasterization');
app.commandLine.appendSwitch('enable-zero-copy');
app.commandLine.appendSwitch('ignore-gpu-blocklist');
app.commandLine.appendSwitch('autoplay-policy', 'no-user-gesture-required');
app.commandLine.appendSwitch('force-device-scale-factor', '1');
app.commandLine.appendSwitch('class', 'SecondHome');
if (process.env.DISPLAY) {
  app.commandLine.appendSwitch('ozone-platform', 'x11');
}

let mainWindow = null;
let bundleServer = null;
let localBundlePort = 0;
let isShuttingDown = false;

// Single-instance lock (skipped during --smoke-test)
const hasSingleInstanceLock = isSmokeTest ? true : app.requestSingleInstanceLock();
if (!hasSingleInstanceLock) {
  app.quit();
} else {
  app.on('second-instance', () => {
    if (mainWindow && !mainWindow.isDestroyed()) {
      if (mainWindow.isMinimized()) mainWindow.restore();
      mainWindow.show();
      mainWindow.focus();
    }
  });
}

function getPicturesDir() {
  return path.join(os.homedir(), 'Pictures', 'SecondHome');
}

function readTrimmedFile(filePath) {
  try {
    return fs.readFileSync(filePath, 'utf8').trim();
  } catch {
    return '';
  }
}

function readBatteryInfo() {
  let batteryPct = null;
  let charging = false;
  let batteryStatus = null;
  const candidates = ['BAT1', 'BAT0'];

  for (const name of candidates) {
    const dir = path.join('/sys/class/power_supply', name);
    const capRaw = readTrimmedFile(path.join(dir, 'capacity'));
    if (!/^\d+$/.test(capRaw)) continue;
    const pct = Math.max(0, Math.min(100, parseInt(capRaw, 10)));
    const statusRaw = readTrimmedFile(path.join(dir, 'status'));
    const statusLower = statusRaw.toLowerCase();
    batteryPct = pct;
    batteryStatus = statusRaw || null;
    charging = statusLower === 'charging' || statusLower === 'full';
    break;
  }

  return { batteryPct, charging, batteryStatus };
}

function readThermalInfo() {
  let highestTempC = null;
  let k10TempC = null;
  let amdgpuTempC = null;
  const hwmonRoot = '/sys/class/hwmon';

  try {
    const entries = fs.readdirSync(hwmonRoot);
    for (const entry of entries) {
      const hwDir = path.join(hwmonRoot, entry);
      const sensorName = readTrimmedFile(path.join(hwDir, 'name')).toLowerCase();
      if (!THERMAL_SENSORS.has(sensorName)) continue;

      let files = [];
      try {
        files = fs.readdirSync(hwDir);
      } catch {
        continue;
      }

      for (const file of files) {
        if (!/^temp\d+_input$/.test(file)) continue;
        const raw = readTrimmedFile(path.join(hwDir, file));
        if (!/^\d+$/.test(raw)) continue;
        const milliC = parseInt(raw, 10);
        const tempC = Math.round((milliC / 1000) * 10) / 10;
        if (tempC <= 0 || tempC > 150) continue;

        if (highestTempC === null || tempC > highestTempC) {
          highestTempC = tempC;
        }
        if (sensorName === 'k10temp' && (k10TempC === null || tempC > k10TempC)) {
          k10TempC = tempC;
        }
        if (sensorName === 'amdgpu' && (amdgpuTempC === null || tempC > amdgpuTempC)) {
          amdgpuTempC = tempC;
        }
      }
    }
  } catch {
    // Ignore missing sysfs hwmon on non-Linux hosts
  }

  return {
    apuTempC: highestTempC,
    cpuTempC: k10TempC,
    gpuTempC: amdgpuTempC,
  };
}

function hasWebcamDevice() {
  try {
    const entries = fs.readdirSync('/dev');
    return entries.some((name) => /^video\d+$/.test(name));
  } catch {
    return false;
  }
}

function collectTelemetry() {
  const { batteryPct, charging, batteryStatus } = readBatteryInfo();
  const { apuTempC, cpuTempC, gpuTempC } = readThermalInfo();
  let refreshHz = 60;
  try {
    const primary = screen.getPrimaryDisplay();
    if (primary && Number.isFinite(primary.displayFrequency) && primary.displayFrequency > 0) {
      refreshHz = Math.round(primary.displayFrequency);
    }
  } catch {
    refreshHz = 60;
  }

  return {
    ok: true,
    batteryPct,
    charging,
    batteryStatus,
    apuTempC,
    cpuTempC,
    gpuTempC,
    refreshHz,
    isGamescope,
    gamescope: isGamescope,
    hasWebcam: hasWebcamDevice(),
    picturesDir: getPicturesDir(),
    appVersion: APP_VERSION,
    runtime: 'electron-native',
    platform: process.platform,
    arch: process.arch,
  };
}

function sanitizePhotoFilename(rawName, requiredExt) {
  const stamp = Date.now();
  const fallback = `second-home-${stamp}${requiredExt}`;
  if (!rawName || typeof rawName !== 'string') return fallback;

  const base = path.basename(rawName);
  const cleaned = base.replace(SAFE_FILENAME_RE, '-').replace(/^[.-]+|[.-]+$/g, '');
  if (!cleaned) return fallback;

  const lower = cleaned.toLowerCase();
  const knownExt = ['.png', '.jpg', '.jpeg', '.webp'].find((ext) => lower.endsWith(ext));
  let stem = knownExt ? cleaned.slice(0, -knownExt.length) : cleaned;
  stem = stem.replace(/[.-]+$/g, '');
  if (!stem) return fallback;

  const maxStemLen = Math.max(8, 96 - requiredExt.length);
  return `${stem.slice(0, maxStemLen)}${requiredExt}`;
}

function startBundleServer(bundleDir) {
  const bundleRoot = path.resolve(bundleDir);
  return new Promise((resolve, reject) => {
    const server = http.createServer((req, res) => {
      if (req.method !== 'GET' && req.method !== 'HEAD') {
        res.writeHead(405, { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' });
        res.end('Method Not Allowed');
        return;
      }

      let pathname = '/';
      try {
        const parsed = new URL(req.url || '/', 'http://127.0.0.1');
        pathname = decodeURIComponent(parsed.pathname || '/');
      } catch {
        res.writeHead(400, { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' });
        res.end('Bad Request');
        return;
      }

      if (pathname === '/' || pathname === '') {
        pathname = '/index.html';
      }

      const relPath = pathname.replace(/^\/+/, '');
      let targetPath = path.resolve(bundleRoot, relPath);
      if (targetPath !== bundleRoot && !targetPath.startsWith(bundleRoot + path.sep)) {
        res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' });
        res.end('Forbidden');
        return;
      }

      let stat = null;
      try {
        stat = fs.statSync(targetPath);
      } catch {
        stat = null;
      }

      if (!stat || !stat.isFile()) {
        const hasExt = Boolean(path.extname(targetPath));
        if (!hasExt) {
          targetPath = path.join(bundleRoot, 'index.html');
          try {
            stat = fs.statSync(targetPath);
          } catch {
            stat = null;
          }
        }
      }

      if (!stat || !stat.isFile()) {
        res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' });
        res.end('Not Found');
        return;
      }

      const ext = path.extname(targetPath).toLowerCase();
      const contentType = CANONICAL_MIME[ext] || 'application/octet-stream';

      res.writeHead(200, {
        'Content-Type': contentType,
        'Content-Length': stat.size,
        'Cache-Control': 'no-store',
      });

      if (req.method === 'HEAD') {
        res.end();
        return;
      }

      const stream = fs.createReadStream(targetPath);
      stream.on('error', () => {
        if (!res.headersSent) {
          res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' });
        }
        res.end();
      });
      stream.pipe(res);
    });

    server.on('error', reject);
    server.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      if (!addr || typeof addr === 'string') {
        reject(new Error('Failed to resolve local bundle server port'));
        return;
      }
      bundleServer = server;
      localBundlePort = addr.port;
      resolve(localBundlePort);
    });
  });
}

function stopBundleServer() {
  if (!bundleServer) return;
  const srv = bundleServer;
  bundleServer = null;
  try {
    srv.close();
  } catch {
    // Ignore close errors
  }
}

function checkCloudHealth(timeoutMs = 1500) {
  return new Promise((resolve) => {
    let settled = false;
    const finish = (ok) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      resolve(ok);
    };

    const req = https.get(HEALTH_URL, { timeout: timeoutMs }, (res) => {
      res.resume();
      finish(res.statusCode >= 200 && res.statusCode < 400);
    });

    const timer = setTimeout(() => {
      req.destroy();
      finish(false);
    }, timeoutMs);

    req.on('timeout', () => {
      req.destroy();
      finish(false);
    });
    req.on('error', () => finish(false));
  });
}

function withDeckQueryParams(rawUrl) {
  try {
    const parsed = new URL(rawUrl);
    if (!parsed.searchParams.has('platform')) {
      parsed.searchParams.set('platform', 'steamdeck');
    }
    if (!parsed.searchParams.has('nativeDeck')) {
      parsed.searchParams.set('nativeDeck', '1');
    }
    return parsed.toString();
  } catch {
    return rawUrl;
  }
}

function configureSession() {
  const ses = session.defaultSession;

  ses.setPermissionRequestHandler((_webContents, permission, callback) => {
    callback(ALLOWED_PERMISSIONS.has(permission));
  });

  ses.setPermissionCheckHandler((_webContents, permission) => {
    return ALLOWED_PERMISSIONS.has(permission);
  });

  ses.webRequest.onBeforeSendHeaders(
    { urls: ['*://*.youtube.com/*', '*://*.youtube-nocookie.com/*'] },
    (details, callback) => {
      const headers = { ...details.requestHeaders };
      const keys = Object.keys(headers);
      const hasReferer = keys.some((k) => k.toLowerCase() === 'referer');
      const hasOrigin = keys.some((k) => k.toLowerCase() === 'origin');
      if (!hasReferer) {
        headers.Referer = `${CLOUD_ORIGIN}/`;
      }
      if (!hasOrigin) {
        headers.Origin = CLOUD_ORIGIN;
      }
      callback({ requestHeaders: headers });
    }
  );
}

function registerIpcHandlers() {
  ipcMain.handle('deck:getTelemetry', () => {
    return collectTelemetry();
  });

  ipcMain.handle('deck:savePhoto', (_event, payload) => {
    try {
      const dataUrl = typeof payload?.dataUrl === 'string' ? payload.dataUrl : '';
      const match = dataUrl.match(/^data:image\/(png|jpeg|webp);base64,([A-Za-z0-9+/=\r\n]+)$/);
      if (!match) {
        return { ok: false, error: 'invalid_image_data' };
      }

      const subtype = match[1];
      const base64Body = match[2].replace(/\s+/g, '');
      const estimatedBytes = Math.floor((base64Body.length * 3) / 4);
      if (estimatedBytes <= 0 || estimatedBytes > MAX_PHOTO_BYTES + 64) {
        return { ok: false, error: 'photo_too_large' };
      }

      const buffer = Buffer.from(base64Body, 'base64');
      if (buffer.length === 0 || buffer.length > MAX_PHOTO_BYTES) {
        return { ok: false, error: 'photo_too_large' };
      }

      const ext = subtype === 'jpeg' ? '.jpg' : subtype === 'webp' ? '.webp' : '.png';
      const safeName = sanitizePhotoFilename(payload?.filename, ext);
      const picturesDir = getPicturesDir();
      fs.mkdirSync(picturesDir, { recursive: true });

      const fullPath = path.resolve(picturesDir, safeName);
      if (!fullPath.startsWith(path.resolve(picturesDir) + path.sep)) {
        return { ok: false, error: 'invalid_path' };
      }

      fs.writeFileSync(fullPath, buffer);
      return {
        ok: true,
        path: fullPath,
        dir: picturesDir,
        filename: safeName,
        bytes: buffer.length,
      };
    } catch (err) {
      return { ok: false, error: err && err.message ? err.message : 'save_failed' };
    }
  });

  ipcMain.handle('deck:openPicturesFolder', async () => {
    try {
      const dir = getPicturesDir();
      fs.mkdirSync(dir, { recursive: true });
      const errMsg = await shell.openPath(dir);
      if (errMsg) {
        return { ok: false, dir, error: errMsg };
      }
      return { ok: true, dir };
    } catch (err) {
      return { ok: false, dir: getPicturesDir(), error: err && err.message ? err.message : 'open_failed' };
    }
  });

  ipcMain.handle('deck:toggleFullscreen', () => {
    if (!mainWindow || mainWindow.isDestroyed()) {
      return { ok: false, fullscreen: false };
    }
    const next = !mainWindow.isFullScreen();
    mainWindow.setFullScreen(next);
    return { ok: true, fullscreen: mainWindow.isFullScreen() };
  });

  ipcMain.handle('deck:quit', () => {
    isShuttingDown = true;
    stopBundleServer();
    setTimeout(() => {
      app.quit();
    }, 30);
    return { ok: true };
  });
}

function createMainWindow(startUrl, fallbackUrl) {
  const iconPath = path.join(__dirname, '..', '..', 'assets', 'icon-256.png');

  mainWindow = new BrowserWindow({
    width: 1280,
    height: 800,
    minWidth: 800,
    minHeight: 500,
    show: !isSmokeTest,
    backgroundColor: '#FFF5E2',
    autoHideMenuBar: true,
    fullscreen: !isSmokeTest && isGamescope,
    icon: iconPath,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false,
      backgroundThrottling: true,
      spellcheck: false,
    },
  });

  mainWindow.setMenuBarVisibility(false);

  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    try {
      const parsed = new URL(url);
      const isHttp = parsed.protocol === 'http:' || parsed.protocol === 'https:';
      const isYoutubeEmbed =
        /(^|\.)youtube(-nocookie)?\.com$/i.test(parsed.hostname) &&
        parsed.pathname.startsWith('/embed');
      if (isHttp && !isYoutubeEmbed) {
        shell.openExternal(url).catch(() => {});
      }
    } catch {
      // Ignore malformed popup URLs
    }
    return { action: 'deny' };
  });

  let usedFallback = false;

  if (isSmokeTest) {
    let smokeDone = false;
    const finishSmoke = (code, errMsg) => {
      if (smokeDone) return;
      smokeDone = true;
      clearTimeout(watchdog);
      if (errMsg) {
        process.stderr.write(`SMOKE_FAIL ${errMsg}\n`);
      }
      stopBundleServer();
      app.exit(code);
    };

    const watchdog = setTimeout(() => {
      finishSmoke(1, 'timeout after 12000ms');
    }, 12000);

    mainWindow.webContents.on('render-process-gone', (_event, details) => {
      finishSmoke(1, `render-process-gone: ${details?.reason || 'unknown'}`);
    });

    mainWindow.webContents.on('did-fail-load', (_event, errorCode, errorDesc) => {
      finishSmoke(1, `did-fail-load ${errorCode}: ${errorDesc}`);
    });

    mainWindow.webContents.once('did-finish-load', () => {
      setTimeout(async () => {
        try {
          const result = await mainWindow.webContents.executeJavaScript(
            `(async () => {
              const nativeApi = window.SecondHomeDeckNative;
              if (!nativeApi || nativeApi.isNative !== true) {
                throw new Error('SecondHomeDeckNative.isNative is not true');
              }
              const telemetry = await nativeApi.getTelemetry();
              return {
                isNative: nativeApi.isNative,
                version: nativeApi.version,
                platformAttr: document.documentElement?.dataset?.platform || '',
                title: document.title || '',
                telemetry,
              };
            })()`,
            true
          );

          if (!result || result.isNative !== true || !result.telemetry || result.telemetry.ok !== true) {
            finishSmoke(1, 'invalid smoke test payload');
            return;
          }

          process.stdout.write(`SMOKE_OK ${JSON.stringify(result)}\n`);
          finishSmoke(0);
        } catch (err) {
          finishSmoke(1, err && err.message ? err.message : String(err));
        }
      }, 800);
    });
  } else {
    mainWindow.webContents.on('did-fail-load', (_event, _code, _desc, validatedUrl, isMainFrame) => {
      if (!isMainFrame || usedFallback || !fallbackUrl) return;
      if (validatedUrl && validatedUrl.startsWith(`http://127.0.0.1:${localBundlePort}`)) return;
      usedFallback = true;
      mainWindow.loadURL(fallbackUrl).catch(() => {});
    });
  }

  mainWindow.on('closed', () => {
    mainWindow = null;
  });

  mainWindow.loadURL(startUrl).catch((err) => {
    if (isSmokeTest) {
      process.stderr.write(`SMOKE_FAIL loadURL: ${err && err.message ? err.message : String(err)}\n`);
      stopBundleServer();
      app.exit(1);
    } else if (!usedFallback && fallbackUrl) {
      usedFallback = true;
      mainWindow.loadURL(fallbackUrl).catch(() => {});
    }
  });
}

if (hasSingleInstanceLock) {
  app.on('before-quit', () => {
    isShuttingDown = true;
    stopBundleServer();
  });

  app.on('window-all-closed', () => {
    isShuttingDown = true;
    stopBundleServer();
    app.quit();
  });

  app.whenReady().then(async () => {
    try {
      configureSession();
      registerIpcHandlers();

      const bundleDir = path.join(__dirname, 'bundle');
      const port = await startBundleServer(bundleDir);
      const localUrl = `http://127.0.0.1:${port}/?platform=steamdeck&nativeDeck=1`;
      let targetUrl = localUrl;

      if (!isSmokeTest) {
        if (devUrl && /^https?:\/\//i.test(devUrl)) {
          targetUrl = withDeckQueryParams(devUrl);
        } else if (!forceOffline) {
          const online = await checkCloudHealth(1500);
          if (online) {
            targetUrl = `${CLOUD_ORIGIN}/?platform=steamdeck&nativeDeck=1`;
          }
        }
      }

      if (!isShuttingDown) {
        createMainWindow(targetUrl, localUrl);
      }
    } catch (err) {
      process.stderr.write(`Second Home startup error: ${err && err.message ? err.message : String(err)}\n`);
      stopBundleServer();
      app.exit(1);
    }
  });
}
