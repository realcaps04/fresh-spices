import { Image } from 'expo-image';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import { Tap } from '@/components/common';
import { font } from '@/theme';

const lime = '#E4F542';

function GetStarted({ compact, onPress }: { compact: boolean; onPress: () => void }) {
  const [size, setSize] = useState({ width: 0, height: 0 });
  const [offset, setOffset] = useState(0);
  const radius = compact ? 24 : 28;
  const perimeter = size.width && size.height
    ? 2 * (size.width + size.height - 4 * radius) + 2 * Math.PI * radius
    : 0;

  useEffect(() => {
    if (!perimeter) return;
    let frame = 0;
    const started = Date.now();
    const tick = () => {
      setOffset(-((Date.now() - started) / 2200 % 1) * perimeter);
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [perimeter]);

  return <View style={styles.ctaWrap} onLayout={e => setSize(e.nativeEvent.layout)}>
    <Tap onPress={onPress} accessibilityLabel="Get Started" style={[styles.cta, compact && { minHeight: 48 }]}>
      <Text style={[styles.ctaText, compact && { fontSize: 18 }]}>Get Started</Text>
    </Tap>
    {perimeter > 0 && <View pointerEvents="none" style={styles.ctaBorder}>
      <Svg width={size.width} height={size.height}>
        <Rect x={1.5} y={1.5} width={size.width - 3} height={size.height - 3} rx={radius}
          stroke="#3A3A32" strokeWidth={2} fill="none" />
        <Rect x={1.5} y={1.5} width={size.width - 3} height={size.height - 3} rx={radius}
          stroke={lime} strokeWidth={2.5} fill="none" strokeLinecap="round"
          strokeDasharray={`${perimeter * 0.28} ${perimeter}`} strokeDashoffset={offset} />
      </Svg>
    </View>}
  </View>;
}

export function WelcomeScreen() {
  const { width: windowWidth, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const width = Math.min(windowWidth, 480);
  const compact = height < 700;

  return <View style={styles.root}>
    <StatusBar style="light" />
    <View style={[styles.frame, { width }]}>
      <View style={styles.photo}>
        <Image source={require('../../public/Focused Chef in a Warm Kitchen.png')}
          accessibilityLabel="Chef preparing a dish in a warm kitchen"
          style={styles.fill} contentFit="cover" contentPosition="top" />
        <View pointerEvents="none" style={styles.fade}>
          <Svg width="100%" height="100%">
            <Defs>
              <LinearGradient id="welcomeFade" x1="0" y1="0" x2="0" y2="1">
                <Stop offset="0" stopColor="#000" stopOpacity="0" />
                <Stop offset="0.7" stopColor="#000" stopOpacity="0.85" />
                <Stop offset="1" stopColor="#000" stopOpacity="1" />
              </LinearGradient>
            </Defs>
            <Rect width="100%" height="100%" fill="url(#welcomeFade)" />
          </Svg>
        </View>
      </View>

      <View style={[styles.content, { paddingBottom: Math.max(insets.bottom, 16) + 8 }]}>
        <View accessible accessibilityRole="header" accessibilityLabel="Fresh Spices" style={styles.title}>
          <Text style={[styles.script, compact && styles.scriptSmall, styles.fresh]}>Fresh</Text>
          <Text style={[styles.script, compact && styles.scriptSmall, styles.spices]}>Spices</Text>
        </View>
        <Text style={styles.body}>
          Discover real fresh spices delivered straight to your door from our own idukki plantations
        </Text>
        <GetStarted compact={compact} onPress={() => router.push('/login')} />
      </View>
    </View>
  </View>;
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#000', alignItems: 'center' },
  frame: { flex: 1, backgroundColor: '#000', overflow: 'hidden' },
  photo: { flex: 1, minHeight: 180 },
  fill: { width: '100%', height: '100%' },
  fade: { position: 'absolute', left: 0, right: 0, bottom: -1, height: '28%' },
  content: { paddingHorizontal: 28, marginTop: -104, alignItems: 'center' },
  title: { alignItems: 'center' },
  script: { fontFamily: 'Praise', fontSize: 64, lineHeight: 70, color: lime, paddingHorizontal: 8 },
  scriptSmall: { fontSize: 48, lineHeight: 54 },
  fresh: { marginRight: 64 },
  spices: { marginLeft: 64, marginTop: -22 },
  body: { fontFamily: font.regular, fontSize: 14, lineHeight: 19, color: lime, textAlign: 'center', marginTop: 10, marginBottom: 22 },
  ctaWrap: { alignSelf: 'stretch', marginHorizontal: 24 },
  cta: { minHeight: 56, borderRadius: 28, backgroundColor: '#1C1917', alignItems: 'center', justifyContent: 'center' },
  ctaBorder: { position: 'absolute', left: 0, top: 0 },
  ctaText: { fontFamily: font.semi, fontSize: 20, letterSpacing: 0.8, color: '#FFF' },
});
