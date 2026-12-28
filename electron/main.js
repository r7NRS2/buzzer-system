"use strict";

const { app, BrowserWindow, Menu, Tray, nativeImage, shell, dialog } = require("electron");

const APP_ORIGIN = "https://buzzer-system-r57i.onrender.com";
const APP_URL = APP_ORIGIN + "/?desktop=1";
const isBrowserMode = process.argv.includes("--browser");
let mainWindow = null;
let tray = null;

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

function isTrustedAppUrl(value) {
  try { return new URL(value).origin === APP_ORIGIN; }
  catch { return false; }
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1280, height: 840, minWidth: 900, minHeight: 620,
    show: false, autoHideMenuBar: true,
    title: "Buzzer Arena — لوحة الحكم",
    backgroundColor: "#101827",
    webPreferences: { contextIsolation: true, nodeIntegration: false, sandbox: true }
  });
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    if (isTrustedAppUrl(url)) return { action: "allow" };
    if (url.startsWith("https://")) shell.openExternal(url);
    return { action: "deny" };
  });
  mainWindow.webContents.on("will-navigate", (event, url) => {
    if (!isTrustedAppUrl(url)) event.preventDefault();
  });
  mainWindow.once("ready-to-show", () => mainWindow.show());
  mainWindow.on("closed", () => { mainWindow = null; });
  mainWindow.webContents.on("did-fail-load", (_event, errorCode, errorDescription, validatedURL) => {
    if (errorCode === -3) return;
    if (validatedURL && isTrustedAppUrl(validatedURL)) {
      dialog.showErrorBox("Buzzer Arena", "تعذر الاتصال بخدمة اللعبة. تحقق من الإنترنت وحاول مجددًا.\n" + errorDescription);
    }
  });
  mainWindow.loadURL(APP_URL);
}

function createTray() {
  const svg = '<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 32 32"><rect width="32" height="32" rx="8" fill="#2563eb"/><circle cx="16" cy="16" r="7" fill="#fff"/><path d="M16 3v5M16 24v5M3 16h5M24 16h5" stroke="#fff" stroke-width="2" stroke-linecap="round"/></svg>';
  tray = new Tray(nativeImage.createFromDataURL("data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg)));
  tray.setToolTip("Buzzer Arena — الحكم");
  tray.setContextMenu(Menu.buildFromTemplate([
    { label: "فتح لوحة الحكم", click: () => shell.openExternal(APP_URL) },
    { type: "separator" }, { label: "إغلاق", click: () => app.quit() }
  ]));
  tray.on("double-click", () => shell.openExternal(APP_URL));
}

if (hasSingleInstanceLock) {
  app.whenReady().then(() => {
    if (isBrowserMode) { createTray(); shell.openExternal(APP_URL); }
    else createWindow();
  });
  app.on("window-all-closed", () => { if (process.platform !== "darwin") app.quit(); });
}
