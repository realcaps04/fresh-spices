import { StyleSheet } from 'react-native';

export const color = {
  lime: '#E4F542', onLime: '#14140E', background: '#000000', surface: 'rgba(20, 20, 20, 0.85)',
  solid: '#161616', ink: '#F7F7F2', secondary: '#9A9A9A', muted: '#C8C8C8',
  line: 'rgba(255, 255, 255, 0.12)', danger: '#FF8A75',
};
export const font = { regular: 'Inter', medium: 'InterMedium', semi: 'InterSemi', bold: 'InterBold' };
export const ui = StyleSheet.create({
  fill: { flex: 1 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  between: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  panel: { backgroundColor: color.surface, borderRadius: 20, padding: 18, gap: 12, borderWidth: 1, borderColor: color.line },
  group: { gap: 12 },
  title: { fontFamily: font.bold, fontSize: 26, letterSpacing: -0.9, color: color.ink },
  heading: { fontFamily: font.bold, fontSize: 20, letterSpacing: -0.6, color: color.ink },
  label: { fontFamily: font.semi, fontSize: 15, letterSpacing: -0.25, color: color.ink },
  body: { fontFamily: font.regular, fontSize: 15, lineHeight: 23, color: color.muted },
  small: { fontFamily: font.medium, fontSize: 13, lineHeight: 19, color: color.muted },
  overline: { fontFamily: font.bold, fontSize: 11, letterSpacing: 1.5, color: color.lime },
  accent: { color: color.lime },
  onLime: { color: color.onLime },
  error: { color: color.danger },
  rule: { height: 1, backgroundColor: color.line },
  field: {
    minHeight: 50, borderRadius: 14, paddingHorizontal: 14, fontFamily: font.regular,
    fontSize: 16, color: color.ink, borderWidth: 1, borderColor: color.line, backgroundColor: color.solid,
    outlineWidth: 0,
  },
});
