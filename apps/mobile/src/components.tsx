import React from 'react';
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { darkColors as C, spacing, radius, fontSize } from '@guanying/design';
import type { GuanyingClient, MediaItem } from '@guanying/core';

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
}: {
  item: MediaItem;
  client: GuanyingClient;
  onPress: () => void;
  width?: number;
}) {
  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.82} style={styles.card}>
      <Image
        source={{ uri: client.imageUrl(item.Id, { width: 360 }) }}
        style={[styles.poster, { width, height: width * 1.46 }]}
        contentFit="cover"
        transition={220}
      />
      <Text style={[styles.cardTitle, { width }]} numberOfLines={2}>
        {item.Name}
      </Text>
      <Text style={styles.cardSub} numberOfLines={1}>
        {item.Year ? String(item.Year) : typeLabel(item.Type)}
        {item.CommunityRating ? `  ·  ★ ${item.CommunityRating.toFixed(1)}` : ''}
      </Text>
    </TouchableOpacity>
  );
}

export function SectionHeader({ title, action }: { title: string; action?: () => void }) {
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

const styles = StyleSheet.create({
  card: { marginRight: spacing.md, alignItems: 'flex-start' },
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
});
