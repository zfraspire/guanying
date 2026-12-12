import React, { useState } from 'react';
import type { ServerConfig } from '@guanying/core';
import { Icon } from '../components';
import { useSession } from '../session';
import { currentMode, toggleTheme, type ThemeMode } from '../theme';

export default function SetupScreen() {
  const { connect } = useSession();
  const [url, setUrl] = useState('');
  const [name, setName] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [type, setType] = useState<'jellyfin' | 'emby'>('jellyfin');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [themeMode, setThemeMode] = useState<ThemeMode>(() => currentMode());

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    const trimmed = url.trim().replace(/\/+$/, '');
    if (!trimmed || !username.trim() || !password) {
      setError('请填写服务器地址、用户名和密码');
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const config: ServerConfig = {
        id: `${type}:${trimmed}`,
        name: name.trim() || new URL(trimmed).host,
        url: trimmed,
        type,
        createdAt: Date.now(),
      };
      await connect(config, username.trim(), password);
    } catch (e) {
      setError(e instanceof Error ? e.message : '连接失败');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="setup-page">
      <div className="setup-glow" />
      <form className="setup-card" onSubmit={submit}>
        <button
          className="theme-toggle"
          type="button"
          aria-label="切换明暗模式"
          onClick={() => setThemeMode(toggleTheme())}
        >
          <Icon name={themeMode === 'dark' ? 'sun' : 'moon'} size={18} />
        </button>
        <img className="setup-brand" src="./brand-mark.svg" alt="观影" />
        <h1>观影</h1>
        <p className="setup-tagline">你的影音，一触即达</p>

        <label className="field">
          <span>服务器地址</span>
          <input value={url} onChange={(e) => setUrl(e.target.value)} placeholder="http://192.168.1.10:8096" autoCapitalize="none" />
        </label>
        <label className="field">
          <span>名称（可选）</span>
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder="我的家庭影院" />
        </label>
        <div className="field-row">
          <label className="field">
            <span>用户名</span>
            <input value={username} onChange={(e) => setUsername(e.target.value)} placeholder="用户名" autoCapitalize="none" />
          </label>
          <label className="field">
            <span>密码</span>
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="密码" />
          </label>
        </div>

        <div className="field">
          <span>服务器类型</span>
          <div className="segment">
            {(['jellyfin', 'emby'] as const).map((item) => (
              <button
                key={item}
                type="button"
                className={type === item ? 'segment-item active' : 'segment-item'}
                onClick={() => setType(item)}
              >
                {item === 'jellyfin' ? 'Jellyfin' : 'Emby'}
              </button>
            ))}
          </div>
        </div>

        {error ? <div className="form-error">{error}</div> : null}

        <button className="primary-button" type="submit" disabled={busy}>
          {busy ? <div className="spinner small" /> : '连接并登录'}
        </button>
        <p className="setup-footnote">数据仅保存在本机 · 不会上传</p>
      </form>
    </div>
  );
}
