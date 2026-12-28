import { Image } from 'expo-image';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useRef, useState } from 'react';
import { Animated, Platform, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useBottomInset } from '@/hooks/useBottomInset';
import Svg, { Defs, LinearGradient, Path, Rect, Stop } from 'react-native-svg';
import { IconButton, Tap } from '@/components/common';
import { ArrowLeft } from 'lucide-react-native';
import { font } from '@/theme';

function GoogleMark() {
  return <Svg width={18} height={18} viewBox="0 0 48 48">
    <Path fill="#4285F4" d="M46 24.5c0-1.6-.1-2.7-.4-3.9H24v7.4h12.7c-.3 2.1-1.6 5.2-4.7 7.3l7.2 5.6C43.7 36.6 46 31.1 46 24.5z" />
    <Path fill="#34A853" d="M24 47c6.2 0 11.4-2 15.2-5.5l-7.2-5.6c-2 1.4-4.6 2.3-8 2.3-6.1 0-11.3-4-13.1-9.6l-7.5 5.8C7.3 41.8 15 47 24 47z" />
    <Path fill="#FBBC05" d="M10.9 28.6A13.8 13.8 0 0 1 10.2 24c0-1.6.3-3.1.7-4.6L3.4 13.6A23 23 0 0 0 1 24c0 3.7.9 7.2 2.4 10.4l7.5-5.8z" />
    <Path fill="#EA4335" d="M24 9.5c4.3 0 7.3 1.9 9 3.4l6.5-6.4C35.4 2.7 30.2.5 24 .5 15 .5 7.3 5.7 3.4 13.6l7.5 5.8C12.7 13.5 17.9 9.5 24 9.5z" />
  </Svg>;
}

function slideDistance(height: number) {
  if (Platform.OS === 'web' && typeof window !== 'undefined' && window.innerHeight > 0) return window.innerHeight;
  return height;
}

function shouldRiseOnOpen() {
  if (Platform.OS !== 'web' || typeof sessionStorage === 'undefined') return false;
  return sessionStorage.getItem('fresh-spices:login-rise') === '1';
}

export function LoginScreen() {
  const { width: windowWidth, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const bottom = useBottomInset();
  const width = Math.round(windowWidth > 0 ? windowWidth : (Platform.OS === 'web' && typeof window !== 'undefined' ? window.innerWidth : windowWidth));
  const [message, setMessage] = useState('');
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const riseOnOpen = useRef(shouldRiseOnOpen()).current;
  const rise = useRef(new Animated.Value(riseOnOpen ? slideDistance(height) : 0)).current;

  useEffect(() => () => clearTimeout(timer.current), []);

  useEffect(() => {
    if (Platform.OS !== 'web') return;
    if (!riseOnOpen) {
      rise.setValue(0);
      return;
    }
    const distance = slideDistance(height);
    const started = Date.now();
    const duration = 560;
    rise.setValue(distance);
    const slide = setInterval(() => {
      const progress = Math.min(1, (Date.now() - started) / duration);
      const eased = 1 - (1 - progress) ** 3;
      rise.setValue(distance * (1 - eased));
      if (progress >= 1) {
        clearInterval(slide);
        sessionStorage.removeItem('fresh-spices:login-rise');
      }
    }, 16);
    const failSafe = setTimeout(() => {
      rise.setValue(0);
      sessionStorage.removeItem('fresh-spices:login-rise');
    }, duration + 400);
    return () => {
      clearInterval(slide);
      clearTimeout(failSafe);
    };
  }, [rise]);

  const sampleLogin = () => {
    if (message) return;
    setMessage('Sample login only. Google sign-in is not connected yet.');
    timer.current = setTimeout(() => router.replace('/home'), 1400);
  };

  const skip = () => {
    clearTimeout(timer.current);
    router.replace('/home');
  };

  return <View style={styles.root}>
    <StatusBar style="light" />
    <Animated.View style={[styles.frame, { width, maxWidth: '100%', transform: [{ translateY: rise }] }]}>
      <Image source={require('../../public/login-chef.webp')}
        accessibilityLabel="Chef holding a bowl of spices in a warm kitchen"
        style={styles.fill} contentFit="cover" contentPosition="top"
        cachePolicy="memory-disk" priority="high" transition={0} />
      <View pointerEvents="none" style={styles.fade}>
        <Svg width="100%" height="100%">
          <Defs>
            <LinearGradient id="loginFade" x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0" stopColor="#000" stopOpacity="0.15" />
              <Stop offset="0.55" stopColor="#000" stopOpacity="0.55" />
              <Stop offset="1" stopColor="#000" stopOpacity="0.92" />
            </LinearGradient>
          </Defs>
          <Rect width="100%" height="100%" fill="url(#loginFade)" />
        </Svg>
      </View>

      <View style={[styles.top, { paddingTop: insets.top + 8 }]}>
        <IconButton icon={ArrowLeft} label="Back" onPress={() => router.canGoBack() ? router.back() : router.replace('/')} />
      </View>

      <View style={[styles.panel, { paddingBottom: Math.max(bottom, 16) + 36 }]}>
        <Text style={styles.brand}>Fresh Spices</Text>
        <Text style={styles.title}>Sign in to continue</Text>
        <Text style={styles.copy}>Use Google to open the shop. This preview uses a sample button only.</Text>
        <Tap onPress={sampleLogin} accessibilityLabel="Continue with Google" style={styles.google}>
          <GoogleMark />
          <Text style={styles.googleText}>Continue with Google</Text>
        </Tap>
        <Tap onPress={skip} accessibilityLabel="Skip" style={styles.skip}>
          <Text style={styles.skipText}>Skip</Text>
        </Tap>
        {!!message && <Text accessibilityLiveRegion="polite" style={styles.message}>{message}</Text>}
      </View>
    </Animated.View>
  </View>;
}

const styles = StyleSheet.create({
  root: { flex: 1, width: '100%', backgroundColor: '#000', alignItems: 'center', overflow: 'hidden' },
  frame: { flex: 1, width: '100%', height: '100%', backgroundColor: '#000', overflow: 'hidden' },
  fill: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0 },
  fade: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0 },
  top: { paddingHorizontal: 16 },
  panel: { marginTop: 'auto', paddingHorizontal: 24, gap: 8, width: '100%', maxWidth: 480, alignSelf: 'center' },
  brand: { fontFamily: 'Praise', fontSize: 34, lineHeight: 38, color: '#E4F542' },
  title: { fontFamily: font.bold, fontSize: 20, color: '#FFF' },
  copy: { fontFamily: font.regular, fontSize: 13, lineHeight: 18, color: '#E8E8E8', marginBottom: 4 },
  google: { minHeight: 46, borderRadius: 23, backgroundColor: '#FFF', flexDirection: 'row',
    alignItems: 'center', justifyContent: 'center', gap: 8 },
  googleText: { fontFamily: font.semi, fontSize: 15, color: '#1F1F1F' },
  skip: { minHeight: 40, alignItems: 'center', justifyContent: 'center', backgroundColor: 'transparent' },
  skipText: { fontFamily: font.medium, fontSize: 14, color: '#F4F4F4' },
  message: { fontFamily: font.medium, fontSize: 12, lineHeight: 16, color: '#E4F542', textAlign: 'center' },
});
