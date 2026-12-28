import { Image } from 'expo-image';
import { router } from 'expo-router';
import { Heart } from 'lucide-react-native';
import { StyleSheet, Text, View } from 'react-native';
import { Tap } from '@/components/common';
import { useShop } from '@/store/shop';
import { color, font, ui } from '@/theme';
import type { Product } from '@/types/catalog';
import { money, weight } from '@/utils/shopping';

export function ProductCard({ product, width }: { product: Product; width: number }) {
  const saved = useShop(s => s.saved.includes(product.id));
  const toggle = useShop(s => s.toggleSaved);
  const add = useShop(s => s.add);
  const pack = product.packs[0];

  return <View style={[styles.card, { width }]}>
    <Tap onPress={() => router.push(`/product/${product.id}`)} accessibilityLabel={`Open ${product.name}`}>
      <Image source={product.images[0]} style={styles.image} contentFit="cover" accessibilityLabel={product.name} />
    </Tap>
    <View style={styles.body}>
      <View style={ui.between}>
        <Text numberOfLines={2} style={styles.name}>{product.name}</Text>
        <Tap accessibilityLabel={saved ? `Remove saved ${product.name}` : `Save ${product.name}`}
          accessibilityState={{ selected: saved }} onPress={() => toggle(product.id)} style={styles.heart}>
          <Heart size={20} color={color.green} fill={saved ? color.green : 'transparent'} />
        </Tap>
      </View>
      <Text style={ui.small}>{weight(pack.grams)} · {product.available ? 'In stock' : 'Unavailable'}</Text>
      <View style={ui.between}>
        <Text style={styles.price}>{money(pack.price)}</Text>
        <Tap disabled={!product.available} onPress={() => add(product, pack.grams, 1)}
          accessibilityState={{ disabled: !product.available }} style={styles.add}>
          <Text style={styles.addText}>{product.available ? 'Add' : 'Soon'}</Text>
        </Tap>
      </View>
    </View>
  </View>;
}

const styles = StyleSheet.create({
  card: { backgroundColor: color.white, borderRadius: 18, overflow: 'hidden' },
  image: { width: '100%', height: 148, backgroundColor: color.pale },
  body: { padding: 12, gap: 8 },
  heart: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
  name: { fontFamily: font.semi, fontSize: 15, color: color.ink, flex: 1 },
  price: { fontFamily: font.bold, fontSize: 16, color: color.green },
  add: { backgroundColor: color.green, borderRadius: 12, minHeight: 36, paddingHorizontal: 14, justifyContent: 'center' },
  addText: { fontFamily: font.semi, color: color.white, fontSize: 13 },
});
