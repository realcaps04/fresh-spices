import { View } from 'react-native';
import { useLayout } from '@/components/common';
import { ProductCard } from '@/components/products/ProductCard';
import type { Product } from '@/types/catalog';

export function ProductGrid({ products }: { products: Product[] }) {
  const { inner } = useLayout();
  const width = inner >= 680 ? Math.floor((inner - 12) / 2) : inner;
  return <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
    {products.map(product => <ProductCard key={product.id} product={product} width={width} />)}
  </View>;
}
