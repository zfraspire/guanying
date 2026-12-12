import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import { applyTheme } from './theme';
import './styles.css';

applyTheme();

// 系统主题变化时刷新（「跟随系统」偏好下生效）
window.matchMedia?.('(prefers-color-scheme: dark)').addEventListener('change', applyTheme);

createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
