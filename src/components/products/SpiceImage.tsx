import { Image, type ImageContentFit, type ImageSource } from 'expo-image';
import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Platform, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { YellowSpice } from '@/components/common/SpiceLoader';

export function SpiceImage({ source, style, contentFit = 'cover', label }: {
  source: ImageSource | number;
  style?: StyleProp<ViewStyle>;
  contentFit?: ImageContentFit;
  label?: string;
}) {
  const [ready, setReady] = useState(false);
  const pulse = useRef(new Animated.Value(0.62)).current;
  const reveal = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (ready) return;
    const loop = Animated.loop(Animated.sequence([
      Animated.timing(pulse, {
        toValue: 1,
        duration: 780,
        easing: Easing.inOut(Easing.sin),
        useNativeDriver: Platform.OS !== 'web',
        isInteraction: false,
      }),
      Animated.timing(pulse, {
        toValue: 0.62,
        duration: 780,
        easing: Easing.inOut(Easing.sin),
        useNativeDriver: Platform.OS !== 'web',
        isInteraction: false,
      }),
    ]));
    loop.start();
    return () => loop.stop();
  }, [pulse, ready]);

  useEffect(() => {
    if (!ready) return;
    Animated.timing(reveal, {
      toValue: 1,
      duration: 360,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: Platform.OS !== 'web',
      isInteraction: false,
    }).start();
  }, [ready, reveal]);

  const imageSource = typeof source === 'number' ? source : source;

  return <View style={[styles.frame, style]}>
    {!ready && typeof source === 'number' && <Animated.View style={[StyleSheet.absoluteFill, { opacity: pulse }]}>
      <YellowSpice source={source} label={label} />
    </Animated.View>}
    <Animated.View style={[StyleSheet.absoluteFill, { opacity: reveal }]}>
      <Image source={imageSource} style={StyleSheet.absoluteFill} contentFit={contentFit}
        accessibilityLabel={label} onLoad={() => setReady(true)} transition={0} />
    </Animated.View>
  </View>;
}

const styles = StyleSheet.create({
  frame: { overflow: 'hidden', backgroundColor: '#000000' },
});
