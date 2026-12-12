import React from 'react';
import { Image, StyleSheet, Text, View, type StyleProp, type ImageStyle } from 'react-native';
import { useTheme } from './theme';

const MARK = require('../assets/brand-mark.png');

/** 品牌图形标（蓝绿白三色，明暗模式下均保持原色） */
export function BrandMark({
  size = 36,
  style,
}: {
  size?: number;
  style?: StyleProp<ImageStyle>;
}) {
  return (
    <Image
      source={MARK}
      resizeMode="contain"
      style={[{ width: size, height: size }, style]}
    />
  );
}

/** 图形标 + 中文字标 */
export function BrandLockup({
  size = 36,
  titleSize = 22,
}: {
  size?: number;
  titleSize?: number;
}) {
  const { colors: C } = useTheme();
  return (
    <View style={styles.lockup}>
      <BrandMark size={size} />
      <Text style={[styles.title, { color: C.text, fontSize: titleSize }]}>观影</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  lockup: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  title: { fontWeight: '800', letterSpacing: 1 },
});
