import { Search } from 'lucide-react-native';
import { StyleSheet, TextInput, View } from 'react-native';
import { color, font, ui } from '@/theme';

export function SearchField({ value, onChange, placeholder = 'Search cardamom, pepper, chai…' }: {
  value: string; onChange: (text: string) => void; placeholder?: string;
}) {
  return <View style={styles.wrap}>
    <Search size={18} color={color.muted} />
    <TextInput
      value={value}
      onChangeText={onChange}
      placeholder={placeholder}
      placeholderTextColor={color.secondary}
      accessibilityLabel="Search spices"
      returnKeyType="search"
      style={styles.input}
    />
  </View>;
}

const styles = StyleSheet.create({
  wrap: {
    minHeight: 50, borderRadius: 16, paddingHorizontal: 14, backgroundColor: color.white,
    flexDirection: 'row', alignItems: 'center', gap: 10, borderWidth: 1, borderColor: color.line,
  },
  input: { flex: 1, fontFamily: font.regular, fontSize: 16, color: color.ink, paddingVertical: 10 },
});
