import { router } from 'expo-router';
import { Minus, Plus } from 'lucide-react-native';
import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Platform, StyleSheet, Text, View, type ViewStyle } from 'react-native';
import { Tap } from '@/components/common';
import { SpiceImage } from '@/components/products/SpiceImage';
import { useShop } from '@/store/shop';
import { color, font } from '@/theme';
import type { Product } from '@/types/catalog';
import { limit, money, weight } from '@/utils/shopping';

const glass = (Platform.OS === 'web'
  ? { backdropFilter: 'blur(10px)', WebkitBackdropFilter: 'blur(10px)' }
  : {}) as ViewStyle;
const size = 40;
const wide = 112;

export function ProductCard({ product, width }: { product: Product; width?: number }) {
  const pack = product.packs[0];

  return <View style={[styles.card, width != null && { width }]}>
    <Tap onPress={() => router.push(`/product/${product.id}`)} accessibilityLabel={`Open ${product.name}`}
      style={styles.main}>
      <View style={styles.copy}>
        <Text numberOfLines={1} style={styles.name}>{product.name}</Text>
        <Text numberOfLines={2} style={styles.body}>{product.description}</Text>
        <Text style={styles.price}>{money(pack.price)}
          <Text style={styles.meta}>  ·  {product.available ? weight(pack.grams) : 'Unavailable'}</Text>
        </Text>
      </View>
      <View style={styles.imageWrap}>
        <SpiceImage source={product.images[0]} style={styles.image} label={product.name} />
      </View>
    </Tap>
    {product.available && <CartStepper product={product} grams={pack.grams} />}
  </View>;
}

function CartStepper({ product, grams }: { product: Product; grams: number }) {
  const count = useShop(s => s.lines.find(l => l.id === product.id && l.grams === grams)?.quantity ?? 0);
  const add = useShop(s => s.add);
  const change = useShop(s => s.change);
  const open = count > 0;
  const [last, setLast] = useState(count);
  const progress = useRef(new Animated.Value(open ? 1 : 0)).current;
  const bump = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    const move = Animated.timing(progress, {
      toValue: open ? 1 : 0, duration: 320, easing: Easing.out(Easing.cubic),
      useNativeDriver: false, isInteraction: false,
    });
    move.start();
    return () => move.stop();
  }, [open, progress]);

  useEffect(() => {
    if (!count) return;
    setLast(count);
    bump.setValue(1.3);
    const settle = Animated.spring(bump, { toValue: 1, friction: 5, useNativeDriver: false, isInteraction: false });
    settle.start();
    return () => settle.stop();
  }, [bump, count]);

  const reveal = progress.interpolate({ inputRange: [0, 0.4, 1], outputRange: [0, 0, 1] });

  return <Animated.View style={[styles.stepper, glass, {
    width: progress.interpolate({ inputRange: [0, 1], outputRange: [size, wide] }),
    borderColor: progress.interpolate({ inputRange: [0, 1], outputRange: ['rgba(255, 255, 255, 0.24)', color.lime] }),
  }]}>
    <Animated.View pointerEvents={open ? 'auto' : 'none'} aria-hidden={!open}
      importantForAccessibility={open ? 'auto' : 'no-hide-descendants'}
      style={[styles.extra, { opacity: reveal }]}>
      <Tap accessibilityLabel={`Remove one ${product.name}`} focusable={open} disabled={!open}
        onPress={() => change({ id: product.id, grams, quantity: count }, count - 1)} style={styles.step}>
        <Minus size={17} color={color.ink} strokeWidth={2.2} />
      </Tap>
      <Animated.Text accessibilityLiveRegion="polite" style={[styles.count, { transform: [{ scale: bump }] }]}>
        {count || last}
      </Animated.Text>
    </Animated.View>
    <Tap accessibilityLabel={open ? `Add one more ${product.name}` : `Add ${product.name} to cart`}
      disabled={count >= limit} onPress={() => add(product, grams, 1)} style={styles.plus}>
      <Animated.View style={{ transform: [{ rotate: progress.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '90deg'] }) }] }}>
        <Plus size={open ? 18 : 20} color={open ? color.lime : color.ink} strokeWidth={2.1} />
      </Animated.View>
    </Tap>
  </Animated.View>;
}

const styles = StyleSheet.create({
  card: { backgroundColor: 'rgba(10, 10, 10, 0.88)', borderWidth: 1, borderColor: 'rgba(255, 255, 255, 0.16)',
    borderRadius: 22 },
  main: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, paddingLeft: 18 },
  copy: { flex: 1, gap: 6 },
  name: { fontFamily: font.semi, fontSize: 16, color: color.ink },
  body: { fontFamily: font.regular, fontSize: 13, lineHeight: 18, color: color.muted },
  price: { fontFamily: font.semi, fontSize: 15, color: color.ink },
  meta: { fontFamily: font.regular, fontSize: 12, color: color.secondary },
  imageWrap: { width: 100, height: 100, borderRadius: 50, overflow: 'hidden', alignItems: 'center', justifyContent: 'center' },
  image: { width: 116, height: 116, flexShrink: 0 },
  stepper: { position: 'absolute', right: 10, bottom: 10, height: size, borderRadius: 12, overflow: 'hidden',
    backgroundColor: Platform.OS === 'web' ? 'rgba(24, 24, 24, 0.82)' : 'rgba(24, 24, 24, 0.95)',
    borderWidth: 1 },
  extra: { position: 'absolute', left: 0, top: 0, bottom: 0, width: wide - size, flexDirection: 'row', alignItems: 'center' },
  step: { width: 36, height: size - 2, alignItems: 'center', justifyContent: 'center' },
  count: { flex: 1, textAlign: 'center', fontFamily: font.semi, fontSize: 15, color: color.ink },
  plus: { position: 'absolute', right: 0, top: 0, width: size - 2, height: size - 2, alignItems: 'center', justifyContent: 'center' },
});
