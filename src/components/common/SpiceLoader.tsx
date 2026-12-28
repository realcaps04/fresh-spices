import { Image } from 'expo-image';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useRef } from 'react';
import { Animated, Easing, Platform, StyleSheet, Text, View } from 'react-native';
import { font } from '@/theme';

const lime = '#E4F542';
const spices = [
  { source: require('../../../assets/products/cardamom.webp'), label: 'Cardamom' },
  { source: require('../../../assets/products/turmeric.webp'), label: 'Turmeric' },
  { source: require('../../../assets/products/pepper.webp'), label: 'Black pepper' },
  { source: require('../../../assets/products/cinnamon.webp'), label: 'Cinnamon' },
  { source: require('../../../assets/products/cloves.webp'), label: 'Cloves' },
];

export function YellowSpice({ source, label }: { source: number; label?: string }) {
  const shade = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (Platform.OS !== 'web') return;
    const image = shade.current?.querySelector('img');
    if (!image) return;
    image.style.filter = 'grayscale(1) sepia(1) saturate(5) hue-rotate(6deg) brightness(1.08)';
  }, [source]);

  return <View ref={node => { shade.current = node as unknown as HTMLElement | null; }} style={styles.shade}>
    <Image source={source} style={styles.photo} contentFit="cover"
      tintColor={Platform.OS === 'web' ? undefined : lime} accessibilityLabel={label}
      onLoad={() => {
        if (Platform.OS !== 'web') return;
        const image = shade.current?.querySelector('img');
        if (image) image.style.filter = 'grayscale(1) sepia(1) saturate(5) hue-rotate(6deg) brightness(1.08)';
      }} />
    <View pointerEvents="none" style={styles.wash} />
    <View pointerEvents="none" style={styles.glow} />
  </View>;
}

function SpiceTile({ source, label, index }: { source: number; label: string; index: number }) {
  const drift = useRef(new Animated.Value(0)).current;
  const appear = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const native = Platform.OS !== 'web';
    Animated.timing(appear, {
      toValue: 1,
      duration: 520,
      delay: index * 90,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: native,
      isInteraction: false,
    }).start();

    const loop = Animated.loop(Animated.sequence([
      Animated.timing(drift, {
        toValue: 1,
        duration: 1400 + index * 120,
        easing: Easing.inOut(Easing.sin),
        useNativeDriver: native,
        isInteraction: false,
      }),
      Animated.timing(drift, {
        toValue: 0,
        duration: 1400 + index * 120,
        easing: Easing.inOut(Easing.sin),
        useNativeDriver: native,
        isInteraction: false,
      }),
    ]));
    loop.start();
    return () => loop.stop();
  }, [appear, drift, index]);

  const translateY = drift.interpolate({ inputRange: [0, 1], outputRange: [6, -8] });
  const scale = drift.interpolate({ inputRange: [0, 1], outputRange: [0.96, 1.04] });

  return <Animated.View style={[styles.tile, {
    opacity: appear,
    transform: [{ translateY }, { scale }],
  }]}>
    <YellowSpice source={source} label={label} />
  </Animated.View>;
}

export function SpiceLoader() {
  return <View style={styles.root} accessibilityRole="progressbar" accessibilityLabel="Loading spices">
    <StatusBar style="light" />
    <View style={styles.row}>
      {spices.map((spice, index) =>
        <SpiceTile key={spice.label} source={spice.source} label={spice.label} index={index} />)}
    </View>
    <Text style={styles.caption}>Loading spices</Text>
  </View>;
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#000000', alignItems: 'center', justifyContent: 'center', gap: 22, paddingHorizontal: 18 },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, flexWrap: 'wrap' },
  tile: { width: 62, height: 62, borderRadius: 18, overflow: 'hidden', backgroundColor: '#000000' },
  shade: { flex: 1, backgroundColor: '#000000' },
  photo: { ...StyleSheet.absoluteFill },
  wash: { ...StyleSheet.absoluteFill, backgroundColor: lime, opacity: 0.38, mixBlendMode: 'multiply' },
  glow: { ...StyleSheet.absoluteFill, backgroundColor: 'rgba(228, 245, 66, 0.22)' },
  caption: { fontFamily: font.medium, fontSize: 13, letterSpacing: 1.2, color: lime },
});
