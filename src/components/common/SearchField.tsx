import { Search } from 'lucide-react-native';
import { StyleSheet, TextInput, View } from 'react-native';
import { color, font, ui } from '@/theme';

export function SearchField({ value, onChange, placeholder = 'Search cardamom, pepper, chai…', tone = 'light', onSubmit }: {
  value: string; onChange: (text: string) => void; placeholder?: string; tone?: 'light' | 'dark'; onSubmit?: () => void;
}) {
  const dark = tone === 'dark';
  return <View style={[styles.wrap, dark && styles.wrapDark]}>
    <Search size={18} color={dark ? color.lime : color.muted} />
    <TextInput
      value={value}
      onChangeText={onChange}
      placeholder={placeholder}
      placeholderTextColor={dark ? '#9A9A90' : color.secondary}
      accessibilityLabel="Search spices"
      returnKeyType="search"
      onSubmitEditing={onSubmit}
      style={[styles.input, dark && styles.inputDark]}
    />
  </View>;
}

const styles = StyleSheet.create({
  wrap: {
    minHeight: 50, borderRadius: 16, paddingHorizontal: 14, backgroundColor: color.white,
    flexDirection: 'row', alignItems: 'center', gap: 10, borderWidth: 1, borderColor: color.line,
  },
  wrapDark: { backgroundColor: '#16170C', borderColor: 'rgba(228, 245, 66, 0.28)', borderRadius: 18 },
  input: { flex: 1, fontFamily: font.regular, fontSize: 16, color: color.ink, paddingVertical: 10 },
  inputDark: { color: '#F4F4F0' },
});
