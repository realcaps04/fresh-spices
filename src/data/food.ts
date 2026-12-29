export type FoodSpecial = {
  id: string;
  name: string;
  image: number;
  spices: string[];
  credit: { author: string; licence: string; source: string };
};

export const foodSpecials: FoodSpecial[] = [
  { id: 'biriyani', name: 'Biriyani', image: require('../../assets/food/biriyani.webp'),
    spices: ['cardamom', 'cloves', 'cinnamon', 'mace', 'pepper'],
    credit: { author: 'Mahi Tatavarty', licence: 'CC BY-SA 4.0',
      source: 'https://commons.wikimedia.org/wiki/File:%22Hyderabadi_Dum_Biryani%22.jpg' } },
  { id: 'mandhi', name: 'Mandhi', image: require('../../assets/food/mandhi.webp'),
    spices: ['cardamom', 'cloves', 'cinnamon', 'turmeric', 'pepper'],
    credit: { author: 'Bharath Sai teja', licence: 'CC BY-SA 4.0',
      source: 'https://commons.wikimedia.org/wiki/File:Chicken_mandhi.jpg' } },
  { id: 'ghee-rice', name: 'Ghee Rice', image: require('../../assets/food/ghee.webp'),
    spices: ['cardamom', 'cloves', 'cinnamon', 'bold'],
    credit: { author: 'Ayshamarjana', licence: 'CC BY-SA 4.0',
      source: 'https://commons.wikimedia.org/wiki/File:Ghee_Rice_and_Beef_Kondattam.jpg' } },
  { id: 'butter-chicken', name: 'Butter Chicken', image: require('../../assets/food/butter.webp'),
    spices: ['cardamom', 'cinnamon', 'mace', 'nutmeg', 'ginger'],
    credit: { author: 'Yuvraj Singh 97', licence: 'CC BY-SA 4.0',
      source: 'https://commons.wikimedia.org/wiki/File:Butter_Chicken_%26_Butter_Naan_-_Home_-_Chandigarh_-_India_-_0006.jpg' } },
  { id: 'chicken-65', name: 'Chicken 65', image: require('../../assets/food/chicken65.webp'),
    spices: ['pepper', 'cracked', 'turmeric', 'ginger'],
    credit: { author: 'Charles Haynes', licence: 'CC BY-SA 2.0',
      source: 'https://commons.wikimedia.org/wiki/File:Chicken_65.jpg' } },
];
