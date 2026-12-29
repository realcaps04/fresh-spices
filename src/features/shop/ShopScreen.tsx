import { useLocalSearchParams } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { SearchField } from '@/components/common/SearchField';
import { Choice, Empty, Screen } from '@/components/common';
import { ProductGrid } from '@/components/products/ProductGrid';
import { SpiceLoader } from '@/components/common/SpiceLoader';
import { foodSpecials } from '@/data/food';
import { useCatalogGate } from '@/hooks/useCatalogGate';
import { useShop } from '@/store/shop';
import { ui } from '@/theme';
import { browse, sorts, type Sort } from '@/utils/shopping';

export function ShopScreen() {
  const gate = useCatalogGate();
  const catalog = useShop(s => s.catalog);
  const params = useLocalSearchParams<{ q?: string; category?: string; collection?: string; food?: string }>();
  const [query, setQuery] = useState(params.q ?? '');
  const [category, setCategory] = useState(params.category ?? '');
  const [sort, setSort] = useState<Sort>('Recommended');
  const [stockOnly, setStockOnly] = useState(false);

  useEffect(() => { setQuery(params.q ?? ''); }, [params.q]);
  useEffect(() => { setCategory(params.category ?? ''); }, [params.category]);

  const food = foodSpecials.find(f => f.id === params.food);
  const collectionIds = food?.spices ?? catalog.collections.find(c => c.name === params.collection)?.ids;
  const filterName = food ? `Spices for ${food.name}` : params.collection;
  const source = collectionIds
    ? catalog.products.filter(p => collectionIds.includes(p.id))
    : catalog.products;
  const results = useMemo(() => browse(source, query, category, sort, stockOnly),
    [source, query, category, sort, stockOnly]);

  if (gate === 'loading') return <SpiceLoader />;
  if (gate) return <Screen title="Shop">{gate}</Screen>;

  return <Screen title="Shop">
    <SearchField value={query} onChange={setQuery} suggest />
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
      <Choice label="All spices" selected={!category} onPress={() => setCategory('')} />
      {catalog.categories.map(item =>
        <Choice key={item} label={item} selected={category === item} onPress={() => setCategory(item)} />)}
    </ScrollView>
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
      {sorts.map(item => <Choice key={item} label={item} selected={sort === item} onPress={() => setSort(item)} />)}
      <Choice label="In stock only" selected={stockOnly} onPress={() => setStockOnly(v => !v)} />
    </ScrollView>
    <Text style={ui.small}>{results.length} sample products{filterName ? ` · ${filterName}` : ''}</Text>
    {results.length
      ? <ProductGrid products={results} />
      : <Empty title="No matching spices" body="Try another spice name or clear the filters."
          action={{ label: 'Clear filters', onPress: () => { setQuery(''); setCategory(''); setStockOnly(false); } }} />}
  </Screen>;
}
