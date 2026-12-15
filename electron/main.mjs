// Learngu masaüstü uygulaması (Electron ana süreci).
// Next.js sunucusunu (electron/server.mjs) ayrı bir Node.js sürecinde başlatır ve pencerede gösterir.
// Veriler (veritabanı, yapay zekâ modelleri, ayarlar) kullanıcının uygulama veri klasöründe durur:
// Windows'ta %APPDATA%\Learngu

import { spawn } from "node:child_process";
import fs from "node:fs";
import net from "node:net";
import path from "node:path";
import { app, BrowserWindow, dialog, Menu, session, shell } from "electron";
import { setupAutoUpdate } from "./updater.mjs";

const isDev = !app.isPackaged;
const here = import.meta.dirname;
// Kaynak koddan: proje kökü. Kurulu uygulamada: resources/server (scripts/stage-desktop.mjs hazırlar)
const root = isDev ? path.resolve(here, "..") : path.join(process.resourcesPath, "server");
const nodeBin = isDev
  ? process.env.LEARNGU_NODE ?? "node"
  : path.join(process.resourcesPath, "node", process.platform === "win32" ? "node.exe" : "node");

// Geliştirirken/test ederken ayrı bir veri klasörü kullanılabilir
if (process.env.LEARNGU_USER_DATA) app.setPath("userData", process.env.LEARNGU_USER_DATA);
const dataDir = app.getPath("userData");
const logFile = path.join(dataDir, "logs", "server.log");

let server = null;
let win = null;
let origin = null;

if (!app.requestSingleInstanceLock()) {
  app.quit();
} else {
  app.on("second-instance", () => {
    if (!win) return;
    if (win.isMinimized()) win.restore();
    win.focus();
  });
  app.whenReady().then(main);
}

// Windows kurulumu Linux/macOS'ta Wine ile açılırsa yerel parçalar (Node.js, SQLite, yapay zekâ modeli) çalışmaz.
// Wine, system32 klasörüne kendi winecfg.exe dosyasını koyar; gerçek Windows'ta bu dosya yoktur.
const SOURCE_GUIDE = "https://github.com/berke-turk/learngu#running-from-source";
function runningUnderWine() {
  if (process.platform !== "win32") return false;
  const sys = path.join(process.env.SystemRoot ?? process.env.windir ?? "C:\\windows", "system32");
  return fs.existsSync(path.join(sys, "winecfg.exe")) || fs.existsSync(path.join(sys, "wineboot.exe"));
}

async function warnWine() {
  const tr = app.getLocale().toLowerCase().startsWith("tr");
  const { response } = await dialog.showMessageBox({
    type: "warning",
    title: "Learngu",
    message: tr ? "Learngu Wine ile çalışmıyor" : "Learngu does not run under Wine",
    detail: tr
      ? "Bu kurulum dosyası yalnızca Windows 10/11 içindir. Linux'ta ya da macOS'ta Learngu'yu kaynak koddan çalıştırabilirsin; adımlar GitHub sayfasında."
      : "This installer is for Windows 10/11 only. On Linux or macOS you can run Learngu from source; the steps are on the GitHub page.",
    buttons: tr ? ["Talimatları aç", "Yine de dene", "Kapat"] : ["Open instructions", "Try anyway", "Quit"],
    defaultId: 0,
    cancelId: 2,
    noLink: true,
  });
  if (response === 1) return true;
  if (response === 0) await shell.openExternal(SOURCE_GUIDE);
  app.quit();
  return false;
}

function freePort() {
  return new Promise((resolve, reject) => {
    const s = net.createServer();
    s.unref();
    s.on("error", reject);
    s.listen(0, "127.0.0.1", () => {
      const { port } = s.address();
      s.close(() => resolve(port));
    });
  });
}

function startServer(port) {
  fs.mkdirSync(path.dirname(logFile), { recursive: true });
  const log = fs.createWriteStream(logFile, { flags: "w" });
  const child = spawn(nodeBin, [path.join(root, "electron", "server.mjs")], {
    cwd: root,
    env: {
      ...process.env,
      NODE_ENV: "production",
      PORT: String(port),
      LEARNGU_ROOT: root,
      LEARNGU_DATA_DIR: dataDir,
      LEARNGU_DESKTOP: "1",
      DATABASE_URL: `file:${path.join(dataDir, "learngu.db")}`,
    },
    windowsHide: true,
  });
  return new Promise((resolve, reject) => {
    let ready = false;
    child.stdout.on("data", (buf) => {
      log.write(buf);
      if (!ready && buf.toString().includes("LEARNGU_READY")) {
        ready = true;
        resolve(child);
      }
    });
    child.stderr.on("data", (buf) => log.write(buf));
    child.on("error", reject);
    child.on("exit", (code) => {
      log.end();
      if (!ready) reject(new Error(`Sunucu açılamadı (çıkış kodu ${code}).`));
      else if (!app.isQuitting) {
        dialog.showErrorBox("Learngu", `Uygulama sunucusu beklenmedik şekilde kapandı.\n\nAyrıntılar: ${logFile}`);
        app.quit();
      }
    });
  });
}

const LOADING = `data:text/html;charset=utf-8,${encodeURIComponent(`<!doctype html><html><head><meta charset="utf-8">
<style>html,body{margin:0;height:100%;display:grid;place-items:center;font-family:system-ui,sans-serif;
background:#f7f6fd;color:#3b2f80}@media(prefers-color-scheme:dark){html,body{background:#16122b;color:#e6e1ff}}
.d{width:42px;height:42px;border-radius:50%;border:4px solid #6c4ef533;border-top-color:#6c4ef5;
animation:s 1s linear infinite;margin:0 auto 16px}@keyframes s{to{transform:rotate(360deg)}}</style></head>
<body><div><div class="d"></div><div>Learngu açılıyor…</div></div></body></html>`)}`;

function createWindow() {
  win = new BrowserWindow({
    width: 1200,
    height: 860,
    minWidth: 380,
    minHeight: 560,
    title: "Learngu",
    backgroundColor: "#f7f6fd",
    autoHideMenuBar: true,
    show: false,
    webPreferences: { contextIsolation: true, sandbox: true },
  });
  win.once("ready-to-show", () => win.show());
  win.on("closed", () => (win = null));

  // Uygulama dışı bağlantılar varsayılan tarayıcıda açılsın
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (!origin || !url.startsWith(origin)) shell.openExternal(url);
    return { action: "deny" };
  });
  win.webContents.on("will-navigate", (event, url) => {
    if (origin && !url.startsWith(origin) && !url.startsWith("data:")) {
      event.preventDefault();
      shell.openExternal(url);
    }
  });
  return win;
}

async function main() {
  if (runningUnderWine() && !(await warnWine())) return;
  if (!isDev) Menu.setApplicationMenu(null);
  // Mikrofon yalnızca uygulamanın kendi sayfaları için
  session.defaultSession.setPermissionRequestHandler((wc, permission, callback) => {
    callback(permission === "media" && Boolean(origin) && wc.getURL().startsWith(origin));
  });

  createWindow();
  await win.loadURL(LOADING);

  try {
    const port = await freePort();
    server = await startServer(port);
    origin = `http://127.0.0.1:${port}`;
    if (win) await win.loadURL(`${origin}/`);
    setupAutoUpdate({
      app,
      dialog,
      shell,
      getWindow: () => win,
      dataDir,
      log: (line) => fs.appendFile(path.join(dataDir, "logs", "update.log"), `${new Date().toISOString()} ${line}\n`, () => {}),
    });
  } catch (err) {
    dialog.showErrorBox(
      "Learngu açılamadı",
      `${err instanceof Error ? err.message : String(err)}\n\nAyrıntılar: ${logFile}`,
    );
    app.quit();
  }
}

app.on("before-quit", () => {
  app.isQuitting = true;
  server?.kill();
});

app.on("window-all-closed", () => app.quit());
