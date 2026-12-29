import { router } from 'expo-router';
import { Plus } from 'lucide-react-native';
import { Platform, StyleSheet, Text, View, type ViewStyle } from 'react-native';
import { Tap } from '@/components/common';
import { SpiceImage } from '@/components/products/SpiceImage';
import { useShop } from '@/store/shop';
import { color, font } from '@/theme';
import type { Product } from '@/types/catalog';
import { money, weight } from '@/utils/shopping';

const glass = (Platform.OS === 'web'
  ? { backdropFilter: 'blur(10px)', WebkitBackdropFilter: 'blur(10px)' }
  : {}) as ViewStyle;

export function ProductCard({ product, width }: { product: Product; width?: number }) {
  const add = useShop(s => s.add);
  const pack = product.packs[0];

  return <View style={[styles.card, width != null && { width }]}>
    <Tap onPress={() => router.push(`/product/${product.id}`)} accessibilityLabel={`Open ${product.name}`}
      style={styles.main}>
      <View style={styles.copy}>
        <Text numberOfLines={1} style={styles.name}>{product.name}</Text>
        <Text numberOfLines={2} style={styles.body}>{product.description}</Text>
        <Text style={styles.price}>{money(pack.price)}
          <Text style={styles.meta}>  ·  {product.available ? weight(pack.grams) : 'Unavailable'}</Text>
        </Text>
      </View>
      <View style={styles.imageWrap}>
        <SpiceImage source={product.images[0]} style={styles.image} label={product.name} />
      </View>
    </Tap>
    {product.available && <Tap accessibilityLabel={`Add ${product.name} to cart`}
      onPress={() => add(product, pack.grams, 1)} style={[styles.plus, glass]}>
      <Plus size={20} color={color.ink} strokeWidth={2} />
    </Tap>}
  </View>;
}

const styles = StyleSheet.create({
  card: { backgroundColor: 'rgba(10, 10, 10, 0.88)', borderWidth: 1, borderColor: 'rgba(255, 255, 255, 0.16)',
    borderRadius: 22 },
  main: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, paddingLeft: 18 },
  copy: { flex: 1, gap: 6 },
  name: { fontFamily: font.semi, fontSize: 16, color: color.ink },
  body: { fontFamily: font.regular, fontSize: 13, lineHeight: 18, color: color.muted },
  price: { fontFamily: font.semi, fontSize: 15, color: color.ink },
  meta: { fontFamily: font.regular, fontSize: 12, color: color.secondary },
  imageWrap: { width: 100, height: 100, borderRadius: 50, overflow: 'hidden', alignItems: 'center', justifyContent: 'center' },
  image: { width: 116, height: 116, flexShrink: 0 },
  plus: { position: 'absolute', right: 10, bottom: 10, width: 40, height: 40, borderRadius: 12,
    alignItems: 'center', justifyContent: 'center',
    backgroundColor: Platform.OS === 'web' ? 'rgba(30, 30, 30, 0.7)' : 'rgba(30, 30, 30, 0.92)',
    borderWidth: 1, borderColor: 'rgba(255, 255, 255, 0.24)' },
});
