import assert from 'node:assert/strict';
import test from 'node:test';
import type { Product } from '../src/types/catalog';
import { addPack, browse, resolveCart, setQuantity, subtotal } from '../src/utils/shopping';

const cardamom: Product = {
  id: 'cardamom', name: 'Green Cardamom', category: 'Cardamom', origin: 'Idukki, Kerala, India',
  description: 'Sample', available: true, images: [1, 2],
  packs: [{ grams: 100, price: 349 }, { grams: 250, price: 849 }, { grams: 500, price: 1650 }, { grams: 1000, price: 3200 }],
};
const white: Product = { ...cardamom, id: 'white', name: 'White Pepper', category: 'White Pepper', available: false,
  packs: [{ grams: 100, price: 179 }, { grams: 250, price: 430 }, { grams: 500, price: 835 }, { grams: 1000, price: 1610 }] };

test('search, category and stock filters work together', () => {
  const results = browse([cardamom, white], 'pepper', 'White Pepper', 'Name: A–Z', false);
  assert.equal(results.length, 1);
  assert.equal(browse([cardamom, white], '', '', 'Recommended', true).length, 1);
});

test('search tolerates misspellings', () => {
  const all = [cardamom, white];
  assert.equal(browse(all, 'cardamon', '', 'Recommended', false)[0]?.id, 'cardamom');
  assert.equal(browse(all, 'peper', '', 'Recommended', false)[0]?.id, 'white');
  assert.equal(browse(all, 'elaichi', '', 'Recommended', false)[0]?.id, 'cardamom');
  assert.equal(browse(all, 'zzzzzz', '', 'Recommended', false).length, 0);
});

test('cart quantity, pack identity and unavailable products', () => {
  let lines = addPack([], cardamom, 100, 1);
  lines = addPack(lines, cardamom, 100, 2);
  lines = addPack(lines, cardamom, 250, 1);
  lines = addPack(lines, white, 100, 1);
  assert.equal(lines.find(line => line.grams === 100)?.quantity, 3);
  lines = setQuantity(lines, { id: 'cardamom', grams: 100, quantity: 0 });
  const items = resolveCart(lines, [cardamom, white]);
  assert.equal(items.length, 1);
  assert.equal(subtotal(items), 849);
});
