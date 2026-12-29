import { Inter_400Regular, Inter_500Medium, Inter_600SemiBold, Inter_700Bold, useFonts } from '@expo-google-fonts/inter';
import { Stack, useGlobalSearchParams, usePathname } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { SpiceLoader } from '@/components/common/SpiceLoader';
import { InstallPrompt } from '@/features/install/InstallPrompt';
import { UpdatePrompt } from '@/features/update/UpdatePrompt';
import { loadLastPage, pageHref, rememberPage } from '@/services/lastPage';
import { useShop } from '@/store/shop';
import { color } from '@/theme';

if (Platform.OS === 'web' && typeof document !== 'undefined' && !document.getElementById('no-input-outline')) {
  const style = document.createElement('style');
  style.id = 'no-input-outline';
  style.textContent = 'input, textarea, input:focus, textarea:focus, input:focus-visible, textarea:focus-visible'
    + ' { outline: none !important; box-shadow: none !important; -webkit-tap-highlight-color: transparent; }';
  document.head.appendChild(style);
}

export default function RootLayout() {
  const load = useShop(s => s.load);
  const catalogStatus = useShop(s => s.status);
  const [fontsLoaded, fontError] = useFonts({
    Inter: Inter_400Regular,
    InterMedium: Inter_500Medium,
    InterSemi: Inter_600SemiBold,
    InterBold: Inter_700Bold,
    Praise: require('@expo-google-fonts/praise/400Regular/Praise_400Regular.ttf'),
  });

  const [pageReady, setPageReady] = useState(false);

  useEffect(() => { void load(); }, [load]);
  useEffect(() => { void loadLastPage().finally(() => setPageReady(true)); }, []);
  useEffect(() => { void SplashScreen.hideAsync(); }, []);

  if ((!fontsLoaded && !fontError) || !pageReady) {
    return <SafeAreaProvider>
      <SpiceLoader />
    </SafeAreaProvider>;
  }

  return <SafeAreaProvider>
    <StatusBar style="light" />
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: color.background } }}>
      <Stack.Screen name="index" />
      <Stack.Screen name="login" options={{
        animation: Platform.OS === 'web' ? 'none' : 'slide_from_bottom',
        animationDuration: 480,
        contentStyle: { backgroundColor: '#000000' },
      }} />
      <Stack.Screen name="(tabs)" />
      <Stack.Screen name="product/[id]" />
      <Stack.Screen name="checkout" />
      <Stack.Screen name="orders/index" />
      <Stack.Screen name="orders/[id]" />
      <Stack.Screen name="addresses" />
      <Stack.Screen name="legal/[page]" />
    </Stack>
    <PageMemory />
    <InstallPrompt />
    <UpdatePrompt />
    {catalogStatus === 'loading' && <View style={styles.loading} pointerEvents="auto">
      <SpiceLoader />
    </View>}
  </SafeAreaProvider>;
}

function PageMemory() {
  const href = pageHref(usePathname(), useGlobalSearchParams());
  useEffect(() => { if (href) rememberPage(href); }, [href]);
  return null;
}

const styles = StyleSheet.create({
  loading: { ...StyleSheet.absoluteFill, zIndex: 40, backgroundColor: '#000000' },
});
