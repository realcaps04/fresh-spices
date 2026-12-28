import { Image } from 'expo-image';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useRef } from 'react';
import { Animated, Easing, Platform, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { useBottomInset } from '@/hooks/useBottomInset';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import { Tap } from '@/components/common';
import { font } from '@/theme';

const lime = '#E4F542';
const chefPhoto = require('../../public/welcome-chef.webp');
const cascadePhoto = require('../../public/welcome-cascade.webp');
const slideMs = 4200;
const moveMs = 800;

function GetStarted({ compact, onPress }: { compact: boolean; onPress: () => void }) {
  const spin = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const loop = Animated.loop(Animated.timing(spin, {
      toValue: 1,
      duration: 7000,
      easing: Easing.linear,
      useNativeDriver: Platform.OS !== 'web',
      isInteraction: false,
    }));
    loop.start();
    return () => loop.stop();
  }, [spin]);

  const rotate = spin.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] });

  return <View style={styles.ctaWrap}>
    <Animated.View pointerEvents="none" style={[styles.ctaSpin, { transform: [{ rotate }] }]}>
      <View style={styles.ctaGlow} />
    </Animated.View>
    <Tap onPress={onPress} accessibilityLabel="Get Started" style={[styles.cta, compact && styles.ctaCompact]}>
      <Text style={[styles.ctaText, compact && styles.ctaTextCompact]}>Get Started</Text>
    </Tap>
  </View>;
}

function WelcomePhotos({ width }: { width: number }) {
  const slide = useRef(new Animated.Value(0)).current;
  const index = useRef(0);

  useEffect(() => {
    slide.setValue(0);
    index.current = 0;
    const timer = setInterval(() => {
      index.current = index.current === 0 ? 1 : 0;
      Animated.timing(slide, {
        toValue: -index.current * width,
        duration: moveMs,
        easing: Easing.inOut(Easing.cubic),
        useNativeDriver: Platform.OS !== 'web',
        isInteraction: false,
      }).start();
    }, slideMs);
    return () => clearInterval(timer);
  }, [slide, width]);

  return <View style={styles.photo}>
    <Animated.View style={[styles.track, { width: width * 2, transform: [{ translateX: slide }] }]}>
      <Image source={cascadePhoto}
        accessibilityLabel="Chef sprinkling spices over a dish"
        style={{ width, height: '100%' }} contentFit="cover" contentPosition="top"
        cachePolicy="memory-disk" priority="high" transition={0} />
      <Image source={chefPhoto}
        accessibilityLabel="Chef preparing a dish in a warm kitchen"
        style={{ width, height: '100%' }} contentFit="cover" contentPosition="top"
        cachePolicy="memory-disk" priority="high" transition={0} />
    </Animated.View>
    <Image source={require('../../public/login-spices.webp')}
      accessibilityElementsHidden importantForAccessibility="no-hide-descendants"
      style={styles.preload} cachePolicy="memory-disk" priority="low" transition={0} />
  </View>;
}

function WelcomeFade() {
  if (Platform.OS === 'web') {
    return <div
      aria-hidden
      style={{
        position: 'absolute',
        left: 0,
        right: 0,
        top: '32%',
        bottom: 0,
        zIndex: 1,
        pointerEvents: 'none',
        backgroundImage: 'linear-gradient(to bottom, rgba(0,0,0,0) 0%, rgba(0,0,0,0.18) 20%, rgba(0,0,0,0.5) 40%, rgba(0,0,0,0.84) 56%, #000 70%, #000 100%)',
      }}
    />;
  }

  return <View pointerEvents="none" style={styles.fade}>
    <Svg width="100%" height="100%">
      <Defs>
        <LinearGradient id="welcomeFade" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#000" stopOpacity="0" />
          <Stop offset="0.28" stopColor="#000" stopOpacity="0.18" />
          <Stop offset="0.48" stopColor="#000" stopOpacity="0.55" />
          <Stop offset="0.68" stopColor="#000" stopOpacity="0.88" />
          <Stop offset="0.82" stopColor="#000" stopOpacity="1" />
          <Stop offset="1" stopColor="#000" stopOpacity="1" />
        </LinearGradient>
      </Defs>
      <Rect width="100%" height="100%" fill="url(#welcomeFade)" />
    </Svg>
  </View>;
}

export function WelcomeScreen() {
  const { width: windowWidth, height } = useWindowDimensions();
  const bottom = useBottomInset();
  const width = windowWidth;
  const contentWidth = Math.min(windowWidth, 480);
  const compact = height < 700;
  const lift = Math.round(Math.min(116, Math.max(56, height * 0.11)));

  return <View style={styles.root}>
    <StatusBar style="light" />
    <View style={[styles.frame, { width }]}>
      <WelcomePhotos width={width} />
      <WelcomeFade />

      <View style={[styles.content, { width: contentWidth, left: (width - contentWidth) / 2, bottom: lift, paddingBottom: Math.max(bottom, 16) + 8 }]}>
        <View accessible accessibilityRole="header" accessibilityLabel="Fresh Spices" style={styles.title}>
          <Text style={[styles.script, compact && styles.scriptSmall, styles.fresh]}>Fresh</Text>
          <Text style={[styles.script, compact && styles.scriptSmall, styles.spices]}>Spices</Text>
        </View>
        <Text style={styles.body}>
          Discover real fresh spices delivered straight to your door from our own idukki plantations
        </Text>
        <GetStarted compact={compact} onPress={() => router.push('/login')} />
        <View style={styles.initiative}>
          <Tap accessibilityLabel="An initiative from the farmers of Idukki" style={styles.bang}>
            <Text style={styles.bangText}>!</Text>
          </Tap>
          <Text style={styles.initiativeText}>An initiative from the farmers of Idukki</Text>
        </View>
      </View>
    </View>
  </View>;
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#000', alignItems: 'center' },
  frame: { flex: 1, backgroundColor: '#000', overflow: 'hidden' },
  photo: { position: 'absolute', top: 0, left: 0, right: 0, height: '78%', overflow: 'hidden' },
  track: { flexDirection: 'row', height: '100%' },
  preload: { position: 'absolute', width: 1, height: 1, opacity: 0 },
  fade: { position: 'absolute', left: 0, right: 0, top: '32%', bottom: 0, zIndex: 1 },
  content: { position: 'absolute', left: 0, right: 0, paddingHorizontal: 28, alignItems: 'center', zIndex: 2 },
  title: { alignItems: 'center' },
  script: { fontFamily: 'Praise', fontSize: 80, lineHeight: 86, color: lime, paddingHorizontal: 8 },
  scriptSmall: { fontSize: 62, lineHeight: 68 },
  fresh: { marginRight: 72 },
  spices: { marginLeft: 72, marginTop: -26 },
  body: { fontFamily: font.regular, fontSize: 14, lineHeight: 19, color: lime, textAlign: 'center', marginTop: 10, marginBottom: 22 },
  ctaWrap: { alignSelf: 'center', width: 228, borderRadius: 24, padding: 2, overflow: 'hidden', backgroundColor: '#2C2C26' },
  ctaSpin: { ...StyleSheet.absoluteFill, alignItems: 'center', justifyContent: 'center' },
  ctaGlow: { width: '140%', height: 8, backgroundColor: lime },
  cta: { minHeight: 48, borderRadius: 22, backgroundColor: '#1C1917', alignItems: 'center', justifyContent: 'center' },
  ctaCompact: { minHeight: 46 },
  ctaText: { fontFamily: font.semi, fontSize: 16, letterSpacing: 0.3, color: '#FFF' },
  ctaTextCompact: { fontSize: 15 },
  initiative: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, marginTop: 14, paddingHorizontal: 4 },
  bang: { width: 14, height: 14, borderRadius: 7, borderWidth: 1, borderColor: lime, alignItems: 'center', justifyContent: 'center' },
  bangText: { fontFamily: font.bold, fontSize: 9, lineHeight: 11, color: lime },
  initiativeText: { flexShrink: 1, fontFamily: font.regular, fontSize: 12, lineHeight: 16, color: lime, textAlign: 'center' },
});
