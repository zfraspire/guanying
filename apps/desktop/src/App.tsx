import React, { useCallback, useState } from 'react';
import type { ServerConfig } from '@guanying/core';
import { Icon } from './components';
import { SessionProvider, useSession } from './session';
import { currentMode, toggleTheme, type ThemeMode } from './theme';
import SetupScreen from './screens/SetupScreen';
import HomeScreen from './screens/HomeScreen';
import SearchScreen from './screens/SearchScreen';
import LibraryIndexScreen from './screens/LibraryIndexScreen';
import LibraryScreen from './screens/LibraryScreen';
import DetailScreen from './screens/DetailScreen';
import PlayerScreen from './screens/PlayerScreen';

type Route =
  | { name: 'home' }
  | { name: 'search' }
  | { name: 'library' }
  | { name: 'libraryDetail'; id: string; title: string }
  | { name: 'detail'; id: string }
  | { name: 'player'; id: string };

function Shell() {
  const { ready, client, servers, switchServer, disconnect } = useSession();
  const [route, setRoute] = useState<Route>({ name: 'home' });
  const [stack, setStack] = useState<Route[]>([]);
  const [themeMode, setThemeMode] = useState<ThemeMode>(() => currentMode());

  const navigate = useCallback((next: Route) => {
    setStack((prev) => [...prev, route]);
    setRoute(next);
  }, [route]);

  const goTab = useCallback((name: 'home' | 'search' | 'library') => {
    setStack([]);
    if (name === 'home') setRoute({ name: 'home' });
    else if (name === 'search') setRoute({ name: 'search' });
    else setRoute({ name: 'library' });
  }, []);

  const back = useCallback(() => {
    setStack((prev) => {
      if (!prev.length) return prev;
      setRoute(prev[prev.length - 1]);
      return prev.slice(0, -1);
    });
  }, []);

  if (!ready) {
    return <div className="boot"><div className="spinner" /></div>;
  }

  if (!client) return <SetupScreen />;

  const tab = route.name === 'libraryDetail' || route.name === 'library' ? 'library' : route.name;

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <img className="brand-mark" src="./brand-mark.svg" alt="" />
          <span>观影</span>
        </div>

        <nav className="nav">
          <button className={tab === 'home' ? 'nav-item active' : 'nav-item'} onClick={() => goTab('home')} type="button">
            <Icon name="home" size={19} /> 首页
          </button>
          <button className={tab === 'search' ? 'nav-item active' : 'nav-item'} onClick={() => goTab('search')} type="button">
            <Icon name="search" size={19} /> 搜索
          </button>
          <button className={tab === 'library' ? 'nav-item active' : 'nav-item'} onClick={() => goTab('library')} type="button">
            <Icon name="grid" size={19} /> 媒体库
          </button>
        </nav>

        <div className="sidebar-bottom">
          {servers.length > 1 ? (
            <div className="server-list">
              <span className="server-label">切换服务器</span>
              {servers.map((server: ServerConfig) => (
                <button
                  key={server.id}
                  className={server.id === client.server.id ? 'server-item active' : 'server-item'}
                  onClick={() => { void switchServer(server.id); goTab('home'); }}
                  type="button"
                >
                  <Icon name="server" size={15} /> <span>{server.name}</span>
                </button>
              ))}
            </div>
          ) : null}
          <div className="server-info">
            <Icon name="server" size={16} />
            <div>
              <strong>{client.server.name}</strong>
              <span>{client.server.type === 'jellyfin' ? 'Jellyfin' : 'Emby'} · {client.server.username}</span>
            </div>
          </div>
          <button className="nav-item subtle" onClick={() => setThemeMode(toggleTheme())} type="button">
            <Icon name={themeMode === 'dark' ? 'sun' : 'moon'} size={18} />
            {themeMode === 'dark' ? '切换到明亮' : '切换到暗色'}
          </button>
          <button className="nav-item subtle" onClick={() => { void disconnect(); goTab('home'); }} type="button">
            <Icon name="logout" size={18} /> 退出登录
          </button>
        </div>
      </aside>

      <main className="main">
        {route.name === 'home' ? (
          <HomeScreen
            onOpen={(id) => navigate({ name: 'detail', id })}
            onOpenLibrary={(id, title) => navigate({ name: 'libraryDetail', id, title })}
            onSeeAll={() => goTab('library')}
          />
        ) : null}
        {route.name === 'search' ? <SearchScreen onOpen={(id) => navigate({ name: 'detail', id })} /> : null}
        {route.name === 'library' ? (
          <LibraryIndexScreen onOpenLibrary={(id, title) => navigate({ name: 'libraryDetail', id, title })} />
        ) : null}
        {route.name === 'libraryDetail' ? (
          <LibraryScreen
            libraryId={route.id}
            title={route.title}
            onBack={back}
            onOpen={(id) => navigate({ name: 'detail', id })}
          />
        ) : null}
        {route.name === 'detail' ? (
          <DetailScreen id={route.id} onBack={back} onPlay={(id) => navigate({ name: 'player', id })} />
        ) : null}
        {route.name === 'player' ? <PlayerScreen id={route.id} onBack={back} /> : null}
      </main>
    </div>
  );
}

export default function App() {
  return (
    <SessionProvider>
      <Shell />
    </SessionProvider>
  );
}
