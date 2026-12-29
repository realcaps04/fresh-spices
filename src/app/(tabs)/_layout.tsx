import { Tabs } from 'expo-router/js-tabs';
import { usePathname } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { BottomBar } from '@/components/navigation/BottomBar';
import { color } from '@/theme';

export default function TabsLayout() {
  const home = usePathname() === '/home';
  return <>
    <StatusBar style={home ? 'light' : 'dark'} />
    <Tabs backBehavior="history" tabBar={props => <BottomBar {...props} />}
      screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: home ? '#000000' : color.cream } }}>
      <Tabs.Screen name="home" options={{ sceneStyle: { backgroundColor: '#000000' } }} />
      <Tabs.Screen name="shop" />
      <Tabs.Screen name="categories" />
      <Tabs.Screen name="cart" />
      <Tabs.Screen name="saved" />
      <Tabs.Screen name="account" />
    </Tabs>
  </>;
}
