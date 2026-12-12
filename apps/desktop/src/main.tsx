import React from 'react';
import { createRoot } from 'react-dom/client';
import { darkColors, spacing, radius, fontSize } from '@guanying/design';
import App from './App';
import './styles.css';

function injectTokens(): void {
  const root = document.documentElement;
  const groups: Record<string, Record<string, string | number>> = {
    [`c`]: darkColors as unknown as Record<string, string>,
    [`sp`]: spacing,
    [`r`]: radius,
    [`fs`]: fontSize,
  };
  Object.entries(groups).forEach(([prefix, values]) => {
    Object.entries(values).forEach(([key, value]) => {
      const cssKey = `--${prefix}-${key.replace(/[A-Z]/g, (match) => `-${match.toLowerCase()}`)}`;
      root.style.setProperty(cssKey, String(value));
    });
  });
}

injectTokens();

createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
