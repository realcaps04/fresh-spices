import type { BottomTabBarProps } from 'expo-router/js-tabs';
import { FileSearch, Heart, House, ShoppingCart, UserRound, type LucideIcon } from 'lucide-react-native';
import { Platform, StyleSheet, Text, View, type ViewStyle } from 'react-native';
import Svg, { Defs, LinearGradient, RadialGradient, Rect, Stop } from 'react-native-svg';
import { Tap } from '@/components/common';
import { barLift, bottomBarHeight, bottomInset } from '@/hooks/useBottomInset';
import { useCart } from '@/store/shop';
import { color, font } from '@/theme';

const idle = '#B0B0A8';

const tabs: { name: string; label: string; icon: LucideIcon }[] = [
  { name: 'home', label: 'Home', icon: House },
  { name: 'shop', label: 'Browse', icon: FileSearch },
  { name: 'cart', label: 'Cart', icon: ShoppingCart },
  { name: 'saved', label: 'Saved', icon: Heart },
  { name: 'account', label: 'Account', icon: UserRound },
];

const glass = (Platform.OS === 'web'
  ? { backdropFilter: 'blur(18px)', WebkitBackdropFilter: 'blur(18px)',
      boxShadow: '0 12px 28px rgba(0, 0, 0, 0.45)' }
  : { shadowColor: '#000', shadowOpacity: 0.4, shadowRadius: 14, shadowOffset: { width: 0, height: 10 }, elevation: 12 }
) as ViewStyle;

export function BottomBar({ state, navigateToTab, insets }: BottomTabBarProps) {
  const count = useCart().reduce((sum, item) => sum + item.quantity, 0);
  const active = state.routes[state.index]?.name;

  const open = (name: string) => {
    const route = state.routes.find(r => r.name === name);
    if (route) navigateToTab(route.key);
  };

  return <View style={[styles.wrap, { bottom: barLift(bottomInset(insets.bottom)) }]}>
    <View style={[styles.shell, glass]}>
      <View pointerEvents="none" style={styles.glass}>
        <Svg width="100%" height="100%">
          <Defs>
            <LinearGradient id="navSheen" x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0" stopColor="#FFFFFF" stopOpacity="0.14" />
              <Stop offset="0.45" stopColor="#FFFFFF" stopOpacity="0.02" />
              <Stop offset="1" stopColor="#000000" stopOpacity="0.3" />
            </LinearGradient>
            <RadialGradient id="navTint" cx="50%" cy="0%" r="60%">
              <Stop offset="0" stopColor={color.lime} stopOpacity="0.16" />
              <Stop offset="1" stopColor={color.lime} stopOpacity="0" />
            </RadialGradient>
          </Defs>
          <Rect width="100%" height="100%" fill="url(#navSheen)" />
          <Rect width="100%" height="100%" fill="url(#navTint)" />
        </Svg>
      </View>
      {tabs.map(({ name, label, icon: Icon }) => {
        const selected = active === name || (name === 'shop' && active === 'categories');
        const tint = selected ? color.lime : idle;
        const cart = name === 'cart';
        return <Tap key={name} accessibilityRole="tab" accessibilityLabel={cart ? `Cart, ${count} items` : label}
          accessibilityState={{ selected }} onPress={() => open(name)} style={styles.item}>
          <View style={styles.icon}>
            {selected && <Svg pointerEvents="none" width={64} height={64} style={styles.glow}>
              <Defs>
                <RadialGradient id="navGlow" cx="50%" cy="50%" r="50%">
                  <Stop offset="0" stopColor={color.lime} stopOpacity="0.36" />
                  <Stop offset="1" stopColor={color.lime} stopOpacity="0" />
                </RadialGradient>
              </Defs>
              <Rect width="64" height="64" fill="url(#navGlow)" />
            </Svg>}
            <Icon size={24} color={tint} strokeWidth={1.7} fill={selected && name === 'home' ? 'rgba(228, 245, 66, 0.18)' : 'none'} />
            {cart && count > 0 && <View style={styles.badge}><Text style={styles.badgeText}>{count}</Text></View>}
          </View>
          <Text numberOfLines={1} style={[styles.label, { color: selected ? '#F4FFB8' : idle }]}>{label}</Text>
        </Tap>;
      })}
    </View>
  </View>;
}

const styles = StyleSheet.create({
  wrap: { position: 'absolute', left: 0, right: 0, paddingHorizontal: 14, alignItems: 'center', pointerEvents: 'box-none' },
  shell: { width: '100%', maxWidth: 480, height: bottomBarHeight, flexDirection: 'row', paddingHorizontal: 8,
    borderRadius: 30, backgroundColor: Platform.OS === 'web' ? 'rgba(16, 16, 12, 0.9)' : '#15150F',
    borderWidth: 1, borderColor: 'rgba(255, 255, 255, 0.12)', borderTopColor: 'rgba(228, 245, 66, 0.38)' },
  glass: { ...StyleSheet.absoluteFill, borderRadius: 29, overflow: 'hidden' },
  item: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 4 },
  icon: { width: 28, height: 26, alignItems: 'center', justifyContent: 'center' },
  glow: { position: 'absolute', left: -18, top: -19 },
  label: { fontFamily: font.medium, fontSize: 11, lineHeight: 14 },
  badge: { position: 'absolute', top: -6, right: -7, minWidth: 16, height: 16, borderRadius: 8, paddingHorizontal: 3,
    backgroundColor: color.lime, alignItems: 'center', justifyContent: 'center' },
  badgeText: { fontFamily: font.bold, fontSize: 9, lineHeight: 11, color: '#14140E' },
});
