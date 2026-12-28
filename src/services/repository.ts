import AsyncStorage from '@react-native-async-storage/async-storage';
import { z } from 'zod';
import { sampleCatalog } from '@/data/catalog';
import type { Catalog, Line } from '@/types/catalog';
import { limit } from '@/utils/shopping';

export interface CatalogRepository {
  list(): Promise<Catalog>;
}

export const catalogRepository: CatalogRepository = {
  async list() { return sampleCatalog; },
};

// Never persist contact data, prices or inventory alongside shopping preferences.
const storageKey = 'fresh-spices:bag:v1';
const bag = z.object({
  saved: z.array(z.string()),
  lines: z.array(z.object({
    id: z.string(), grams: z.number().int().positive(), quantity: z.number().int().min(1).max(limit),
  })),
});

export const bagRepository = {
  async read() {
    const raw = await AsyncStorage.getItem(storageKey);
    return raw ? bag.parse(JSON.parse(raw)) : { saved: [], lines: [] };
  },
  write(lines: Line[], saved: string[]) {
    return AsyncStorage.setItem(storageKey, JSON.stringify({ lines, saved }));
  },
};
