import React, { useCallback, useMemo, useState } from 'react';
import { FlatList, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import type { MediaItem } from '@guanying/core';
import { fontSize, radius, spacing, type ThemeColors } from '@guanying/design';
import { useSession } from '../session';
import { useTheme } from '../theme';
import { useLayout, type LayoutInfo } from '../layout';
import { MediaCard, StateView, ThemeToggle } from '../components';

export default function LibraryScreen({ route, navigation }: any) {
  const { libraryId, name } = route.params as { libraryId: string; name: string };
  const { client } = useSession();
  const { colors: C } = useTheme();
  const L = useLayout(false);
  const styles = useMemo(() => makeStyles(C, L), [C, L]);
  const [items, setItems] = useState<MediaItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [total, setTotal] = useState(0);

  const load = useCallback(async () => {
    if (!client) return;
    setLoading(true);
    setError(null);
    try {
      const page = await client.getItems(libraryId, { limit: 60 });
      setItems(page.items);
      setTotal(page.total);
    } catch (e) {
      setError(e instanceof Error ? e.message : '加载失败');
    } finally {
      setLoading(false);
    }
  }, [client, libraryId]);

  const loadMore = async () => {
    if (!client || loadingMore || items.length >= total) return;
    setLoadingMore(true);
    try {
      const page = await client.getItems(libraryId, { startIndex: items.length, limit: 60 });
      setItems((prev) => [...prev, ...page.items]);
      setTotal(page.total);
    } catch {
      // 静默失败，保留已加载内容
    } finally {
      setLoadingMore(false);
    }
  };

  useFocusEffect(useCallback(() => { load(); }, [load]));

  return (
    <View style={styles.root}>
      <View style={styles.header}>
        <View style={styles.headerText}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.back} hitSlop={8}>
            <Ionicons name="arrow-back" size={20} color={C.text} />
          </TouchableOpacity>
          <View>
            <Text style={styles.title}>{name}</Text>
            <Text style={styles.count}>{total} 个项目</Text>
          </View>
        </View>
        <ThemeToggle />
      </View>
      <StateView loading={loading} error={error} onRetry={load} empty={!loading && !error && !items.length} />
      {!loading && !error && items.length ? (
        <FlatList
          key={`grid-${L.columns}`}
          data={items}
          numColumns={L.columns}
          keyExtractor={(item) => item.Id}
          contentContainerStyle={styles.grid}
          columnWrapperStyle={{ gap: L.gap }}
          showsVerticalScrollIndicator={false}
          onEndReached={loadMore}
          onEndReachedThreshold={0.6}
          renderItem={({ item }) => (
            <MediaCard
              item={item}
              client={client!}
              width={L.cardWidth}
              gap={0}
              onPress={() => navigation.navigate('Detail', { itemId: item.Id })}
            />
          )}
        />
      ) : null}
      {loadingMore ? <Text style={styles.more}>加载中…</Text> : null}
    </View>
  );
}

function makeStyles(C: ThemeColors, L: LayoutInfo) {
  return StyleSheet.create({
    root: { flex: 1, backgroundColor: C.background },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: L.gutter,
      paddingTop: L.topInset + (L.isTablet ? 20 : 12),
      paddingBottom: spacing.lg,
      maxWidth: L.contentMax,
      width: '100%',
      alignSelf: 'center',
    },
    headerText: { flexDirection: 'row', alignItems: 'center', gap: 12 },
    back: {
      width: 36,
      height: 36,
      borderRadius: 18,
      backgroundColor: C.surface,
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: 1,
      borderColor: C.border,
    },
    title: { color: C.text, fontSize: L.isTablet ? 26 : 22, fontWeight: '800' },
    count: { color: C.textMuted, fontSize: fontSize.xs, marginTop: 4 },
    grid: {
      paddingHorizontal: L.gutter,
      paddingBottom: 40,
      maxWidth: L.contentMax,
      width: '100%',
      alignSelf: 'center',
    },
    more: { textAlign: 'center', color: C.textMuted, fontSize: fontSize.xs, padding: spacing.md },
  });
}
