import { Search } from 'lucide-react-native';
import { StyleSheet, TextInput, View } from 'react-native';
import { color, font } from '@/theme';

export function SearchField({ value, onChange, placeholder = 'Search cardamom, pepper, chai…', onSubmit }: {
  value: string; onChange: (text: string) => void; placeholder?: string; onSubmit?: () => void;
}) {
  return <View style={styles.wrap}>
    <Search size={18} color={color.lime} />
    <TextInput
      value={value}
      onChangeText={onChange}
      placeholder={placeholder}
      placeholderTextColor={color.secondary}
      accessibilityLabel="Search spices"
      returnKeyType="search"
      onSubmitEditing={onSubmit}
      style={styles.input}
    />
  </View>;
}

const styles = StyleSheet.create({
  wrap: {
    minHeight: 50, borderRadius: 18, paddingHorizontal: 14, backgroundColor: '#171717',
    flexDirection: 'row', alignItems: 'center', gap: 10, borderWidth: 1, borderColor: 'rgba(255, 255, 255, 0.16)',
  },
  input: { flex: 1, fontFamily: font.regular, fontSize: 16, color: color.ink, paddingVertical: 10,
    borderWidth: 0, outlineWidth: 0 },
});
