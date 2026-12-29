import { useId } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Defs, LinearGradient, RadialGradient, Rect, Stop } from 'react-native-svg';
import { color } from '@/theme';

export function PageBackdrop() {
  const id = useId().replace(/[^a-zA-Z0-9]/g, '');
  return <View pointerEvents="none" style={StyleSheet.absoluteFill}>
    <Svg width="100%" height="100%">
      <Defs>
        <LinearGradient id={`${id}base`} x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#2F320E" />
          <Stop offset="0.4" stopColor="#26290B" />
          <Stop offset="0.8" stopColor="#0C0D03" />
          <Stop offset="1" stopColor="#000000" />
        </LinearGradient>
        <RadialGradient id={`${id}head`} cx="8%" cy="0%" r="75%">
          <Stop offset="0" stopColor="#646B1D" stopOpacity="1" />
          <Stop offset="0.5" stopColor="#3A3E11" stopOpacity="0.55" />
          <Stop offset="1" stopColor="#3A3E11" stopOpacity="0" />
        </RadialGradient>
        <RadialGradient id={`${id}glow`} cx="35%" cy="30%" r="50%">
          <Stop offset="0" stopColor={color.lime} stopOpacity="0.1" />
          <Stop offset="1" stopColor={color.lime} stopOpacity="0" />
        </RadialGradient>
        <LinearGradient id={`${id}edge`} x1="0" y1="0" x2="1" y2="0">
          <Stop offset="0" stopColor="#000" stopOpacity="0" />
          <Stop offset="0.6" stopColor="#000" stopOpacity="0" />
          <Stop offset="1" stopColor="#000" stopOpacity="0.5" />
        </LinearGradient>
      </Defs>
      <Rect width="100%" height="100%" fill={`url(#${id}base)`} />
      <Rect width="100%" height="100%" fill={`url(#${id}head)`} />
      <Rect width="100%" height="100%" fill={`url(#${id}glow)`} />
      <Rect width="100%" height="100%" fill={`url(#${id}edge)`} />
    </Svg>
  </View>;
}
