import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { GuanyingClient, ServerStore, type ServerConfig } from '@guanying/core';
import { desktopStorage } from './storage';

interface SessionValue {
  ready: boolean;
  client: GuanyingClient | null;
  servers: ServerConfig[];
  connect: (config: ServerConfig, username: string, password: string) => Promise<void>;
  switchServer: (id: string) => Promise<void>;
  disconnect: () => Promise<void>;
}

const SessionContext = createContext<SessionValue | null>(null);

export function SessionProvider({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false);
  const [client, setClient] = useState<GuanyingClient | null>(null);
  const [servers, setServers] = useState<ServerConfig[]>([]);
  const store = new ServerStore(desktopStorage);

  useEffect(() => {
    (async () => {
      try {
        const all = await store.list();
        const activeId = await store.getActiveId();
        const active = all.find((item) => item.id === activeId) ?? all[0];
        setServers(all);
        if (active) {
          const next = new GuanyingClient({ server: active, storage: desktopStorage });
          setClient((await next.validateSession()) ? next : null);
        }
      } finally {
        setReady(true);
      }
    })();
  }, []);

  const connect = useCallback(
    async (config: ServerConfig, username: string, password: string) => {
      const next = new GuanyingClient({ server: config, storage: desktopStorage });
      await next.authenticate(username, password);
      setClient(next);
      setServers(await store.list());
    },
    [],
  );

  const switchServer = useCallback(async (id: string) => {
    const target = await store.get(id);
    if (!target) return;
    await store.setActiveId(id);
    const next = new GuanyingClient({ server: target, storage: desktopStorage });
    setClient((await next.validateSession()) ? next : null);
  }, []);

  const disconnect = useCallback(async () => {
    await desktopStorage.remove('guanying.activeServer');
    setClient(null);
  }, []);

  return (
    <SessionContext.Provider value={{ ready, client, servers, connect, switchServer, disconnect }}>
      {children}
    </SessionContext.Provider>
  );
}

export function useSession(): SessionValue {
  const value = useContext(SessionContext);
  if (!value) throw new Error('useSession must be used inside SessionProvider');
  return value;
}
