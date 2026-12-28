import { router } from 'expo-router';
import { Empty, Screen } from '@/components/common';
import { ProductGrid } from '@/components/products/ProductGrid';
import { SpiceLoader } from '@/components/common/SpiceLoader';
import { useCatalogGate } from '@/hooks/useCatalogGate';
import { useShop } from '@/store/shop';

export function SavedScreen() {
  const gate = useCatalogGate();
  const products = useShop(s => s.catalog.products);
  const saved = useShop(s => s.saved);
  if (gate === 'loading') return <SpiceLoader />;
  if (gate) return <Screen title="Saved">{gate}</Screen>;

  const items = products.filter(p => saved.includes(p.id));
  return <Screen title="Saved">
    {items.length
      ? <ProductGrid products={items} />
      : <Empty title="No saved spices yet" body="Tap the heart on any spice to keep it here."
          action={{ label: 'Browse spices', onPress: () => router.navigate('/shop') }} />}
  </Screen>;
}
