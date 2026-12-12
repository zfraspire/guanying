import { darkColors, lightColors, spacing, radius, fontSize } from '@guanying/design';

export type ThemeMode = 'light' | 'dark';
export type ThemePref = ThemeMode | 'system';

const STORAGE_KEY = 'guanying.themePref';

/** 默认明亮 */
export function getPref(): ThemePref {
  try {
    const value = localStorage.getItem(STORAGE_KEY);
    if (value === 'light' || value === 'dark' || value === 'system') return value;
  } catch {
    // localStorage 不可用时回退默认
  }
  return 'light';
}

export function currentMode(): ThemeMode {
  const pref = getPref();
  if (pref === 'system') {
    return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
  return pref;
}

/** 把设计 token 写入 CSS 变量，切换主题时即时生效 */
export function applyTheme(): ThemeMode {
  const mode = currentMode();
  const root = document.documentElement;
  const groups: Record<string, Record<string, string | number>> = {
    c: (mode === 'dark' ? darkColors : lightColors) as unknown as Record<string, string>,
    sp: spacing,
    r: radius,
    fs: fontSize,
  };
  Object.entries(groups).forEach(([prefix, values]) => {
    Object.entries(values).forEach(([key, value]) => {
      const cssKey = `--${prefix}-${key.replace(/[A-Z]/g, (match) => `-${match.toLowerCase()}`)}`;
      root.style.setProperty(cssKey, String(value));
    });
  });
  root.style.colorScheme = mode;
  root.dataset.theme = mode;
  return mode;
}

export function setPref(pref: ThemePref): ThemeMode {
  try {
    localStorage.setItem(STORAGE_KEY, pref);
  } catch {
    // 忽略存储异常
  }
  return applyTheme();
}

export function toggleTheme(): ThemeMode {
  return setPref(currentMode() === 'dark' ? 'light' : 'dark');
}
