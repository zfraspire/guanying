import React, { useCallback, useState } from 'react';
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
import { darkColors as C, fontSize, radius, spacing } from '@guanying/design';
import { useSession } from '../session';
import { MediaCard, SectionHeader, StateView } from '../components';

export default function HomeScreen({ navigation }: any) {
  const { client, disconnect } = useSession();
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

  return (
    <View style={styles.root}>
      <View style={styles.header}>
        <View>
          <Text style={styles.eyebrow}>你好，{client?.server.username ?? '朋友'}</Text>
          <Text style={styles.title}>发现好内容</Text>
        </View>
        <TouchableOpacity onPress={disconnect} style={styles.avatar} hitSlop={8}>
          <Ionicons name="log-out-outline" size={20} color={C.textSecondary} />
        </TouchableOpacity>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={load} tintColor={C.primary} />}
      >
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
                  renderItem={({ item }) => <MediaCard item={item} client={client!} onPress={() => open(item)} />}
                  ListEmptyComponent={<StateView empty />}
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
                  renderItem={({ item }) => <MediaCard item={item} client={client!} onPress={() => open(item)} />}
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
          </>
        ) : null}
        <View style={{ height: 40 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.background },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.xl,
    paddingTop: 56,
    paddingBottom: spacing.md,
  },
  eyebrow: { color: C.textMuted, fontSize: fontSize.xs },
  title: { color: C.text, fontSize: 26, fontWeight: '800', marginTop: 4 },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: C.surface,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: C.border,
  },
  section: { paddingLeft: spacing.xl, marginBottom: spacing.md },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md, paddingRight: spacing.xl },
  libraryCard: {
    width: '47%',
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
