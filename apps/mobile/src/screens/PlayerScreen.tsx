import React, { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Audio, Video, ResizeMode } from 'expo-av';
import { Ionicons } from '@expo/vector-icons';
import type { PlaybackSource } from '@guanying/core';
import { fontSize, spacing, type ThemeColors } from '@guanying/design';
import { useSession } from '../session';
import { useTheme } from '../theme';
import { useLayout, type LayoutInfo } from '../layout';

export default function PlayerScreen({ route, navigation }: any) {
  const { itemId } = route.params as { itemId: string };
  const { client } = useSession();
  const { colors: C } = useTheme();
  const L = useLayout(false);
  const styles = useMemo(() => makeStyles(C, L), [C, L]);
  const [source, setSource] = useState<PlaybackSource | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    let sound: Audio.Sound | null = null;

    (async () => {
      if (!client) return;
      try {
        const result = await client.getPlaybackSource(itemId);
        if (!mounted) return;
        setSource(result);
        if (result.mediaType === 'audio') {
          const created = await Audio.Sound.createAsync({ uri: result.url }, { shouldPlay: true });
          if (mounted) sound = created.sound;
          else await created.sound.unloadAsync();
        }
      } catch (e) {
        if (mounted) setError(e instanceof Error ? e.message : '无法播放');
      }
    })();

    return () => {
      mounted = false;
      sound?.unloadAsync().catch(() => undefined);
    };
  }, [client, itemId]);

  return (
    <View style={styles.root}>
      <View style={styles.bar}>
        <TouchableOpacity onPress={() => navigation.goBack()} hitSlop={8}>
          <Ionicons name="chevron-down" size={26} color={C.text} />
        </TouchableOpacity>
        <Text style={styles.barTitle} numberOfLines={1}>正在播放</Text>
        <View style={{ width: 26 }} />
      </View>

      {error ? (
        <View style={styles.center}>
          <Ionicons name="alert-circle-outline" size={38} color={C.danger} />
          <Text style={styles.errorText}>{error}</Text>
        </View>
      ) : !source ? (
        <View style={styles.center}>
          <ActivityIndicator color={C.primary} size="large" />
        </View>
      ) : source.mediaType === 'video' ? (
        <Video
          source={{ uri: source.url }}
          style={styles.video}
          resizeMode={ResizeMode.CONTAIN}
          shouldPlay
          useNativeControls
          onError={() => setError('视频加载失败，请检查服务器或网络连接')}
        />
      ) : (
        <View style={styles.center}>
          <View style={styles.audioIcon}>
            <Ionicons name="musical-notes" size={40} color="#fff" />
          </View>
          <Text style={styles.audioText}>音频播放中</Text>
        </View>
      )}
    </View>
  );
}

function makeStyles(C: ThemeColors, L: LayoutInfo) {
  return StyleSheet.create({
    root: { flex: 1, backgroundColor: '#000' },
    bar: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: L.gutter,
      paddingTop: L.topInset + 12,
      paddingBottom: spacing.md,
      backgroundColor: C.background,
    },
    barTitle: { color: C.text, fontSize: fontSize.md, fontWeight: '600', flex: 1, textAlign: 'center' },
    video: { flex: 1, width: '100%' },
    center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: spacing.lg },
    errorText: { color: C.textMuted, fontSize: fontSize.sm, textAlign: 'center', paddingHorizontal: spacing.xl },
    audioIcon: {
      width: 96,
      height: 96,
      borderRadius: 28,
      backgroundColor: C.primary,
      alignItems: 'center',
      justifyContent: 'center',
    },
    audioText: { color: C.textSecondary, fontSize: fontSize.sm },
  });
}
