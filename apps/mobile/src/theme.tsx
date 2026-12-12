import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useColorScheme } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { getColors, type ThemeColors, type ThemeMode } from '@guanying/design';

const STORAGE_KEY = 'guanying.themePref';

export type ThemePref = ThemeMode | 'system';

interface ThemeValue {
  /** 当前实际生效的模式 */
  mode: ThemeMode;
  /** 用户偏好（明亮 / 暗色 / 跟随系统），默认明亮 */
  pref: ThemePref;
  colors: ThemeColors;
  setPref: (pref: ThemePref) => void;
  /** 在明亮与暗色之间快速切换 */
  toggle: () => void;
}

const ThemeContext = createContext<ThemeValue | null>(null);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const system = useColorScheme();
  // 默认明亮：首帧即为亮色，避免启动时闪一下暗色
  const [pref, setPrefState] = useState<ThemePref>('light');

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then((stored) => {
        if (stored === 'light' || stored === 'dark' || stored === 'system') {
          setPrefState(stored);
        }
      })
      .catch(() => undefined);
  }, []);

  const setPref = useCallback((next: ThemePref) => {
    setPrefState(next);
    AsyncStorage.setItem(STORAGE_KEY, next).catch(() => undefined);
  }, []);

  const mode: ThemeMode = pref === 'system' ? (system === 'dark' ? 'dark' : 'light') : pref;
  const colors = getColors(mode);

  const value = useMemo<ThemeValue>(
    () => ({
      mode,
      pref,
      colors,
      setPref,
      toggle: () => setPref(mode === 'light' ? 'dark' : 'light'),
    }),
    [mode, pref, colors, setPref],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeValue {
  const value = useContext(ThemeContext);
  if (!value) throw new Error('useTheme must be used inside ThemeProvider');
  return value;
}
