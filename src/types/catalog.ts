export type Pack = { grams: number; price: number };
export type Product = {
  id: string;
  name: string;
  category: string;
  origin: string;
  description: string;
  packs: [Pack, ...Pack[]];
  images: [number, number];
  available: boolean;
  foodLicence?: string;
};

export type Collection = { name: string; ids: string[] };
export type Catalog = {
  products: Product[];
  categories: string[];
  collections: Collection[];
};
export type Line = { id: string; grams: number; quantity: number };
export type CartItem = Line & { product: Product; price: number };
