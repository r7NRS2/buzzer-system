"use strict";

const { app, BrowserWindow, Menu, Tray, nativeImage, shell } = require("electron");
const path = require("node:path");

const HOST = "127.0.0.1";
const PORT = 3137;
const APP_URL = `http://${HOST}:${PORT}`;
const isBrowserMode = process.argv.includes("--browser");
let mainWindow = null;
let tray = null;
let serverStarted = false;

const hasSingleInstanceLock = app.requestSingleInstanceLock();
if (!hasSingleInstanceLock) app.quit();

if (hasSingleInstanceLock) {
  app.on("second-instance", () => {
    if (mainWindow) {
      if (mainWindow.isMinimized()) mainWindow.restore();
      mainWindow.focus();
    } else if (isBrowserMode) {
      shell.openExternal(APP_URL);
    }
  });
}

function startLocalServer() {
  if (serverStarted) return;
  serverStarted = true;
  process.env.APP_ENV = "desktop";
  process.env.HOST = HOST;
  process.env.PORT = String(PORT);
  delete process.env.SUPABASE_URL;
  delete process.env.SUPABASE_ANON_KEY;
  require(path.join(__dirname, "..", "server.js"));
}

async function waitForServer() {
  const deadline = Date.now() + 15_000;
  while (Date.now() < deadline) {
    try {
      const response = await fetch(`${APP_URL}/health`);
      if (response.ok) return;
    } catch {}
    await new Promise((resolve) => setTimeout(resolve, 250));
  }
  throw new Error("تعذر تشغيل خادم Buzzer Arena على المنفذ المحلي.");
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1280,
    height: 820,
    minWidth: 900,
    minHeight: 620,
    show: false,
    autoHideMenuBar: true,
    title: "Buzzer Arena",
    backgroundColor: "#101827",
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true
    }
  });

  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith(APP_URL)) return { action: "allow" };
    shell.openExternal(url);
    return { action: "deny" };
  });

  mainWindow.webContents.on("will-navigate", (event, url) => {
    if (!url.startsWith(APP_URL)) event.preventDefault();
  });

  mainWindow.once("ready-to-show", () => mainWindow.show());
  mainWindow.on("closed", () => { mainWindow = null; });
  mainWindow.loadURL(APP_URL);
}

function createTray() {
  const svg = '<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 32 32"><rect width="32" height="32" rx="8" fill="#2563eb"/><circle cx="16" cy="16" r="7" fill="#fff"/><path d="M16 3v5M16 24v5M3 16h5M24 16h5" stroke="#fff" stroke-width="2" stroke-linecap="round"/></svg>';
  tray = new Tray(nativeImage.createFromDataURL(`data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`));
  tray.setToolTip("Buzzer Arena يعمل محليًا");
  tray.setContextMenu(Menu.buildFromTemplate([
    { label: "فتح Buzzer Arena في المتصفح", click: () => shell.openExternal(APP_URL) },
    { type: "separator" },
    { label: "إيقاف الخادم والخروج", click: () => app.quit() }
  ]));
  tray.on("double-click", () => shell.openExternal(APP_URL));
}

if (hasSingleInstanceLock) {
  app.whenReady().then(async () => {
    try {
      startLocalServer();
      await waitForServer();
      if (isBrowserMode) {
        createTray();
        await shell.openExternal(APP_URL);
      } else {
        createWindow();
      }
    } catch (error) {
      const { dialog } = require("electron");
      dialog.showErrorBox("Buzzer Arena", error.message);
      app.quit();
    }
  });

  app.on("window-all-closed", () => {
    if (process.platform !== "darwin") app.quit();
  });
}
