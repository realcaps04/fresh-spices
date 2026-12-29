import { StyleSheet } from 'react-native';

export const color = {
  green: '#24452F', cream: '#F5F0E6', gold: '#C58B48', white: '#FFFFFF', lime: '#E4F542',
  ink: '#292D27', secondary: '#777777', muted: '#61665D', line: '#E6E1D5',
  pale: '#E8EEE4', danger: '#9D3C28', brass: '#855421',
};
export const font = { regular: 'Inter', medium: 'InterMedium', semi: 'InterSemi', bold: 'InterBold' };
export const ui = StyleSheet.create({
  fill: { flex: 1 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  between: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  panel: { backgroundColor: color.white, borderRadius: 20, padding: 18, gap: 12 },
  group: { gap: 12 },
  title: { fontFamily: font.bold, fontSize: 26, letterSpacing: -0.9, color: color.green },
  heading: { fontFamily: font.bold, fontSize: 20, letterSpacing: -0.6, color: color.ink },
  label: { fontFamily: font.semi, fontSize: 15, letterSpacing: -0.25, color: color.ink },
  body: { fontFamily: font.regular, fontSize: 15, lineHeight: 23, color: color.muted },
  small: { fontFamily: font.medium, fontSize: 13, lineHeight: 19, color: color.muted },
  overline: { fontFamily: font.bold, fontSize: 11, letterSpacing: 1.5, color: color.brass },
  green: { color: color.green },
  white: { color: color.white },
  error: { color: color.danger },
  rule: { height: 1, backgroundColor: color.line },
  field: {
    minHeight: 50, borderRadius: 14, paddingHorizontal: 14, fontFamily: font.regular,
    fontSize: 16, color: color.ink, borderWidth: 1, borderColor: color.line, backgroundColor: color.white,
  },
});
