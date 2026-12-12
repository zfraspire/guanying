import React, { useCallback, useMemo, useState } from 'react';
import {
  FlatList,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import type { MediaItem, MediaLibrary } from '@guanying/core';
import { fontSize, radius, spacing, type ThemeColors } from '@guanying/design';
import { useSession } from '../session';
import { useTheme } from '../theme';
import { useLayout, SIDE_NAV_WIDTH, type LayoutInfo } from '../layout';
import { BrandMark } from '../BrandLogo';
import { AppearanceCard, MediaCard, SectionHeader, StateView, ThemeToggle } from '../components';

export default function HomeScreen({ navigation }: any) {
  const { client, disconnect } = useSession();
  const { colors: C } = useTheme();
  const L = useLayout();
  const styles = useMemo(() => makeStyles(C, L), [C, L]);
  const [latest, setLatest] = useState<MediaItem[]>([]);
  const [resumable, setResumable] = useState<MediaItem[]>([]);
  const [libraries, setLibraries] = useState<MediaLibrary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!client) return;
    setLoading(true);
    setError(null);
    try {
      const [a, b, c] = await Promise.all([
        client.getLatest(20),
        client.getResumable(12),
        client.getLibraries(),
      ]);
      setLatest(a);
      setResumable(b);
      setLibraries(c);
    } catch (e) {
      setError(e instanceof Error ? e.message : '加载失败');
    } finally {
      setLoading(false);
    }
  }, [client]);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  const open = (item: MediaItem) => navigation.navigate('Detail', { itemId: item.Id });
  const cardWidth = Math.min(Math.max(L.cardWidth * 0.72, 118), 190);

  return (
    <View style={styles.root}>
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <BrandMark size={L.isTablet ? 38 : 32} />
          <View>
            <Text style={styles.eyebrow}>你好，{client?.server.username ?? '朋友'}</Text>
            <Text style={styles.title}>发现好内容</Text>
          </View>
        </View>
        <View style={styles.headerActions}>
          <ThemeToggle />
          <TouchableOpacity onPress={disconnect} style={styles.iconButton} hitSlop={8}>
            <Ionicons name="log-out-outline" size={20} color={C.textSecondary} />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={load} tintColor={C.primary} />}
      >
        <View style={styles.content}>
          <StateView loading={loading} error={error} onRetry={load} />

          {!loading && !error ? (
            <>
              <View style={styles.section}>
                <SectionHeader title="继续观看" />
                {resumable.length ? (
                  <FlatList
                    horizontal
                    data={resumable}
                    keyExtractor={(item) => item.Id}
                    showsHorizontalScrollIndicator={false}
                    renderItem={({ item }) => (
                      <MediaCard item={item} client={client!} width={cardWidth} gap={L.gap} onPress={() => open(item)} />
                    )}
                  />
                ) : (
                  <StateView empty />
                )}
              </View>

              <View style={styles.section}>
                <SectionHeader title="最近添加" />
                {latest.length ? (
                  <FlatList
                    horizontal
                    data={latest}
                    keyExtractor={(item) => item.Id}
                    showsHorizontalScrollIndicator={false}
                    renderItem={({ item }) => (
                      <MediaCard item={item} client={client!} width={cardWidth} gap={L.gap} onPress={() => open(item)} />
                    )}
                  />
                ) : (
                  <StateView empty />
                )}
              </View>

              <View style={styles.section}>
                <SectionHeader title="媒体库" />
                <View style={styles.grid}>
                  {libraries.map((library) => (
                    <TouchableOpacity
                      key={library.Id}
                      style={styles.libraryCard}
                      activeOpacity={0.85}
                      onPress={() => navigation.navigate('Library', { libraryId: library.Id, name: library.Name })}
                    >
                      <View style={styles.libraryIcon}>
                        <Ionicons
                          name={library.CollectionType === 'movies' ? 'film-outline' : library.CollectionType === 'tvshows' ? 'tv-outline' : 'musical-notes-outline'}
                          size={24}
                          color={C.primary}
                        />
                      </View>
                      <Text style={styles.libraryName} numberOfLines={2}>{library.Name}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              <View style={{ paddingHorizontal: L.gutter }}>
                <AppearanceCard />
              </View>
            </>
          ) : null}
          <View style={{ height: 40 }} />
        </View>
      </ScrollView>
    </View>
  );
}

function makeStyles(C: ThemeColors, L: LayoutInfo) {
  const libColumns = L.isTablet ? 3 : 2;
  const libWidth = (L.width - (L.sideNav ? SIDE_NAV_WIDTH : 0) - L.gutter * 2 - L.gap * (libColumns - 1)) / libColumns;
  return StyleSheet.create({
    root: { flex: 1, backgroundColor: C.background },
    content: { width: '100%', maxWidth: L.contentMax, alignSelf: 'center' },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: L.gutter,
      paddingTop: L.topInset + (L.isTablet ? 20 : 12),
      paddingBottom: spacing.md,
      maxWidth: L.contentMax,
      width: '100%',
      alignSelf: 'center',
    },
    headerLeft: { flexDirection: 'row', alignItems: 'center', gap: 12, flex: 1 },
    headerActions: { flexDirection: 'row', alignItems: 'center', gap: 10 },
    eyebrow: { color: C.textMuted, fontSize: fontSize.xs },
    title: { color: C.text, fontSize: L.isTablet ? 28 : 24, fontWeight: '800', marginTop: 4 },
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
    section: { paddingLeft: L.gutter, marginBottom: spacing.md },
    grid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: L.gap,
      paddingRight: L.gutter,
    },
    libraryCard: {
      width: Math.max(libWidth, 120),
      backgroundColor: C.surface,
      borderRadius: radius.md,
      padding: spacing.lg,
      borderWidth: 1,
      borderColor: C.border,
    },
    libraryIcon: {
      width: 44,
      height: 44,
      borderRadius: 14,
      backgroundColor: C.primarySoft,
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: spacing.md,
    },
    libraryName: { color: C.text, fontSize: fontSize.sm, fontWeight: '600' },
  });
}
