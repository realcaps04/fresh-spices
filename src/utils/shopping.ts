import type { CartItem, Line, Product } from '@/types/catalog';

export const money = (price: number) => `₹${price.toLocaleString('en-IN')}`;
export const weight = (grams: number) => grams === 1000 ? '1 kg' : `${grams} g`;
export const sorts = ['Recommended', 'Price: low to high', 'Price: high to low', 'Name: A–Z'] as const;
export type Sort = (typeof sorts)[number];
export const limit = 99;
export const keyOf = ({ id, grams }: Pick<Line, 'id' | 'grams'>) => `${id}:${grams}`;

const aliases: Record<string, string> = {
  Cardamom: 'elaichi elakkaya elam',
  'Black Pepper': 'kali mirch kurumulaku',
  'White Pepper': 'mirch',
  Cloves: 'laung grambu',
  Cinnamon: 'dalchini karuvapatta',
  Nutmeg: 'jaiphal jathikka',
  Mace: 'javitri jathipathri',
  Turmeric: 'haldi manjal',
  'Dry Ginger': 'saunth chukku',
  'Spice Collections': 'tea masala',
};

const tokens = (text: string) => text.toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);

function distance(a: string, b: string) {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array<number>(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + cost);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
      }
    }
  }
  return d[a.length][b.length];
}

function wordScore(word: string, target: string) {
  if (target === word) return 0;
  if (target.startsWith(word)) return 0.2;
  if (target.includes(word)) return 0.5;
  if (word.length < 3) return Infinity;
  const allowed = word.length <= 4 ? 1 : word.length <= 7 ? 2 : 3;
  const whole = distance(word, target);
  const prefix = target.length > word.length ? distance(word, target.slice(0, word.length)) + 0.5 : Infinity;
  const best = Math.min(whole, prefix);
  return best <= allowed ? 1 + best : Infinity;
}

export function searchScore(product: Product, query: string) {
  const words = tokens(query);
  if (!words.length) return 0;
  const names = tokens(`${product.name} ${product.category}`);
  const extra = tokens(aliases[product.category] ?? '');
  const origin = tokens(product.origin);
  let total = 0;
  for (const word of words) {
    const score = Math.min(
      ...names.map(t => wordScore(word, t)),
      ...extra.map(t => wordScore(word, t) + 0.3),
      origin.some(t => t.startsWith(word)) ? 0.6 : Infinity,
    );
    if (score === Infinity) return Infinity;
    total += score;
  }
  return total;
}

export function searchProducts(products: Product[], query: string) {
  const scored = products
    .map(product => ({ product, score: searchScore(product, query) }))
    .filter(item => item.score !== Infinity)
    .sort((a, b) => a.score - b.score);
  if (!scored.length) return [];
  const best = scored[0].score;
  return scored.filter(item => item.score <= best + 1).map(item => item.product);
}

export function browse(products: Product[], query: string, category: string, sort: Sort, stockOnly: boolean) {
  const matches = searchProducts(products.filter(p =>
    (!category || category === p.category) && (!stockOnly || p.available)), query);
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
