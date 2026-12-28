import type { BottomTabBarProps } from 'expo-router/js-tabs';
import { Heart, House, ScanLine, Search, UserRound, type LucideIcon } from 'lucide-react-native';
import { StyleSheet, Text, View } from 'react-native';
import { Tap } from '@/components/common';
import { bottomInset } from '@/hooks/useBottomInset';
import { useCart } from '@/store/shop';
import { font } from '@/theme';

const yellow = '#FFC20E';
const idle = '#C9C9CC';

const left: { name: string; label: string; icon: LucideIcon }[] = [
  { name: 'home', label: 'Home', icon: House },
  { name: 'shop', label: 'Search spices', icon: Search },
];
const right: { name: string; label: string; icon: LucideIcon }[] = [
  { name: 'saved', label: 'Saved spices', icon: Heart },
  { name: 'account', label: 'Account', icon: UserRound },
];

export function BottomBar({ state, navigateToTab, insets }: BottomTabBarProps) {
  const count = useCart().reduce((sum, item) => sum + item.quantity, 0);
  const active = state.routes[state.index]?.name;

  const open = (name: string) => {
    const route = state.routes.find(r => r.name === name);
    if (route) navigateToTab(route.key);
  };

  const item = ({ name, label, icon: Icon }: (typeof left)[number]) => {
    const selected = active === name || (name === 'shop' && active === 'categories');
    return <Tap key={name} accessibilityRole="tab" accessibilityLabel={label}
      accessibilityState={{ selected }} onPress={() => open(name)} style={styles.item}>
      <Icon size={26} color={selected ? yellow : idle} strokeWidth={1.8} />
    </Tap>;
  };

  return <View style={styles.wrap}>
    <View style={[styles.bar, { paddingBottom: bottomInset(insets.bottom) }]}>
      <View style={styles.row}>
        {left.map(item)}
        <View style={styles.item} />
        {right.map(item)}
      </View>
    </View>
    <Tap accessibilityRole="tab" accessibilityLabel={`Cart, ${count} items`}
      accessibilityState={{ selected: active === 'cart' }} onPress={() => open('cart')} style={styles.centerRing}>
      <View style={styles.center}>
        <ScanLine size={26} color="#1A1A1A" strokeWidth={2.2} />
        {count > 0 && <View style={styles.badge}><Text style={styles.badgeText}>{count}</Text></View>}
      </View>
    </Tap>
  </View>;
}

const styles = StyleSheet.create({
  wrap: { backgroundColor: 'transparent', paddingTop: 26, marginTop: -26, alignItems: 'center', pointerEvents: 'box-none' },
  bar: { alignSelf: 'stretch', backgroundColor: '#25252B', borderTopLeftRadius: 28, borderTopRightRadius: 28 },
  row: { flexDirection: 'row', height: 68, width: '100%', maxWidth: 760, alignSelf: 'center', paddingHorizontal: 8 },
  item: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  centerRing: { position: 'absolute', top: 0, width: 76, height: 76, borderRadius: 38, backgroundColor: '#151517',
    alignItems: 'center', justifyContent: 'center' },
  center: { width: 64, height: 64, borderRadius: 32, backgroundColor: yellow, alignItems: 'center', justifyContent: 'center' },
  badge: { position: 'absolute', top: -4, right: -4, borderWidth: 2, borderColor: yellow, minWidth: 18, height: 18, borderRadius: 9, paddingHorizontal: 4,
    backgroundColor: '#151517', alignItems: 'center', justifyContent: 'center' },
  badgeText: { fontFamily: font.bold, fontSize: 10, color: '#FFF' },
});
