import type { StorageAdapter } from '@guanying/core';

interface GuanyingBridge {
  storage: {
    get(key: string): Promise<string | null>;
    set(key: string, value: string): Promise<void>;
    remove(key: string): Promise<void>;
  };
  openExternal(url: string): Promise<void>;
}

declare global {
  interface Window {
    guanying?: GuanyingBridge;
  }
}

export const desktopStorage: StorageAdapter = {
  async get(key) {
    return (await window.guanying?.storage.get(key)) ?? null;
  },
  async set(key, value) {
    await window.guanying?.storage.set(key, value);
  },
  async remove(key) {
    await window.guanying?.storage.remove(key);
  },
};
