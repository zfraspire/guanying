import React, { useCallback, useMemo, useState } from 'react';
import { FlatList, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import type { MediaLibrary } from '@guanying/core';
import { fontSize, radius, spacing, type ThemeColors } from '@guanying/design';
import { useSession } from '../session';
import { useTheme } from '../theme';
import { useLayout, type LayoutInfo } from '../layout';
import { BrandMark } from '../BrandLogo';
import { StateView, ThemeToggle } from '../components';

export default function LibraryTabScreen({ navigation }: any) {
  const { client } = useSession();
  const { colors: C } = useTheme();
  const L = useLayout();
  const styles = useMemo(() => makeStyles(C, L), [C, L]);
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

  const columns = L.isTablet ? (L.isLarge ? 3 : 2) : 1;

  return (
    <View style={styles.root}>
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <BrandMark size={L.isTablet ? 38 : 32} />
          <View>
            <Text style={styles.title}>媒体库</Text>
            <Text style={styles.sub}>共 {libraries.length} 个库</Text>
          </View>
        </View>
        <ThemeToggle />
      </View>
      <StateView loading={loading} error={error} onRetry={load} empty={!loading && !error && !libraries.length} />
      {!loading && !error ? (
        <FlatList
          key={`libs-${columns}`}
          data={libraries}
          numColumns={columns}
          keyExtractor={(item) => item.Id}
          contentContainerStyle={styles.list}
          columnWrapperStyle={columns > 1 ? { gap: L.gap } : undefined}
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

function makeStyles(C: ThemeColors, L: LayoutInfo) {
  const columns = L.isTablet ? (L.isLarge ? 3 : 2) : 1;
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
    headerLeft: { flexDirection: 'row', alignItems: 'center', gap: 12 },
    title: { color: C.text, fontSize: L.isTablet ? 26 : 22, fontWeight: '800' },
    sub: { color: C.textMuted, fontSize: fontSize.xs, marginTop: 4 },
    list: {
      paddingHorizontal: L.gutter,
      paddingBottom: 40,
      maxWidth: L.contentMax,
      width: '100%',
      alignSelf: 'center',
    },
    row: {
      flex: columns > 1 ? 1 : undefined,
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
}
