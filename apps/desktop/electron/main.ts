import { app, BrowserWindow, ipcMain, shell } from 'electron';
import fs from 'node:fs';
import path from 'node:path';

const isDev = !app.isPackaged;

function storePath(): string {
  return path.join(app.getPath('userData'), 'guanying-store.json');
}

function readStore(): Record<string, string> {
  try {
    return JSON.parse(fs.readFileSync(storePath(), 'utf8')) as Record<string, string>;
  } catch {
    return {};
  }
}

function writeStore(data: Record<string, string>): void {
  fs.mkdirSync(path.dirname(storePath()), { recursive: true });
  fs.writeFileSync(storePath(), JSON.stringify(data), 'utf8');
}

ipcMain.handle('storage:get', (_event, key: string) => readStore()[key] ?? null);
ipcMain.handle('storage:set', (_event, key: string, value: string) => {
  const data = readStore();
  data[key] = value;
  writeStore(data);
});
ipcMain.handle('storage:remove', (_event, key: string) => {
  const data = readStore();
  delete data[key];
  writeStore(data);
});
ipcMain.handle('shell:openExternal', (_event, url: string) => shell.openExternal(url));

function createWindow(): void {
  const window = new BrowserWindow({
    width: 1360,
    height: 860,
    minWidth: 980,
    minHeight: 620,
    backgroundColor: '#0A0A10',
    titleBarStyle: 'hiddenInset',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false,
    },
  });

  if (isDev) {
    void window.loadURL('http://localhost:5173');
  } else {
    void window.loadFile(path.join(__dirname, '../dist/index.html'));
  }
}

app.whenReady().then(() => {
  createWindow();
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
