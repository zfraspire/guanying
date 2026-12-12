import React, { useCallback, useState } from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import type { MediaItem } from '@guanying/core';
import { darkColors as C, fontSize, spacing } from '@guanying/design';
import { useSession } from '../session';
import { MediaCard, StateView } from '../components';

export default function LibraryScreen({ route, navigation }: any) {
  const { libraryId, name } = route.params as { libraryId: string; name: string };
  const { client } = useSession();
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
        <Text style={styles.title}>{name}</Text>
        <Text style={styles.count}>{total} 个项目</Text>
      </View>
      <StateView loading={loading} error={error} onRetry={load} empty={!loading && !error && !items.length} />
      {!loading && !error && items.length ? (
        <FlatList
          data={items}
          numColumns={2}
          keyExtractor={(item) => item.Id}
          contentContainerStyle={styles.grid}
          columnWrapperStyle={styles.row}
          showsVerticalScrollIndicator={false}
          onEndReached={loadMore}
          onEndReachedThreshold={0.6}
          renderItem={({ item }) => (
            <MediaCard
              item={item}
              client={client!}
              width={(160 - spacing.md) / 2}
              onPress={() => navigation.navigate('Detail', { itemId: item.Id })}
            />
          )}
        />
      ) : null}
      {loadingMore ? <Text style={styles.more}>加载中…</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.background },
  header: { paddingHorizontal: spacing.xl, paddingTop: 56, paddingBottom: spacing.lg },
  title: { color: C.text, fontSize: 22, fontWeight: '800' },
  count: { color: C.textMuted, fontSize: fontSize.xs, marginTop: 4 },
  grid: { paddingHorizontal: spacing.xl, paddingBottom: 40 },
  row: { justifyContent: 'space-between' },
  more: { textAlign: 'center', color: C.textMuted, fontSize: fontSize.xs, padding: spacing.md },
});
