import React, { useMemo } from 'react';
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { spacing, radius, fontSize, type ThemeColors } from '@guanying/design';
import type { GuanyingClient, MediaItem } from '@guanying/core';
import { useTheme, type ThemePref } from './theme';

const typeLabels: Record<string, string> = {
  Movie: '电影',
  Series: '剧集',
  Season: '季',
  Episode: '集',
  MusicAlbum: '专辑',
  Audio: '音频',
  MusicVideo: 'MV',
};

export function typeLabel(type: string): string {
  return typeLabels[type] ?? type;
}

export function formatDuration(ticks?: number): string {
  if (!ticks) return '';
  const minutes = Math.round(ticks / 10_000_000 / 60);
  return minutes >= 60 ? `${Math.floor(minutes / 60)} 小时 ${minutes % 60} 分` : `${minutes} 分钟`;
}

export function MediaCard({
  item,
  client,
  onPress,
  width = 124,
  gap = spacing.md,
}: {
  item: MediaItem;
  client: GuanyingClient;
  onPress: () => void;
  width?: number;
  gap?: number;
}) {
  const { colors: C } = useTheme();
  const styles = useMemo(() => makeStyles(C), [C]);
  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.82} style={[styles.card, { marginRight: gap }]}>
      <Image
        source={{ uri: client.imageUrl(item.Id, { width: 360 }) }}
        style={[styles.poster, { width, height: width * 1.46 }]}
        contentFit="cover"
        transition={220}
      />
      <Text style={[styles.cardTitle, { width }]} numberOfLines={2}>
        {item.Name}
      </Text>
      <Text style={[styles.cardSub, { width }]} numberOfLines={1}>
        {item.Year ? String(item.Year) : typeLabel(item.Type)}
        {item.CommunityRating ? `  ·  ★ ${item.CommunityRating.toFixed(1)}` : ''}
      </Text>
    </TouchableOpacity>
  );
}

export function SectionHeader({ title, action }: { title: string; action?: () => void }) {
  const { colors: C } = useTheme();
  const styles = useMemo(() => makeStyles(C), [C]);
  return (
    <View style={styles.sectionHeader}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {action ? (
        <TouchableOpacity onPress={action} hitSlop={8}>
          <Ionicons name="arrow-forward" size={18} color={C.textMuted} />
        </TouchableOpacity>
      ) : null}
    </View>
  );
}

export function StateView({
  loading,
  error,
  empty,
  onRetry,
}: {
  loading?: boolean;
  error?: string | null;
  empty?: boolean;
  onRetry?: () => void;
}) {
  const { colors: C } = useTheme();
  const styles = useMemo(() => makeStyles(C), [C]);
  if (loading) {
    return (
      <View style={styles.state}>
        <ActivityIndicator color={C.primary} size="large" />
      </View>
    );
  }
  if (error) {
    return (
      <View style={styles.state}>
        <Ionicons name="cloud-offline-outline" size={38} color={C.danger} />
        <Text style={styles.stateText}>{error}</Text>
        {onRetry ? (
          <TouchableOpacity onPress={onRetry} style={styles.retry}>
            <Text style={styles.retryText}>重试</Text>
          </TouchableOpacity>
        ) : null}
      </View>
    );
  }
  if (empty) {
    return (
      <View style={styles.state}>
        <Ionicons name="film-outline" size={38} color={C.textMuted} />
        <Text style={styles.stateText}>这里还没有内容</Text>
      </View>
    );
  }
  return null;
}

/** 一键在明亮/暗色之间切换的图标按钮 */
export function ThemeToggle({ size = 20 }: { size?: number }) {
  const { mode, toggle, colors: C } = useTheme();
  const styles = useMemo(() => makeStyles(C), [C]);
  return (
    <TouchableOpacity onPress={toggle} style={styles.iconButton} hitSlop={6} accessibilityLabel="切换明暗模式">
      <Ionicons
        name={mode === 'dark' ? 'sunny-outline' : 'moon-outline'}
        size={size}
        color={C.textSecondary}
      />
    </TouchableOpacity>
  );
}

/** 外观设置：明亮（默认）/ 暗色 / 跟随系统 */
export function AppearanceCard() {
  const { pref, setPref, colors: C } = useTheme();
  const styles = useMemo(() => makeStyles(C), [C]);
  const options: { key: ThemePref; label: string; icon: any }[] = [
    { key: 'light', label: '明亮', icon: 'sunny-outline' },
    { key: 'dark', label: '暗色', icon: 'moon-outline' },
    { key: 'system', label: '跟随系统', icon: 'settings-outline' },
  ];
  return (
    <View style={styles.appearance}>
      <View style={styles.appearanceHead}>
        <Ionicons name="color-palette-outline" size={18} color={C.primary} />
        <Text style={styles.appearanceTitle}>外观</Text>
        <Text style={styles.appearanceHint}>默认明亮</Text>
      </View>
      <View style={styles.segment}>
        {options.map((option) => (
          <TouchableOpacity
            key={option.key}
            style={[styles.segmentItem, pref === option.key && styles.segmentActive]}
            onPress={() => setPref(option.key)}
            activeOpacity={0.85}
          >
            <Ionicons name={option.icon} size={15} color={pref === option.key ? '#FFFFFF' : C.textMuted} />
            <Text style={[styles.segmentText, pref === option.key && styles.segmentTextActive]}>
              {option.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
}

function makeStyles(C: ThemeColors) {
  return StyleSheet.create({
    card: { alignItems: 'flex-start', marginBottom: spacing.md },
    poster: {
      borderRadius: radius.md,
      backgroundColor: C.surfaceElevated,
    },
    cardTitle: {
      color: C.text,
      fontSize: fontSize.sm,
      fontWeight: '600',
      marginTop: spacing.sm,
    },
    cardSub: {
      color: C.textMuted,
      fontSize: fontSize.xs,
      marginTop: 2,
    },
    sectionHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: spacing.md,
      marginTop: spacing.xl,
    },
    sectionTitle: {
      color: C.text,
      fontSize: fontSize.lg,
      fontWeight: '700',
    },
    state: {
      padding: spacing.xxxl,
      alignItems: 'center',
      justifyContent: 'center',
    },
    stateText: {
      color: C.textMuted,
      fontSize: fontSize.sm,
      marginTop: spacing.md,
      textAlign: 'center',
    },
    retry: {
      marginTop: spacing.lg,
      backgroundColor: C.primarySoft,
      paddingHorizontal: spacing.xl,
      paddingVertical: spacing.md,
      borderRadius: radius.pill,
    },
    retryText: { color: C.primary, fontWeight: '600', fontSize: fontSize.sm },
    iconButton: {
      width: 38,
      height: 38,
      borderRadius: 19,
      backgroundColor: C.surface,
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: 1,
      borderColor: C.border,
    },
    appearance: {
      backgroundColor: C.surface,
      borderRadius: radius.md,
      padding: spacing.lg,
      borderWidth: 1,
      borderColor: C.border,
      marginTop: spacing.xl,
    },
    appearanceHead: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: spacing.md },
    appearanceTitle: { color: C.text, fontSize: fontSize.md, fontWeight: '700' },
    appearanceHint: { color: C.textMuted, fontSize: fontSize.xs, marginLeft: 'auto' },
    segment: {
      flexDirection: 'row',
      backgroundColor: C.backgroundElevated,
      borderRadius: radius.sm,
      padding: 4,
    },
    segmentItem: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 6,
      paddingVertical: 10,
      borderRadius: radius.xs,
    },
    segmentActive: { backgroundColor: C.primary },
    segmentText: { color: C.textMuted, fontSize: fontSize.xs, fontWeight: '600' },
    segmentTextActive: { color: '#FFFFFF' },
  });
}
