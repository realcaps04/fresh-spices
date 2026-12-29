import { Tabs } from 'expo-router/js-tabs';
import { BottomBar } from '@/components/navigation/BottomBar';
import { color } from '@/theme';

export default function TabsLayout() {
  return <Tabs backBehavior="history" tabBar={props => <BottomBar {...props} />}
    screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: color.background } }}>
    <Tabs.Screen name="home" />
    <Tabs.Screen name="shop" />
    <Tabs.Screen name="categories" />
    <Tabs.Screen name="cart" />
    <Tabs.Screen name="bulk" />
    <Tabs.Screen name="saved" />
    <Tabs.Screen name="account" />
  </Tabs>;
}
