import { router } from 'expo-router';
import { MapPin, ShieldCheck, Sparkles, Truck } from 'lucide-react-native';
import { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SearchField } from '@/components/common/SearchField';
import { Button, Screen, Section, Tap } from '@/components/common';
import { SpiceLoader } from '@/components/common/SpiceLoader';
import { SpiceImage } from '@/components/products/SpiceImage';
import { ProductGrid } from '@/components/products/ProductGrid';
import { brand } from '@/constants/brand';
import { StorageNotice, useCatalogGate } from '@/hooks/useCatalogGate';
import { useShop } from '@/store/shop';
import { color, font, ui } from '@/theme';

const reasons = [
  { icon: MapPin, title: 'From Idukki', body: 'Spices associated with Kerala’s highland growing region.' },
  { icon: Sparkles, title: 'Whole and ground', body: 'Pods, peppercorns, bark, roots and kitchen powders.' },
  { icon: ShieldCheck, title: 'Clear product notes', body: 'Origin, pack size and price sit on every card.' },
  { icon: Truck, title: 'Simple ordering', body: 'Choose a weight, add to cart, then review checkout.' },
];

export function HomeScreen() {
  const gate = useCatalogGate();
  const catalog = useShop(s => s.catalog);
  const [query, setQuery] = useState('');
  const hour = new Date().getHours();
  const hello = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';

  if (gate === 'loading') return <SpiceLoader />;
  if (gate) return <Screen title={brand.name}>{gate}</Screen>;

  const byIds = (ids: string[]) => catalog.products.filter(p => ids.includes(p.id));
  const bestsellers = catalog.collections.find(c => c.name === 'Best sellers');
  const arrivals = catalog.collections.find(c => c.name === 'Fresh arrivals');

  return <Screen>
    <View style={ui.group}>
      <Text style={ui.overline}>IDUKKI, KERALA</Text>
      <Text style={ui.title}>{hello}</Text>
      <Text style={ui.body}>{brand.tagline}</Text>
    </View>
    <SearchField value={query} onChange={setQuery} />
    {query.trim() ? <Button label={`See results for “${query.trim()}”`}
      onPress={() => router.push({ pathname: '/shop', params: { q: query.trim() } })} /> : null}

    <View style={styles.hero}>
      <SpiceImage source={require('../../../assets/hero.webp')} style={styles.heroImage} label="Idukki spices" />
      <View style={styles.heroCopy}>
        <Text style={styles.heroKicker}>FROM THE HIGHLANDS</Text>
        <Text style={styles.heroTitle}>Cardamom, pepper and the kitchen spices of Idukki.</Text>
        <Button label="Shop the collection" onPress={() => router.push('/shop')} />
      </View>
    </View>

    <Section title="Shop by spice" onPress={() => router.push('/categories')} />
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.cats}>
      {catalog.categories.map(category => {
        const photo = catalog.products.find(p => p.category === category)?.images[0];
        return <Tap key={category} onPress={() => router.push({ pathname: '/shop', params: { category } })} style={styles.cat}>
          {photo && <SpiceImage source={photo} style={styles.catImage} label={category} />}
          <Text style={styles.catLabel}>{category}</Text>
        </Tap>;
      })}
    </ScrollView>

    <Section title="Best sellers" onPress={() => router.push('/shop')} />
    <ProductGrid products={byIds(bestsellers?.ids ?? [])} />

    <Section title="Featured collections" />
    {catalog.collections.slice(2).map(collection =>
      <Tap key={collection.name} onPress={() => router.push({ pathname: '/shop', params: { collection: collection.name } })} style={ui.panel}>
        <Text style={ui.label}>{collection.name}</Text>
        <Text style={ui.small}>{collection.ids.length} sample products for everyday cooking and chai.</Text>
      </Tap>)}

    <Section title="Fresh arrivals" onPress={() => router.push('/shop')} />
    <ProductGrid products={byIds(arrivals?.ids ?? [])} />

    <Section title="Why Idukki spices" />
    {reasons.map(item =>
      <View key={item.title} style={[ui.panel, ui.row]}>
        <item.icon size={22} color={color.green} />
        <View style={ui.fill}>
          <Text style={ui.label}>{item.title}</Text>
          <Text style={ui.small}>{item.body}</Text>
        </View>
      </View>)}

    <View style={[ui.panel, { backgroundColor: color.green }]}>
      <Text style={[ui.overline, { color: color.gold }]}>TRUST AND QUALITY</Text>
      <Text style={[ui.heading, ui.white]}>A calm shop for a serious kitchen.</Text>
      <Text style={[ui.body, { color: '#E8EEE4' }]}>
        Every listing shows origin, pack size and availability. Food licence details appear only when they are on file. This preview uses sample catalog data.
      </Text>
    </View>
    <StorageNotice />
  </Screen>;
}

const styles = StyleSheet.create({
  hero: { borderRadius: 22, overflow: 'hidden', backgroundColor: color.green, minHeight: 280 },
  heroImage: { ...StyleSheet.absoluteFill },
  heroCopy: { width: '62%', padding: 18, gap: 12, minHeight: 280, justifyContent: 'flex-end' },
  heroKicker: { fontFamily: font.bold, fontSize: 11, letterSpacing: 1.4, color: color.gold },
  heroTitle: { fontFamily: font.bold, fontSize: 22, lineHeight: 28, color: color.white, letterSpacing: -0.5 },
  cats: { gap: 10, paddingRight: 8 },
  cat: { width: 92, gap: 6 },
  catImage: { width: 92, height: 92, borderRadius: 18, backgroundColor: '#000000' },
  catLabel: { fontFamily: font.medium, fontSize: 12, color: color.ink, textAlign: 'center' },
});
