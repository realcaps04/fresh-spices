import { create } from 'zustand';
import { bagRepository, catalogRepository } from '@/services/repository';
import type { Catalog, Line, Product } from '@/types/catalog';
import { addPack, setQuantity, resolveCart } from '@/utils/shopping';

type Shop = {
  catalog: Catalog;
  status: 'loading' | 'ready' | 'error';
  storageIssue: boolean;
  lines: Line[];
  saved: string[];
  load: () => Promise<void>;
  toggleSaved: (id: string) => void;
  add: (product: Product, grams: number, count: number) => void;
  change: (line: Line, quantity: number) => void;
  clear: () => void;
};

export const useShop = create<Shop>((set) => ({
  catalog: { products: [], categories: [], collections: [] },
  status: 'loading',
  storageIssue: false,
  lines: [],
  saved: [],
  async load() {
    set({ status: 'loading' });
    try {
      const catalog = await catalogRepository.list();
      const bag = await bagRepository.read().catch(() => null);
      const lines = resolveCart(bag?.lines ?? [], catalog.products)
        .map(({ id, grams, quantity }) => ({ id, grams, quantity }));
      const saved = bag?.saved.filter(id => catalog.products.some(p => p.id === id)) ?? [];
      set({ status: 'ready', catalog, lines, saved, storageIssue: !bag });
    } catch {
      set({ status: 'error' });
    }
  },
  toggleSaved: id => set(({ saved }) => ({
    saved: saved.includes(id) ? saved.filter(item => item !== id) : [...saved, id],
  })),
  add: (product, grams, count) => set(({ lines }) => ({ lines: addPack(lines, product, grams, count) })),
  change: (item, quantity) => set(({ lines }) => ({ lines: setQuantity(lines, { ...item, quantity }) })),
  clear: () => set({ saved: [], lines: [] }),
}));

useShop.subscribe((state, previous) => {
  if (previous.status !== 'ready' || (state.lines === previous.lines && state.saved === previous.saved)) return;
  bagRepository.write(state.lines, state.saved)
    .then(() => useShop.setState({ storageIssue: false }))
    .catch(() => useShop.setState({ storageIssue: true }));
});

export function useCart() {
  const products = useShop(s => s.catalog.products);
  const lines = useShop(s => s.lines);
  return resolveCart(lines, products);
}
