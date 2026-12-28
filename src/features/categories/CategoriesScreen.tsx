import { router } from 'expo-router';
import { Text, View } from 'react-native';
import { Screen, Tap } from '@/components/common';
import { SpiceLoader } from '@/components/common/SpiceLoader';
import { SpiceImage } from '@/components/products/SpiceImage';
import { useCatalogGate } from '@/hooks/useCatalogGate';
import { useShop } from '@/store/shop';
import { ui } from '@/theme';

export function CategoriesScreen() {
  const gate = useCatalogGate();
  const catalog = useShop(s => s.catalog);
  if (gate === 'loading') return <SpiceLoader />;
  if (gate) return <Screen title="Categories">{gate}</Screen>;

  return <Screen title="Categories">
    <Text style={ui.body}>Browse Idukki spices by type. Sample catalog data is used in this preview.</Text>
    {catalog.categories.map(category => {
      const items = catalog.products.filter(p => p.category === category);
      return <Tap key={category} onPress={() => router.push({ pathname: '/shop', params: { category } })}
        style={[ui.panel, { flexDirection: 'row', alignItems: 'center' }]}>
        {items[0] && <SpiceImage source={items[0].images[0]} label={category}
          style={{ width: 72, height: 72, borderRadius: 16 }} />}
        <View style={ui.fill}>
          <Text style={ui.label}>{category}</Text>
          <Text style={ui.small}>{items.length} product{items.length === 1 ? '' : 's'}</Text>
        </View>
      </Tap>;
    })}
  </Screen>;
}
