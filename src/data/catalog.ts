import type { Catalog, Product } from '@/types/catalog';

// Sample retail prices in whole INR. Each pack is priced independently.
function spice(
  id: string, name: string, category: string, description: string,
  prices: [number, number, number, number], images: Product['images'], available = true,
): Product {
  const [small, medium, large, kilo] = prices;
  return {
    id, name, category, description, images, available,
    origin: 'Idukki, Kerala, India',
    packs: [
      { grams: 100, price: small }, { grams: 250, price: medium },
      { grams: 500, price: large }, { grams: 1000, price: kilo },
    ],
  };
}

const products = [
  spice('cardamom', 'Green Cardamom', 'Cardamom',
    'Whole green pods with a sweet, floral aroma. Lightly crush the pods just before steeping them in chai or simmering them in payasam.',
    [349, 849, 1650, 3200],
    [require('../../assets/products/cardamom.webp'), require('../../assets/products/cardamom-detail.webp')]),
  spice('pepper', 'Black Pepper', 'Black Pepper',
    'Whole peppercorns with a warming bite and woody notes. Grind over eggs, rasam or a Kerala-style pepper roast just before serving.',
    [129, 299, 575, 1100],
    [require('../../assets/products/pepper.webp'), require('../../assets/products/pepper-detail.webp')]),
  spice('cloves', 'Whole Cloves', 'Cloves',
    'Dried flower buds with a deep, sweet heat. Bloom one or two in ghee with your other whole spices before adding rice.',
    [169, 405, 790, 1540],
    [require('../../assets/products/cloves.webp'), require('../../assets/products/cloves-detail.webp')]),
  spice('cinnamon', 'Cinnamon Sticks', 'Cinnamon',
    'Rolled bark with a warming sweetness. Break off a small piece for stews, biryani, spiced tea or poached fruit.',
    [149, 355, 690, 1320],
    [require('../../assets/products/cinnamon.webp'), require('../../assets/products/cinnamon-detail.webp')]),
  spice('nutmeg', 'Whole Nutmeg', 'Nutmeg',
    'Aromatic whole kernels for grating. A pinch brings a nutty warmth to milk puddings, cakes and savoury sauces.',
    [139, 330, 640, 1240],
    [require('../../assets/products/nutmeg.webp'), require('../../assets/products/nutmeg-detail.webp')]),
  spice('mace', 'Mace Blades', 'Mace',
    'The delicate, lacy outer covering of the nutmeg seed. Gently toast a small blade and grind into a fragrant masala.',
    [425, 1020, 1990, 3900],
    [require('../../assets/products/mace.webp'), require('../../assets/products/mace-detail.webp')]),
  spice('white', 'White Pepper', 'White Pepper',
    'Pale peppercorns with an earthy heat. Grind into a coconut stew or creamy soup for a peppery finish.',
    [179, 430, 835, 1610],
    [require('../../assets/products/white.webp'), require('../../assets/products/white-detail.webp')], false),
  spice('turmeric', 'Turmeric Powder', 'Turmeric',
    'Ground turmeric with an earthy flavour and a vivid gold colour. Stir into dal, vegetable curries or marinades.',
    [79, 185, 350, 675],
    [require('../../assets/products/turmeric.webp'), require('../../assets/products/turmeric-detail.webp')]),
  spice('ginger', 'Dry Ginger', 'Dry Ginger',
    'Dried ginger pieces with a lingering warmth. Crush for chukku kaapi or grind in small batches for baking.',
    [99, 235, 455, 890],
    [require('../../assets/products/ginger.webp'), require('../../assets/products/ginger-detail.webp')]),
  spice('collection', 'Chai Spice Collection', 'Spice Collections',
    'A mix of whole cardamom, cloves, cinnamon and star anise. Crush a small spoonful and simmer with tea leaves and milk.',
    [259, 620, 1200, 2350],
    [require('../../assets/products/collection.webp'), require('../../assets/products/collection-detail.webp')]),
  spice('cracked', 'Cracked Pepper', 'Black Pepper',
    'Coarsely broken black peppercorns for texture and warmth. Sprinkle over grilled vegetables or add to a dry rub.',
    [139, 335, 645, 1250],
    [require('../../assets/products/cracked.webp'), require('../../assets/products/cracked-detail.webp')]),
  spice('bold', 'Bold Cardamom', 'Cardamom',
    'Plump green pods for fragrant rice, sweets and tea. Open the husk and grind the seeds for a smooth dessert.',
    [399, 965, 1880, 3690],
    [require('../../assets/products/bold.webp'), require('../../assets/products/bold-detail.webp')]),
];

export const sampleCatalog: Catalog = {
  products,
  categories: [...new Set(products.map(p => p.category))],
  collections: [
    { name: 'Best sellers', ids: ['cardamom', 'pepper', 'cloves', 'cinnamon'] },
    { name: 'Fresh arrivals', ids: ['cracked', 'bold', 'ginger', 'turmeric'] },
    { name: 'Chai essentials', ids: ['collection', 'ginger', 'cardamom', 'cloves', 'cinnamon'] },
    { name: 'Biryani favourites', ids: ['mace', 'cinnamon', 'pepper', 'nutmeg', 'bold'] },
  ],
};
