import { router } from 'expo-router';
import { ArrowUpRight, Search } from 'lucide-react-native';
import { useEffect, useMemo, useRef, useState, type ComponentRef } from 'react';
import { Keyboard, Platform, StyleSheet, Text, TextInput, View } from 'react-native';
import { Tap } from '@/components/common';
import { SpiceImage } from '@/components/products/SpiceImage';
import { useShop } from '@/store/shop';
import { color, font } from '@/theme';
import { money, searchProducts } from '@/utils/shopping';

export function SearchField({ value, onChange, placeholder = 'Search cardamom, pepper, chai…', onSubmit, suggest }: {
  value: string; onChange: (text: string) => void; placeholder?: string; onSubmit?: () => void; suggest?: boolean;
}) {
  const catalog = useShop(s => s.catalog);
  const [open, setOpen] = useState(false);
  const input = useRef<ComponentRef<typeof TextInput>>(null);
  const closing = useRef<ReturnType<typeof setTimeout> | null>(null);
  const query = value.trim();

  const cancelClose = () => {
    if (closing.current) clearTimeout(closing.current);
    closing.current = null;
  };
  useEffect(() => cancelClose, []);

  const results = useMemo(() => {
    if (!suggest) return [];
    if (query) return searchProducts(catalog.products, query).slice(0, 5);
    const popular = catalog.collections.find(c => c.name === 'Best sellers')?.ids ?? [];
    const picks = popular.map(id => catalog.products.find(p => p.id === id)).filter(p => p != null);
    return (picks.length ? picks : catalog.products).slice(0, 4);
  }, [catalog, query, suggest]);

  const show = () => {
    cancelClose();
    if (suggest) setOpen(true);
  };

  const dismiss = () => {
    cancelClose();
    setOpen(false);
    input.current?.blur();
    Keyboard.dismiss();
  };

  const submit = () => {
    dismiss();
    onSubmit?.();
  };

  const search = () => {
    if (!query) {
      input.current?.focus();
      show();
      return;
    }
    submit();
  };

  return <View style={styles.root}>
    <View style={styles.wrap}>
      <TextInput
        ref={input}
        value={value}
        onChangeText={text => { onChange(text); if (suggest) setOpen(true); }}
        placeholder={placeholder}
        placeholderTextColor={color.secondary}
        accessibilityLabel="Search spices"
        returnKeyType="search"
        autoComplete="off"
        autoCorrect={false}
        spellCheck={false}
        underlineColorAndroid="transparent"
        onFocus={show}
        {...(Platform.OS === 'web' ? { onClick: show } : { onPressIn: show })}
        onBlur={() => { cancelClose(); closing.current = setTimeout(() => setOpen(false), 200); }}
        onSubmitEditing={submit}
        style={styles.input}
      />
      <Tap accessibilityLabel="Search" onPressIn={cancelClose} onPress={search} style={styles.go}>
        <Search size={19} color={color.lime} />
      </Tap>
    </View>
    {suggest && open && <View style={styles.panel}>
      <Text style={styles.heading}>{query ? 'Suggestions' : 'Popular searches'}</Text>
      {results.map(product =>
        <Tap key={product.id} accessibilityLabel={`Suggestion ${product.name}`} style={styles.item}
          onPressIn={cancelClose}
          onPress={() => { dismiss(); router.push(`/product/${product.id}`); }}>
          <SpiceImage source={product.images[0]} style={styles.thumb} label={product.name} />
          <View style={styles.copy}>
            <Text numberOfLines={1} style={styles.name}>{product.name}</Text>
            <Text numberOfLines={1} style={styles.meta}>{product.category} · {money(product.packs[0].price)}</Text>
          </View>
          <ArrowUpRight size={16} color={color.secondary} />
        </Tap>)}
      {!!query && !results.length && <Text style={styles.empty}>No spices match “{query}”.</Text>}
      {!!query && !!results.length && onSubmit && <Tap accessibilityLabel={`See all results for ${query}`}
        onPressIn={cancelClose} onPress={submit} style={styles.all}>
        <Text style={styles.allText}>See all results</Text>
      </Tap>}
    </View>}
  </View>;
}

const styles = StyleSheet.create({
  root: { zIndex: 30 },
  wrap: {
    minHeight: 50, borderRadius: 18, paddingLeft: 16, paddingRight: 4, backgroundColor: '#171717',
    flexDirection: 'row', alignItems: 'center', gap: 6, borderWidth: 1, borderColor: 'rgba(255, 255, 255, 0.16)',
  },
  go: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  input: { flex: 1, fontFamily: font.regular, fontSize: 16, color: color.ink, paddingVertical: 10,
    borderWidth: 0, outlineWidth: 0, outlineColor: 'transparent', backgroundColor: 'transparent' },
  panel: { position: 'absolute', top: '100%', left: 0, right: 0, marginTop: 8, zIndex: 30, elevation: 16,
    borderRadius: 18, backgroundColor: '#141414', paddingVertical: 8, overflow: 'hidden',
    shadowColor: '#000', shadowOpacity: 0.5, shadowRadius: 16, shadowOffset: { width: 0, height: 8 } },
  heading: { fontFamily: font.medium, fontSize: 12, color: color.secondary, paddingHorizontal: 14, paddingVertical: 6 },
  item: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 14, paddingVertical: 8 },
  thumb: { width: 40, height: 40, borderRadius: 20 },
  copy: { flex: 1, gap: 2 },
  name: { fontFamily: font.semi, fontSize: 14, color: color.ink },
  meta: { fontFamily: font.regular, fontSize: 12, color: color.secondary },
  empty: { fontFamily: font.regular, fontSize: 13, color: color.muted, paddingHorizontal: 14, paddingVertical: 8 },
  all: { minHeight: 40, justifyContent: 'center', paddingHorizontal: 14 },
  allText: { fontFamily: font.semi, fontSize: 13, color: color.lime },
});
