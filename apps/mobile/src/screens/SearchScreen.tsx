import React, { useEffect, useMemo, useState } from 'react';
import { FlatList, StyleSheet, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import type { MediaItem } from '@guanying/core';
import { fontSize, radius, spacing, type ThemeColors } from '@guanying/design';
import { useSession } from '../session';
import { useTheme } from '../theme';
import { useLayout, type LayoutInfo } from '../layout';
import { MediaCard, StateView, ThemeToggle } from '../components';

export default function SearchScreen({ navigation }: any) {
  const { client } = useSession();
  const { colors: C } = useTheme();
  const L = useLayout();
  const styles = useMemo(() => makeStyles(C, L), [C, L]);
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<MediaItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);

  useEffect(() => {
    if (!query.trim() || !client) {
      setResults([]);
      setSearched(false);
      return;
    }
    setLoading(true);
    const timer = setTimeout(async () => {
      try {
        setResults(await client.search(query));
        setSearched(true);
      } catch {
        setResults([]);
        setSearched(true);
      } finally {
        setLoading(false);
      }
    }, 350);
    return () => clearTimeout(timer);
  }, [query, client]);

  return (
    <View style={styles.root}>
      <View style={styles.header}>
        <View style={styles.titleRow}>
          <Text style={styles.title}>搜索</Text>
          <ThemeToggle />
        </View>
        <View style={styles.inputWrap}>
          <Ionicons name="search" size={18} color={C.textMuted} />
          <TextInput
            style={styles.input}
            value={query}
            onChangeText={setQuery}
            placeholder="片名、演员、类型…"
            placeholderTextColor={C.textMuted}
            autoCorrect={false}
          />
          {query ? (
            <Ionicons name="close-circle" size={18} color={C.textMuted} onPress={() => setQuery('')} />
          ) : null}
        </View>
      </View>

      <StateView loading={loading} empty={searched && !results.length && !loading} />
      {!loading && results.length ? (
        <FlatList
          key={`grid-${L.columns}`}
          data={results}
          numColumns={L.columns}
          keyExtractor={(item) => item.Id}
          contentContainerStyle={styles.grid}
          columnWrapperStyle={{ gap: L.gap }}
          showsVerticalScrollIndicator={false}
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
      {!query ? (
        <View style={styles.hint}>
          <Ionicons name="sparkles-outline" size={32} color={C.primary} />
          <Text style={styles.hintText}>输入关键词，找点好看的</Text>
        </View>
      ) : null}
    </View>
  );
}

function makeStyles(C: ThemeColors, L: LayoutInfo) {
  return StyleSheet.create({
    root: { flex: 1, backgroundColor: C.background },
    header: {
      paddingHorizontal: L.gutter,
      paddingTop: L.topInset + (L.isTablet ? 20 : 12),
      paddingBottom: spacing.md,
      maxWidth: L.contentMax,
      width: '100%',
      alignSelf: 'center',
    },
    titleRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: spacing.lg,
    },
    title: { color: C.text, fontSize: L.isTablet ? 26 : 22, fontWeight: '800' },
    inputWrap: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.sm,
      backgroundColor: C.surface,
      borderRadius: radius.md,
      borderWidth: 1,
      borderColor: C.border,
      paddingHorizontal: spacing.md,
      paddingVertical: 12,
      maxWidth: 720,
    },
    input: { flex: 1, color: C.text, fontSize: fontSize.md },
    grid: {
      paddingHorizontal: L.gutter,
      paddingBottom: 40,
      maxWidth: L.contentMax,
      width: '100%',
      alignSelf: 'center',
    },
    hint: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: spacing.md, paddingBottom: 80 },
    hintText: { color: C.textMuted, fontSize: fontSize.sm },
  });
}
