import { contextBridge, ipcRenderer } from 'electron';

contextBridge.exposeInMainWorld('guanying', {
  storage: {
    get: (key: string): Promise<string | null> => ipcRenderer.invoke('storage:get', key),
    set: (key: string, value: string): Promise<void> => ipcRenderer.invoke('storage:set', key, value),
    remove: (key: string): Promise<void> => ipcRenderer.invoke('storage:remove', key),
  },
  openExternal: (url: string): Promise<void> => ipcRenderer.invoke('shell:openExternal', url),
});
