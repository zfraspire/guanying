import React, { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import type { ServerConfig } from '@guanying/core';
import { radius, fontSize, spacing, type ThemeColors } from '@guanying/design';
import { useSession } from '../session';
import { useTheme } from '../theme';
import { useLayout, type LayoutInfo } from '../layout';
import { BrandMark } from '../BrandLogo';
import { ThemeToggle } from '../components';

export default function ServerSetupScreen() {
  const { connect } = useSession();
  const { colors: C } = useTheme();
  const L = useLayout(false);
  const styles = useMemo(() => makeStyles(C, L), [C, L]);
  const [url, setUrl] = useState('');
  const [name, setName] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [type, setType] = useState<'jellyfin' | 'emby'>('jellyfin');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async () => {
    const trimmed = url.trim().replace(/\/+$/, '');
    if (!trimmed || !username.trim() || !password) {
      setError('请填写服务器地址、用户名和密码');
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const config: ServerConfig = {
        id: `${type}:${trimmed}`,
        name: name.trim() || new URL(trimmed).host,
        url: trimmed,
        type,
        createdAt: Date.now(),
      };
      await connect(config, username.trim(), password);
    } catch (e) {
      setError(e instanceof Error ? e.message : '连接失败');
    } finally {
      setBusy(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.root}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <View style={styles.topRow}><ThemeToggle /></View>
        <View style={styles.hero}>
          <BrandMark size={L.isTablet ? 104 : 84} />
          <Text style={styles.brand}>观影</Text>
          <Text style={styles.tagline}>你的影音，一触即达</Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>连接媒体服务器</Text>
          <Text style={styles.cardHint}>支持 Jellyfin 与 Emby</Text>

          <Field label="服务器地址" value={url} onChange={setUrl} placeholder="http://192.168.1.10:8096" autoCapitalize="none" />
          <Field label="名称（可选）" value={name} onChange={setName} placeholder="我的家庭影院" />
          <Field label="用户名" value={username} onChange={setUsername} placeholder="用户名" autoCapitalize="none" />
          <Field label="密码" value={password} onChange={setPassword} placeholder="密码" secure />

          <Text style={styles.fieldLabel}>服务器类型</Text>
          <View style={styles.segment}>
            {(['jellyfin', 'emby'] as const).map((item) => (
              <TouchableOpacity
                key={item}
                style={[styles.segmentItem, type === item && styles.segmentActive]}
                onPress={() => setType(item)}
              >
                <Text style={[styles.segmentText, type === item && styles.segmentTextActive]}>
                  {item === 'jellyfin' ? 'Jellyfin' : 'Emby'}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {error ? (
            <View style={styles.errorBox}>
              <Ionicons name="alert-circle-outline" size={16} color={C.danger} />
              <Text style={styles.errorText}>{error}</Text>
            </View>
          ) : null}

          <TouchableOpacity style={styles.button} onPress={submit} disabled={busy} activeOpacity={0.85}>
            {busy ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.buttonText}>连接并登录</Text>
            )}
          </TouchableOpacity>
        </View>

        <Text style={styles.footnote}>数据仅保存在本机 · 不会上传</Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function Field({
  label,
  value,
  onChange,
  placeholder,
  secure,
  autoCapitalize,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  secure?: boolean;
  autoCapitalize?: 'none' | 'sentences';
}) {
  const { colors: C } = useTheme();
  const L = useLayout(false);
  const styles = useMemo(() => makeStyles(C, L), [C, L]);
  return (
    <>
      <Text style={styles.fieldLabel}>{label}</Text>
      <TextInput
        style={styles.input}
        value={value}
        onChangeText={onChange}
        placeholder={placeholder}
        placeholderTextColor={C.textMuted}
        secureTextEntry={secure}
        autoCapitalize={autoCapitalize ?? 'sentences'}
        autoCorrect={false}
      />
    </>
  );
}

function makeStyles(C: ThemeColors, L: LayoutInfo) {
  return StyleSheet.create({
    root: { flex: 1, backgroundColor: C.background },
    scroll: {
      padding: L.gutter,
      paddingTop: L.topInset + 20,
      paddingBottom: 40,
      flexGrow: 1,
      maxWidth: 640,
      width: '100%',
      alignSelf: 'center',
    },
    topRow: { alignItems: 'flex-end' },
    hero: { alignItems: 'center', marginBottom: spacing.xxl, marginTop: L.isTablet ? 32 : 16 },
    brand: { color: C.text, fontSize: L.isTablet ? 40 : 34, fontWeight: '800', marginTop: spacing.lg, letterSpacing: 1 },
    tagline: { color: C.textMuted, fontSize: fontSize.sm, marginTop: 4 },
    card: {
      backgroundColor: C.surface,
      borderRadius: radius.lg,
      padding: L.isTablet ? spacing.xxl : spacing.xl,
      borderWidth: 1,
      borderColor: C.border,
    },
    cardTitle: { color: C.text, fontSize: fontSize.lg, fontWeight: '700' },
    cardHint: { color: C.textMuted, fontSize: fontSize.xs, marginTop: 4, marginBottom: spacing.lg },
    fieldLabel: { color: C.textSecondary, fontSize: fontSize.xs, marginBottom: 6, marginTop: spacing.md },
    input: {
      backgroundColor: C.backgroundElevated,
      borderRadius: radius.sm,
      borderWidth: 1,
      borderColor: C.border,
      paddingHorizontal: spacing.md,
      paddingVertical: 13,
      color: C.text,
      fontSize: fontSize.md,
    },
    segment: { flexDirection: 'row', backgroundColor: C.backgroundElevated, borderRadius: radius.sm, padding: 4, marginTop: 2 },
    segmentItem: { flex: 1, paddingVertical: 10, borderRadius: radius.xs, alignItems: 'center' },
    segmentActive: { backgroundColor: C.primary },
    segmentText: { color: C.textMuted, fontSize: fontSize.sm, fontWeight: '600' },
    segmentTextActive: { color: '#fff' },
    errorBox: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: spacing.lg },
    errorText: { color: C.danger, fontSize: fontSize.xs, flex: 1 },
    button: {
      backgroundColor: C.primary,
      borderRadius: radius.md,
      paddingVertical: 15,
      alignItems: 'center',
      marginTop: spacing.xl,
    },
    buttonText: { color: '#fff', fontWeight: '700', fontSize: fontSize.md },
    footnote: { textAlign: 'center', color: C.textMuted, fontSize: fontSize.xs, marginTop: spacing.xl },
  });
}
