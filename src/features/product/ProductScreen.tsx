import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { Button, Choice, Empty, Screen, Section, Stepper } from '@/components/common';
import { ProductGrid } from '@/components/products/ProductGrid';
import { brand } from '@/constants/brand';
import { SpiceLoader } from '@/components/common/SpiceLoader';
import { SpiceImage } from '@/components/products/SpiceImage';
import { useCatalogGate } from '@/hooks/useCatalogGate';
import { useShop } from '@/store/shop';
import { ui } from '@/theme';
import { money, weight } from '@/utils/shopping';

export function ProductScreen() {
  const gate = useCatalogGate();
  const { id } = useLocalSearchParams<{ id: string }>();
  const products = useShop(s => s.catalog.products);
  const add = useShop(s => s.add);
  const product = products.find(p => p.id === id);
  const [grams, setGrams] = useState(product?.packs[0].grams ?? 100);
  const [count, setCount] = useState(1);
  const [photo, setPhoto] = useState(0);

  if (gate === 'loading') return <SpiceLoader />;
  if (gate) return <Screen title="Product" back>{gate}</Screen>;
  if (!product) {
    return <Screen title="Product" back>
      <Empty title="Product not found" body="That sample item is not in the catalog."
        action={{ label: 'Back to shop', onPress: () => router.replace('/shop') }} />
    </Screen>;
  }

  const pack = product.packs.find(p => p.grams === grams) ?? product.packs[0];
  const related = products.filter(p => p.category === product.category && p.id !== product.id).slice(0, 4);

  return <Screen title={product.name} back footer={
    <Button label={product.available ? `Add ${weight(pack.grams)} · ${money(pack.price * count)}` : 'Currently unavailable'}
      disabled={!product.available}
      onPress={() => { add(product, pack.grams, count); router.push('/cart'); }} />
  }>
    <ScrollView horizontal pagingEnabled showsHorizontalScrollIndicator={false}
      onMomentumScrollEnd={e => setPhoto(Math.round(e.nativeEvent.contentOffset.x / e.nativeEvent.layoutMeasurement.width))}>
      {product.images.map((image, index) =>
        <SpiceImage key={index} source={image} label={product.name}
          style={{ width: 320, height: 280, borderRadius: 20 }} />)}
    </ScrollView>
    <Text style={ui.small}>Photo {photo + 1} of {product.images.length}</Text>
    <Text style={ui.title}>{product.name}</Text>
    <Text style={ui.small}>{product.origin} · {product.available ? 'In stock' : 'Unavailable'}</Text>
    <Text style={ui.heading}>{money(pack.price)}</Text>
    <Section title="Pack size" />
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
      {product.packs.map(item =>
        <Choice key={item.grams} label={`${weight(item.grams)} · ${money(item.price)}`}
          selected={item.grams === pack.grams} onPress={() => setGrams(item.grams)} />)}
    </View>
    <Section title="Quantity" />
    <Stepper count={count} onChange={setCount} name={product.name} />
    <Section title="Description" />
    <Text style={ui.body}>{product.description}</Text>
    <Section title="Product information" />
    <View style={ui.panel}>
      <Text style={ui.label}>Origin</Text>
      <Text style={ui.body}>{product.origin}</Text>
      <Text style={ui.label}>Food licence</Text>
      <Text style={ui.body}>{product.foodLicence ?? brand.licenceNote}</Text>
    </View>
    {related.length ? <>
      <Section title="Related spices" />
      <ProductGrid products={related} />
    </> : null}
  </Screen>;
}
