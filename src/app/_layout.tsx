import { Inter_400Regular, Inter_500Medium, Inter_600SemiBold, Inter_700Bold, useFonts } from '@expo-google-fonts/inter';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { SpiceLoader } from '@/components/common/SpiceLoader';
import { InstallPrompt } from '@/features/install/InstallPrompt';
import { UpdatePrompt } from '@/features/update/UpdatePrompt';
import { useShop } from '@/store/shop';
import { color } from '@/theme';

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

  useEffect(() => { void load(); }, [load]);
  useEffect(() => { void SplashScreen.hideAsync(); }, []);

  if (!fontsLoaded && !fontError) {
    return <SafeAreaProvider>
      <SpiceLoader />
    </SafeAreaProvider>;
  }

  return <SafeAreaProvider>
    <StatusBar style="dark" />
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: color.cream } }}>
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
    <InstallPrompt />
    <UpdatePrompt />
    {catalogStatus === 'loading' && <View style={styles.loading} pointerEvents="auto">
      <SpiceLoader />
    </View>}
  </SafeAreaProvider>;
}

const styles = StyleSheet.create({
  loading: { ...StyleSheet.absoluteFill, zIndex: 40, backgroundColor: '#000000' },
});
