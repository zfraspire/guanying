import React, { useCallback, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import type { MediaItem } from '@guanying/core';
import { fontSize, radius, spacing, type ThemeColors } from '@guanying/design';
import { useSession } from '../session';
import { useTheme } from '../theme';
import { useLayout, type LayoutInfo } from '../layout';
import { formatDuration, ThemeToggle, typeLabel } from '../components';

export default function DetailScreen({ route, navigation }: any) {
  const { itemId } = route.params as { itemId: string };
  const { client } = useSession();
  const { colors: C } = useTheme();
  const L = useLayout(false);
  const styles = useMemo(() => makeStyles(C, L), [C, L]);
  const [item, setItem] = useState<MediaItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!client) return;
    setLoading(true);
    try {
      setItem(await client.getItem(itemId));
      setError(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : '加载失败');
    } finally {
      setLoading(false);
    }
  }, [client, itemId]);

  React.useEffect(() => { load(); }, [load]);

  if (loading) {
    return (
      <View style={[styles.root, styles.center]}>
        <ActivityIndicator color={C.primary} size="large" />
      </View>
    );
  }

  if (error || !item || !client) {
    return (
      <View style={[styles.root, styles.center]}>
        <Ionicons name="alert-circle-outline" size={36} color={C.danger} />
        <Text style={styles.errorText}>{error ?? '内容不存在'}</Text>
        <TouchableOpacity onPress={load} style={styles.play}>
          <Text style={styles.playText}>重试</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const playButton = (
    <TouchableOpacity
      style={styles.play}
      activeOpacity={0.85}
      onPress={() => navigation.navigate('Player', { itemId: item.Id })}
    >
      <Ionicons name="play" size={19} color="#fff" />
      <Text style={styles.playText}>立即播放</Text>
    </TouchableOpacity>
  );

  return (
    <View style={styles.root}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.content}>
          <View style={styles.hero}>
            <Image
              source={{ uri: client.imageUrl(item.Id, { type: 'Backdrop', width: 1400 }) }}
              style={styles.backdrop}
              contentFit="cover"
            />
            <View style={styles.backdropOverlay} />
            <TouchableOpacity style={styles.back} onPress={() => navigation.goBack()}>
              <Ionicons name="arrow-back" size={22} color="#fff" />
            </TouchableOpacity>
            <View style={styles.heroActions}><ThemeToggle /></View>
          </View>

          <View style={styles.body}>
            <View style={styles.leftCol}>
              <Image
                source={{ uri: client.imageUrl(item.Id, { width: 420 }) }}
                style={styles.poster}
                contentFit="cover"
              />
              {L.isTablet ? playButton : null}
            </View>

            <View style={styles.rightCol}>
              <View style={styles.titleRow}>
                <Text style={styles.name}>{item.Name}</Text>
                {item.CommunityRating ? (
                  <View style={styles.rating}>
                    <Ionicons name="star" size={13} color="#FFC93C" />
                    <Text style={styles.ratingText}>{item.CommunityRating.toFixed(1)}</Text>
                  </View>
                ) : null}
              </View>
              <Text style={styles.meta}>
                {item.Year ? `${item.Year}  ·  ` : ''}
                {typeLabel(item.Type)}
                {item.RunTimeTicks ? `  ·  ${formatDuration(item.RunTimeTicks)}` : ''}
              </Text>
              {item.SeriesName ? <Text style={styles.series}>{item.SeriesName}</Text> : null}

              {item.Genres?.length ? (
                <View style={styles.chips}>
                  {item.Genres.slice(0, 4).map((genre) => (
                    <View key={genre} style={styles.chip}>
                      <Text style={styles.chipText}>{genre}</Text>
                    </View>
                  ))}
                </View>
              ) : null}

              {!L.isTablet ? playButton : null}

              <Text style={styles.sectionTitle}>简介</Text>
              <Text style={styles.overview}>{item.Overview || '暂无简介'}</Text>
            </View>
          </View>
          <View style={{ height: 48 }} />
        </View>
      </ScrollView>
    </View>
  );
}

function makeStyles(C: ThemeColors, L: LayoutInfo) {
  return StyleSheet.create({
    root: { flex: 1, backgroundColor: C.background },
    content: { width: '100%', maxWidth: L.contentMax, alignSelf: 'center' },
    center: { alignItems: 'center', justifyContent: 'center', gap: spacing.md },
    errorText: { color: C.textMuted, fontSize: fontSize.sm },
    hero: { height: L.isTablet ? 340 : 250 },
    backdrop: { width: '100%', height: '100%' },
    backdropOverlay: {
      position: 'absolute',
      left: 0,
      right: 0,
      top: 0,
      bottom: 0,
      backgroundColor: 'rgba(10,10,16,0.35)',
    },
    back: {
      position: 'absolute',
      top: L.topInset + 12,
      left: L.gutter,
      width: 38,
      height: 38,
      borderRadius: 19,
      backgroundColor: 'rgba(0,0,0,0.42)',
      alignItems: 'center',
      justifyContent: 'center',
    },
    heroActions: { position: 'absolute', top: L.topInset + 12, right: L.gutter },
    body: {
      paddingHorizontal: L.gutter,
      marginTop: -56,
      flexDirection: L.isTablet ? 'row' : 'column',
      gap: L.isTablet ? spacing.xl : spacing.lg,
    },
    leftCol: { alignItems: 'center', flexShrink: 0, width: L.isTablet ? 200 : undefined },
    rightCol: { flex: 1, minWidth: 0 },
    poster: {
      width: L.isTablet ? 200 : 120,
      height: L.isTablet ? 292 : 176,
      borderRadius: radius.md,
      borderWidth: 2,
      borderColor: C.background,
      backgroundColor: C.surfaceElevated,
    },
    titleRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, marginTop: L.isTablet ? 0 : spacing.lg },
    name: { flex: 1, color: C.text, fontSize: L.isTablet ? 30 : 24, fontWeight: '800' },
    rating: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
      backgroundColor: C.surface,
      borderRadius: radius.pill,
      paddingHorizontal: 10,
      paddingVertical: 5,
    },
    ratingText: { color: C.text, fontSize: fontSize.xs, fontWeight: '600' },
    meta: { color: C.textMuted, fontSize: fontSize.sm, marginTop: 8 },
    series: { color: C.textSecondary, fontSize: fontSize.sm, marginTop: 4 },
    chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: spacing.lg },
    chip: { backgroundColor: C.primarySoft, borderRadius: radius.pill, paddingHorizontal: 12, paddingVertical: 6 },
    chipText: { color: C.primary, fontSize: fontSize.xs },
    play: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 8,
      backgroundColor: C.primary,
      borderRadius: radius.md,
      paddingVertical: 15,
      marginTop: spacing.xl,
      width: L.isTablet ? 200 : undefined,
    },
    playText: { color: '#fff', fontWeight: '700', fontSize: fontSize.md },
    sectionTitle: { color: C.text, fontSize: fontSize.lg, fontWeight: '700', marginTop: spacing.xl, marginBottom: spacing.sm },
    overview: { color: C.textSecondary, fontSize: fontSize.sm, lineHeight: 22, maxWidth: 760 },
  });
}
