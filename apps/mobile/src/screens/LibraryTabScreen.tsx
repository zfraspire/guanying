import React, { useCallback, useState } from 'react';
import { FlatList, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import type { MediaLibrary } from '@guanying/core';
import { darkColors as C, fontSize, radius, spacing } from '@guanying/design';
import { useSession } from '../session';
import { StateView } from '../components';

export default function LibraryTabScreen({ navigation }: any) {
  const { client } = useSession();
  const [libraries, setLibraries] = useState<MediaLibrary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!client) return;
    setLoading(true);
    try {
      setLibraries(await client.getLibraries());
      setError(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : '加载失败');
    } finally {
      setLoading(false);
    }
  }, [client]);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  return (
    <View style={styles.root}>
      <View style={styles.header}>
        <Text style={styles.title}>媒体库</Text>
        <Text style={styles.sub}>共 {libraries.length} 个库</Text>
      </View>
      <StateView loading={loading} error={error} onRetry={load} empty={!loading && !error && !libraries.length} />
      {!loading && !error ? (
        <FlatList
          data={libraries}
          keyExtractor={(item) => item.Id}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={styles.row}
              activeOpacity={0.85}
              onPress={() => navigation.navigate('Library', { libraryId: item.Id, name: item.Name })}
            >
              <View style={styles.icon}>
                <Ionicons
                  name={item.CollectionType === 'movies' ? 'film-outline' : item.CollectionType === 'tvshows' ? 'tv-outline' : 'musical-notes-outline'}
                  size={22}
                  color={C.primary}
                />
              </View>
              <View style={styles.text}>
                <Text style={styles.name}>{item.Name}</Text>
                <Text style={styles.count}>{item.CollectionType ?? '媒体集合'}</Text>
              </View>
              <Ionicons name="chevron-forward" size={18} color={C.textMuted} />
            </TouchableOpacity>
          )}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.background },
  header: { paddingHorizontal: spacing.xl, paddingTop: 56, paddingBottom: spacing.lg },
  title: { color: C.text, fontSize: 22, fontWeight: '800' },
  sub: { color: C.textMuted, fontSize: fontSize.xs, marginTop: 4 },
  list: { paddingHorizontal: spacing.xl, paddingBottom: 40 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: C.surface,
    borderRadius: radius.md,
    padding: spacing.md,
    marginBottom: spacing.sm,
    borderWidth: 1,
    borderColor: C.border,
  },
  icon: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: C.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: { flex: 1 },
  name: { color: C.text, fontSize: fontSize.md, fontWeight: '600' },
  count: { color: C.textMuted, fontSize: fontSize.xs, marginTop: 3 },
});
