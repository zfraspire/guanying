import React, { useEffect, useState } from 'react';
import { FlatList, StyleSheet, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import type { MediaItem } from '@guanying/core';
import { darkColors as C, fontSize, radius, spacing } from '@guanying/design';
import { useSession } from '../session';
import { MediaCard, StateView } from '../components';

export default function SearchScreen({ navigation }: any) {
  const { client } = useSession();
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
        <Text style={styles.title}>搜索</Text>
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
          data={results}
          numColumns={2}
          keyExtractor={(item) => item.Id}
          contentContainerStyle={styles.grid}
          columnWrapperStyle={styles.row}
          showsVerticalScrollIndicator={false}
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
      {!query ? (
        <View style={styles.hint}>
          <Ionicons name="sparkles-outline" size={32} color={C.primary} />
          <Text style={styles.hintText}>输入关键词，找点好看的</Text>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.background },
  header: { paddingHorizontal: spacing.xl, paddingTop: 56, paddingBottom: spacing.md },
  title: { color: C.text, fontSize: 22, fontWeight: '800', marginBottom: spacing.lg },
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
  },
  input: { flex: 1, color: C.text, fontSize: fontSize.md },
  grid: { paddingHorizontal: spacing.xl, paddingBottom: 40 },
  row: { justifyContent: 'space-between' },
  hint: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: spacing.md, paddingBottom: 80 },
  hintText: { color: C.textMuted, fontSize: fontSize.sm },
});
