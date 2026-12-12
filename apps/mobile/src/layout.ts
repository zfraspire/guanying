import { useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

/** 与 App.tsx 中侧边导航栏宽度保持一致 */
export const SIDE_NAV_WIDTH = 96;

export interface LayoutInfo {
  width: number;
  height: number;
  /** 最短边 >= 600dp，即 8.8 寸平板这类设备 */
  isTablet: boolean;
  isLarge: boolean;
  isLandscape: boolean;
  /** 平板横竖屏均使用侧边导航，手机使用底部标签栏 */
  sideNav: boolean;
  /** 海报网格列数 */
  columns: number;
  /** 单个海报卡片宽度 */
  cardWidth: number;
  gutter: number;
  gap: number;
  topInset: number;
  bottomInset: number;
  /** 内容区最大宽度，超宽屏居中不拉伸 */
  contentMax: number;
}

/**
 * 统一响应式断点。
 * 8.8 寸平板典型为 753dp(竖) / 1204dp(横)，均落在 isTablet 区间；
 * 手机通常为 360~430dp。
 */
export function useLayout(withSideNav = true): LayoutInfo {
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();

  const isTablet = Math.min(width, height) >= 600;
  const isLarge = width >= 1000;
  const isLandscape = width > height;
  // Stack 内的全屏页面不带侧边导航，传入 false 以获得准确的内容宽度
  const sideNav = withSideNav && isTablet && width >= 720;

  const gutter = isTablet ? (isLarge ? 32 : 24) : 20;
  const gap = isTablet ? 16 : 12;
  const columns = !isTablet ? 2 : isLarge ? 5 : width >= 820 ? 4 : 3;
  // 侧边导航会占掉一部分宽度
  const navWidth = sideNav ? SIDE_NAV_WIDTH : 0;
  const available = Math.max(width - navWidth - gutter * 2, 240);
  const cardWidth = Math.floor((available - gap * (columns - 1)) / columns);

  return {
    width,
    height,
    isTablet,
    isLarge,
    isLandscape,
    sideNav,
    columns,
    cardWidth,
    gutter,
    gap,
    topInset: insets.top,
    bottomInset: insets.bottom,
    contentMax: 1680,
  };
}
