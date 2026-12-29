import type { BottomTabBarProps } from 'expo-router/js-tabs';
import { Boxes, FileSearch, House, ShoppingCart, UserRound, type LucideIcon } from 'lucide-react-native';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Easing, Platform, StyleSheet, Text, View, type ViewStyle } from 'react-native';
import Svg, { Defs, LinearGradient, RadialGradient, Rect, Stop } from 'react-native-svg';
import { Tap, useLayout } from '@/components/common';
import { barLift, bottomBarHeight, bottomInset } from '@/hooks/useBottomInset';
import { useCart } from '@/store/shop';
import { color, font } from '@/theme';

const idle = '#B0B0B0';
const native = Platform.OS !== 'web';
const inset = 8;
const margin = 14;

const tabs: { name: string; label: string; icon: LucideIcon }[] = [
  { name: 'home', label: 'Home', icon: House },
  { name: 'shop', label: 'Browse', icon: FileSearch },
  { name: 'cart', label: 'Cart', icon: ShoppingCart },
  { name: 'bulk', label: 'Bulk order', icon: Boxes },
  { name: 'account', label: 'Account', icon: UserRound },
];
const cartIndex = tabs.findIndex(tab => tab.name === 'cart');

const glass = (Platform.OS === 'web'
  ? { backdropFilter: 'blur(18px)', WebkitBackdropFilter: 'blur(18px)',
      boxShadow: '0 12px 28px rgba(0, 0, 0, 0.45)' }
  : { shadowColor: '#000', shadowOpacity: 0.4, shadowRadius: 14, shadowOffset: { width: 0, height: 10 }, elevation: 12 }
) as ViewStyle;

export function BottomBar({ state, navigateToTab, insets }: BottomTabBarProps) {
  const count = useCart().reduce((sum, item) => sum + item.quantity, 0);
  const { pad } = useLayout();
  const route = state.routes[state.index]?.name;
  const active = route === 'categories' ? 'shop' : route === 'saved' ? 'account' : route;
  const docked = active !== 'home';
  const index = Math.max(0, tabs.findIndex(tab => tab.name === active));
  const [space, setSpace] = useState(0);
  const full = Math.min(480, Math.max(0, space - margin * 2));
  const slot = Math.max(0, (full - 2 - inset * 2) / tabs.length);

  const slide = useRef(new Animated.Value(index)).current;
  const dock = useRef(new Animated.Value(docked ? 1 : 0)).current;
  const shown = useRef(new Animated.Value(active === 'cart' ? 0 : 1)).current;
  const pulse = useRef(new Animated.Value(0)).current;

  const motion = useMemo(() => {
    const cartWidth = dock.interpolate({ inputRange: [0, 1], outputRange: [slot, 0] });
    const pastCart = slide.interpolate({
      inputRange: [cartIndex, cartIndex + 1], outputRange: [0, 1], extrapolate: 'clamp',
    });
    const shift = Animated.multiply(Animated.multiply(dock, pastCart), slot);
    return {
      shell: dock.interpolate({ inputRange: [0, 1], outputRange: [full, full - slot] }),
      cartWidth,
      cartFade: dock.interpolate({ inputRange: [0, 0.55], outputRange: [1, 0], extrapolate: 'clamp' }),
      cartScale: dock.interpolate({ inputRange: [0, 1], outputRange: [1, 0.5] }),
      offset: Animated.subtract(Animated.multiply(slide, slot), shift),
      topFade: dock.interpolate({ inputRange: [0.35, 1], outputRange: [0, 1], extrapolate: 'clamp' }),
      topDrop: dock.interpolate({ inputRange: [0, 1], outputRange: [18, 0] }),
      topScale: dock.interpolate({ inputRange: [0, 1], outputRange: [0.6, 1] }),
    };
  }, [dock, full, slide, slot]);

  useEffect(() => {
    const move = Animated.spring(slide, {
      toValue: index, stiffness: 170, damping: 20, mass: 0.9, useNativeDriver: false, isInteraction: false,
    });
    move.start();
    return () => move.stop();
  }, [index, slide]);

  useEffect(() => {
    const move = Animated.timing(dock, {
      toValue: docked ? 1 : 0, duration: 420, easing: Easing.inOut(Easing.cubic),
      useNativeDriver: false, isInteraction: false,
    });
    move.start();
    return () => move.stop();
  }, [dock, docked]);

  useEffect(() => {
    const fade = Animated.timing(shown, {
      toValue: active === 'cart' ? 0 : 1, duration: 220, useNativeDriver: false, isInteraction: false,
    });
    fade.start();
    return () => fade.stop();
  }, [active, shown]);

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

  const cartLabel = `Cart, ${count} items`;

  return <>
    <Animated.View pointerEvents={docked ? 'box-none' : 'none'} aria-hidden={!docked}
      importantForAccessibility={docked ? 'auto' : 'no-hide-descendants'}
      style={[styles.top, { top: insets.top + 10, right: insets.right + pad, opacity: motion.topFade,
        transform: [{ translateY: motion.topDrop }, { scale: motion.topScale }] }]}>
      <Tap accessibilityLabel={cartLabel} accessibilityState={{ selected: active === 'cart' }}
        focusable={docked} onPress={() => open('cart')} style={[styles.topButton, glass]}>
        <ShoppingCart size={21} color={active === 'cart' ? color.lime : color.ink} strokeWidth={1.9} />
        {count > 0 && <View style={styles.topBadge}><Text style={styles.badgeText}>{count}</Text></View>}
      </Tap>
    </Animated.View>

    <View style={[styles.wrap, { bottom: barLift(bottomInset(insets.bottom)) }]}
      onLayout={e => setSpace(e.nativeEvent.layout.width)}>
      {slot > 0 && <Animated.View style={[styles.shell, glass, { width: motion.shell }]}>
        <View pointerEvents="none" style={styles.glass}>
          <Svg width="100%" height="100%">
            <Defs>
              <LinearGradient id="navSheen" x1="0" y1="0" x2="0" y2="1">
                <Stop offset="0" stopColor="#FFFFFF" stopOpacity="0.14" />
                <Stop offset="0.45" stopColor="#FFFFFF" stopOpacity="0.02" />
                <Stop offset="1" stopColor="#000000" stopOpacity="0.3" />
              </LinearGradient>
            </Defs>
            <Rect width="100%" height="100%" fill="url(#navSheen)" />
          </Svg>
        </View>
        <Animated.View pointerEvents="none" style={[styles.track, {
          width: slot, opacity: shown, transform: [{ translateX: motion.offset }],
        }]}>
          <Animated.View style={[styles.glow, {
            opacity: pulse.interpolate({ inputRange: [0, 1], outputRange: [0.7, 1] }),
            transform: [{ scale: pulse.interpolate({ inputRange: [0, 1], outputRange: [0.92, 1.08] }) }],
          }]}>
            <Svg width={50} height={50}>
              <Defs>
                <RadialGradient id="navGlow" cx="50%" cy="50%" r="50%">
                  <Stop offset="0" stopColor="#FFFFFF" stopOpacity="0.12" />
                  <Stop offset="1" stopColor="#FFFFFF" stopOpacity="0" />
                </RadialGradient>
              </Defs>
              <Rect width="50" height="50" fill="url(#navGlow)" />
            </Svg>
          </Animated.View>
          <View style={styles.pill} />
          <View style={styles.dot} />
        </Animated.View>
        {tabs.map(({ name, label, icon }) => {
          const selected = active === name;
          if (name === 'cart') {
            return <Animated.View key={name} pointerEvents={docked ? 'none' : 'auto'} aria-hidden={docked}
              importantForAccessibility={docked ? 'no-hide-descendants' : 'auto'}
              style={[styles.cartSlot, { width: motion.cartWidth, opacity: motion.cartFade }]}>
              <Tap accessibilityRole="tab" accessibilityLabel={cartLabel} accessibilityState={{ selected }}
                focusable={!docked} onPress={() => open(name)} style={[styles.item, { width: slot }]}>
                <Animated.View style={{ transform: [{ scale: motion.cartScale }] }}>
                  <TabIcon icon={icon} selected={selected} filled={false} badge={count} />
                </Animated.View>
              </Tap>
            </Animated.View>;
          }
          return <Tap key={name} accessibilityRole="tab" accessibilityLabel={label}
            accessibilityState={{ selected }} onPress={() => open(name)} style={[styles.item, { width: slot }]}>
            <TabIcon icon={icon} selected={selected} filled={name === 'home'} badge={0} />
          </Tap>;
        })}
      </Animated.View>}
    </View>
  </>;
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
      <Icon size={24} color={color.lime} strokeWidth={1.9} fill={filled ? 'rgba(228, 245, 66, 0.3)' : 'none'} />
    </Animated.View>
    {badge > 0 && <View style={styles.badge}><Text style={styles.badgeText}>{badge}</Text></View>}
  </Animated.View>;
}

const styles = StyleSheet.create({
  wrap: { position: 'absolute', left: 0, right: 0, paddingHorizontal: margin, alignItems: 'center', pointerEvents: 'box-none' },
  shell: { height: bottomBarHeight, flexDirection: 'row', paddingHorizontal: inset,
    borderRadius: 27, backgroundColor: Platform.OS === 'web' ? 'rgba(16, 16, 16, 0.9)' : '#151515',
    borderWidth: 1, borderColor: 'rgba(255, 255, 255, 0.12)', borderTopColor: 'rgba(255, 255, 255, 0.24)' },
  glass: { ...StyleSheet.absoluteFill, borderRadius: 26, overflow: 'hidden' },
  item: { height: bottomBarHeight - 2, alignItems: 'center', justifyContent: 'center' },
  cartSlot: { alignItems: 'center', overflow: 'hidden' },
  icon: { width: 28, height: 26, alignItems: 'center', justifyContent: 'center' },
  layer: { ...StyleSheet.absoluteFill, alignItems: 'center', justifyContent: 'center' },
  track: { position: 'absolute', left: inset, top: 0, bottom: 0, alignItems: 'center', justifyContent: 'center' },
  glow: { position: 'absolute', width: 50, height: 50 },
  pill: { position: 'absolute', width: 46, height: 40, borderRadius: 20, backgroundColor: 'rgba(255, 255, 255, 0.08)' },
  dot: { position: 'absolute', bottom: 5, width: 14, height: 3, borderRadius: 2, backgroundColor: color.lime },
  badge: { position: 'absolute', top: -6, right: -7, minWidth: 16, height: 16, borderRadius: 8, paddingHorizontal: 3,
    backgroundColor: color.lime, alignItems: 'center', justifyContent: 'center' },
  badgeText: { fontFamily: font.bold, fontSize: 9, lineHeight: 11, color: '#14140E' },
  top: { position: 'absolute', zIndex: 20 },
  topButton: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center',
    backgroundColor: Platform.OS === 'web' ? 'rgba(16, 16, 16, 0.9)' : '#151515',
    borderWidth: 1, borderColor: 'rgba(255, 255, 255, 0.16)' },
  topBadge: { position: 'absolute', top: -3, right: -3, minWidth: 17, height: 17, borderRadius: 9, paddingHorizontal: 3,
    backgroundColor: color.lime, alignItems: 'center', justifyContent: 'center' },
});
