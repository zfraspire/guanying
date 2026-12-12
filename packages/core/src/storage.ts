/**
 * 平台无关的持久化抽象。
 * 移动端注入 AsyncStorage 适配器，桌面端注入 localStorage 适配器。
 */
export interface StorageAdapter {
  get(key: string): Promise<string | null>;
  set(key: string, value: string): Promise<void>;
  remove(key: string): Promise<void>;
}

export function createMemoryStorage(): StorageAdapter {
  const map = new Map<string, string>();
  return {
    async get(key) {
      return map.get(key) ?? null;
    },
    async set(key, value) {
      map.set(key, value);
    },
    async remove(key) {
      map.delete(key);
    },
  };
}

export const memoryStorage = createMemoryStorage();
