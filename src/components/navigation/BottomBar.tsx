import type { BottomTabBarProps } from 'expo-router/js-tabs';
import { FileSearch, Heart, House, ShoppingCart, UserRound, type LucideIcon } from 'lucide-react-native';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Easing, Platform, StyleSheet, Text, View, type ViewStyle } from 'react-native';
import Svg, { Defs, LinearGradient, RadialGradient, Rect, Stop } from 'react-native-svg';
import { Tap } from '@/components/common';
import { barLift, bottomBarHeight, bottomInset } from '@/hooks/useBottomInset';
import { useCart } from '@/store/shop';
import { color, font } from '@/theme';

const idle = '#B0B0A8';
const native = Platform.OS !== 'web';
const inset = 8;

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
  const route = state.routes[state.index]?.name;
  const active = route === 'categories' ? 'shop' : route;
  const index = Math.max(0, tabs.findIndex(tab => tab.name === active));
  const [width, setWidth] = useState(0);
  const slot = Math.max(0, (width - 2 - inset * 2) / tabs.length);
  const slide = useRef(new Animated.Value(index)).current;
  const pulse = useRef(new Animated.Value(0)).current;
  const offset = useMemo(() => Animated.multiply(slide, slot), [slide, slot]);

  useEffect(() => {
    const move = Animated.spring(slide, {
      toValue: index, stiffness: 170, damping: 20, mass: 0.9, useNativeDriver: native, isInteraction: false,
    });
    move.start();
    return () => move.stop();
  }, [index, slide]);

  useEffect(() => {
    const breathe = (toValue: number) => Animated.timing(pulse, {
      toValue, duration: 1300, easing: Easing.inOut(Easing.sin), useNativeDriver: native, isInteraction: false,
    });
    const loop = Animated.loop(Animated.sequence([breathe(1), breathe(0)]));
    loop.start();
    return () => loop.stop();
  }, [pulse]);

  const open = (name: string) => {
    const route = state.routes.find(r => r.name === name);
    if (route) navigateToTab(route.key);
  };

  return <View style={[styles.wrap, { bottom: barLift(bottomInset(insets.bottom)) }]}>
    <View style={[styles.shell, glass]} onLayout={e => setWidth(e.nativeEvent.layout.width)}>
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
      {slot > 0 && <Animated.View pointerEvents="none" style={[styles.track, {
        width: slot, transform: [{ translateX: offset }],
      }]}>
        <Animated.View style={[styles.glow, {
          opacity: pulse.interpolate({ inputRange: [0, 1], outputRange: [0.7, 1] }),
          transform: [{ scale: pulse.interpolate({ inputRange: [0, 1], outputRange: [0.92, 1.08] }) }],
        }]}>
          <Svg width={50} height={50}>
            <Defs>
              <RadialGradient id="navGlow" cx="50%" cy="50%" r="50%">
                <Stop offset="0" stopColor={color.lime} stopOpacity="0.4" />
                <Stop offset="1" stopColor={color.lime} stopOpacity="0" />
              </RadialGradient>
            </Defs>
            <Rect width="50" height="50" fill="url(#navGlow)" />
          </Svg>
        </Animated.View>
        <View style={styles.pill} />
        <View style={styles.dot} />
      </Animated.View>}
      {tabs.map(({ name, label, icon }) => {
        const selected = active === name;
        const cart = name === 'cart';
        return <Tap key={name} accessibilityRole="tab" accessibilityLabel={cart ? `Cart, ${count} items` : label}
          accessibilityState={{ selected }} onPress={() => open(name)} style={styles.item}>
          <TabIcon icon={icon} selected={selected} filled={name === 'home'} badge={cart ? count : 0} />
        </Tap>;
      })}
    </View>
  </View>;
}

function TabIcon({ icon: Icon, selected, filled, badge }: {
  icon: LucideIcon; selected: boolean; filled: boolean; badge: number;
}) {
  const on = useRef(new Animated.Value(selected ? 1 : 0)).current;

  useEffect(() => {
    const change = Animated.timing(on, {
      toValue: selected ? 1 : 0, duration: 280, easing: Easing.out(Easing.cubic),
      useNativeDriver: native, isInteraction: false,
    });
    change.start();
    return () => change.stop();
  }, [on, selected]);

  return <Animated.View style={[styles.icon, { transform: [
    { translateY: on.interpolate({ inputRange: [0, 1], outputRange: [0, -3] }) },
    { scale: on.interpolate({ inputRange: [0, 0.6, 1], outputRange: [1, 1.16, 1.1] }) },
  ] }]}>
    <Animated.View style={[styles.layer, { opacity: on.interpolate({ inputRange: [0, 1], outputRange: [1, 0] }) }]}>
      <Icon size={24} color={idle} strokeWidth={1.7} />
    </Animated.View>
    <Animated.View style={[styles.layer, { opacity: on }]}>
      <Icon size={24} color={color.lime} strokeWidth={1.9} fill={filled ? 'rgba(228, 245, 66, 0.18)' : 'none'} />
    </Animated.View>
    {badge > 0 && <View style={styles.badge}><Text style={styles.badgeText}>{badge}</Text></View>}
  </Animated.View>;
}

const styles = StyleSheet.create({
  wrap: { position: 'absolute', left: 0, right: 0, paddingHorizontal: 14, alignItems: 'center', pointerEvents: 'box-none' },
  shell: { width: '100%', maxWidth: 480, height: bottomBarHeight, flexDirection: 'row', paddingHorizontal: inset,
    borderRadius: 27, backgroundColor: Platform.OS === 'web' ? 'rgba(16, 16, 12, 0.9)' : '#15150F',
    borderWidth: 1, borderColor: 'rgba(255, 255, 255, 0.12)', borderTopColor: 'rgba(228, 245, 66, 0.38)' },
  glass: { ...StyleSheet.absoluteFill, borderRadius: 26, overflow: 'hidden' },
  item: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  icon: { width: 28, height: 26, alignItems: 'center', justifyContent: 'center' },
  layer: { ...StyleSheet.absoluteFill, alignItems: 'center', justifyContent: 'center' },
  track: { position: 'absolute', left: inset, top: 0, bottom: 0, alignItems: 'center', justifyContent: 'center' },
  glow: { position: 'absolute', width: 50, height: 50 },
  pill: { position: 'absolute', width: 46, height: 40, borderRadius: 20, backgroundColor: 'rgba(228, 245, 66, 0.12)' },
  dot: { position: 'absolute', bottom: 5, width: 14, height: 3, borderRadius: 2, backgroundColor: color.lime },
  badge: { position: 'absolute', top: -6, right: -7, minWidth: 16, height: 16, borderRadius: 8, paddingHorizontal: 3,
    backgroundColor: color.lime, alignItems: 'center', justifyContent: 'center' },
  badgeText: { fontFamily: font.bold, fontSize: 9, lineHeight: 11, color: '#14140E' },
});
