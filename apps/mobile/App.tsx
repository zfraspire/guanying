import React, { useMemo } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { NavigationContainer, DefaultTheme, DarkTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { SessionProvider, useSession } from './src/session';
import { ThemeProvider, useTheme } from './src/theme';
import { useLayout, SIDE_NAV_WIDTH } from './src/layout';
import { BrandMark } from './src/BrandLogo';
import ServerSetupScreen from './src/screens/ServerSetupScreen';
import HomeScreen from './src/screens/HomeScreen';
import SearchScreen from './src/screens/SearchScreen';
import LibraryTabScreen from './src/screens/LibraryTabScreen';
import LibraryScreen from './src/screens/LibraryScreen';
import DetailScreen from './src/screens/DetailScreen';
import PlayerScreen from './src/screens/PlayerScreen';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

function MainTabs() {
  const { colors: C } = useTheme();
  const L = useLayout();

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarPosition: L.sideNav ? 'left' : 'bottom',
        tabBarVariant: L.sideNav ? 'material' : 'uikit',
        tabBarLabelPosition: L.sideNav ? 'beside-icon' : 'below-icon',
        tabBarStyle: L.sideNav
          ? {
              width: SIDE_NAV_WIDTH,
              backgroundColor: C.backgroundElevated,
              borderRightColor: C.border,
            }
          : {
              backgroundColor: C.backgroundElevated,
              borderTopColor: C.border,
              borderTopWidth: 1,
              height: 64,
              paddingBottom: 8,
              paddingTop: 6,
            },
        tabBarActiveTintColor: C.primary,
        tabBarInactiveTintColor: C.textMuted,
        tabBarLabelStyle: { fontSize: 11, fontWeight: '600' },
        tabBarIcon: ({ color, size }) => {
          const icon = route.name === '首页' ? 'home-outline' : route.name === '搜索' ? 'search-outline' : 'grid-outline';
          return <Ionicons name={icon as any} size={size} color={color} />;
        },
      })}
    >
      <Tab.Screen name="首页" component={HomeScreen} />
      <Tab.Screen name="搜索" component={SearchScreen} />
      <Tab.Screen name="媒体库" component={LibraryTabScreen} />
    </Tab.Navigator>
  );
}

function Root() {
  const { ready, client } = useSession();
  const { mode, colors: C } = useTheme();

  const navTheme = useMemo(() => {
    const base = mode === 'dark' ? DarkTheme : DefaultTheme;
    return {
      ...base,
      colors: {
        ...base.colors,
        background: C.background,
        card: C.surface,
        text: C.text,
        border: C.border,
        primary: C.primary,
      },
    };
  }, [mode, C]);

  if (!ready) {
    return (
      <View style={[styles.loading, { backgroundColor: C.background }]}>
        <BrandMark size={72} />
        <ActivityIndicator color={C.primary} size="small" style={styles.spinner} />
      </View>
    );
  }

  return (
    <>
      <StatusBar style={mode === 'dark' ? 'light' : 'dark'} />
      <NavigationContainer theme={navTheme}>
        <Stack.Navigator screenOptions={{ headerShown: false, animation: 'slide_from_right' }}>
          {client ? (
            <>
              <Stack.Screen name="Main" component={MainTabs} />
              <Stack.Screen name="Library" component={LibraryScreen} />
              <Stack.Screen name="Detail" component={DetailScreen} />
              <Stack.Screen name="Player" component={PlayerScreen} options={{ animation: 'fade' }} />
            </>
          ) : (
            <Stack.Screen name="Setup" component={ServerSetupScreen} />
          )}
        </Stack.Navigator>
      </NavigationContainer>
    </>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <SessionProvider>
          <Root />
        </SessionProvider>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  loading: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  spinner: { marginTop: 24 },
});
