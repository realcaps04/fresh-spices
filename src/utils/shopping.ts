import type { CartItem, Line, Product } from '@/types/catalog';

export const money = (price: number) => `₹${price.toLocaleString('en-IN')}`;
export const weight = (grams: number) => grams === 1000 ? '1 kg' : `${grams} g`;
export const sorts = ['Recommended', 'Price: low to high', 'Price: high to low', 'Name: A–Z'] as const;
export type Sort = (typeof sorts)[number];
export const limit = 99;
export const keyOf = ({ id, grams }: Pick<Line, 'id' | 'grams'>) => `${id}:${grams}`;

export function browse(products: Product[], query: string, category: string, sort: Sort, stockOnly: boolean) {
  const words = query.trim().toLowerCase().split(/\s+/);
  const matches = products.filter(p => {
    const text = `${p.name} ${p.category} ${p.origin}`.toLowerCase();
    return (!category || category === p.category) && (!stockOnly || p.available)
      && words.every(word => text.includes(word));
  });
  if (sort === 'Name: A–Z') return matches.sort((a, b) => a.name.localeCompare(b.name));
  if (sort === 'Recommended') return matches;
  const direction = sort === 'Price: low to high' ? 1 : -1;
  return matches.sort((a, b) => direction * (a.packs[0].price - b.packs[0].price));
}

export function setQuantity(lines: Line[], { id, grams, quantity }: Line): Line[] {
  if (!Number.isInteger(quantity) || quantity < 0 || quantity > limit) return lines;
  const key = keyOf({ id, grams });
  if (!quantity) return lines.filter(line => keyOf(line) !== key);
  const next = { id, grams, quantity };
  return lines.some(line => keyOf(line) === key)
    ? lines.map(line => keyOf(line) === key ? next : line)
    : [...lines, next];
}

export function addPack(lines: Line[], product: Product, grams: number, count: number) {
  if (!product.available || !product.packs.some(pack => pack.grams === grams) ||
      !Number.isInteger(count) || count < 1) return lines;
  const existing = lines.find(line => line.id === product.id && line.grams === grams);
  return setQuantity(lines, { id: product.id, grams, quantity: (existing?.quantity ?? 0) + count });
}

export function resolveCart(lines: Line[], products: Product[]): CartItem[] {
  return lines.flatMap(line => {
    const product = products.find(p => p.id === line.id);
    const pack = product?.packs.find(p => p.grams === line.grams);
    return product && pack ? [{ ...line, product, price: pack.price }] : [];
  });
}

export const subtotal = (items: CartItem[]) => items.reduce((sum, i) => sum + i.price * i.quantity, 0);
