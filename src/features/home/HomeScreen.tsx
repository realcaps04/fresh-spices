import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { MapPin, UserRound } from 'lucide-react-native';
import { useMemo, useState } from 'react';
import {
  NativeScrollEvent, NativeSyntheticEvent, ScrollView, StyleSheet, Text,
  useWindowDimensions, View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Defs, LinearGradient, RadialGradient, Rect, Stop } from 'react-native-svg';
import { SearchField } from '@/components/common/SearchField';
import { Tap } from '@/components/common';
import { SpiceLoader } from '@/components/common/SpiceLoader';
import { SpiceImage } from '@/components/products/SpiceImage';
import { brand } from '@/constants/brand';
import { useBottomBarClearance } from '@/hooks/useBottomInset';
import { StorageNotice, useCatalogGate } from '@/hooks/useCatalogGate';
import { useShop } from '@/store/shop';
import { color, font } from '@/theme';
import type { Product } from '@/types/catalog';
import { money } from '@/utils/shopping';

const promos = [
  {
    kicker: 'FROM THE HIGHLANDS',
    title: 'Cardamom, pepper and kitchen spices',
    body: 'Whole spices from Idukki, packed for everyday cooking.',
    action: 'Shop now',
    image: require('../../../assets/hero.webp'),
    href: '/shop' as const,
  },
  {
    kicker: 'CHAI ESSENTIALS',
    title: 'Cardamom, clove and cinnamon',
    body: 'A small collection for tea, sweets and slow simmering.',
    action: 'See collection',
    image: require('../../../assets/products/collection.webp'),
    collection: 'Chai essentials',
  },
  {
    kicker: 'FRESH ARRIVALS',
    title: 'New packs for the masala shelf',
    body: 'Cracked pepper, bold cardamom, ginger and turmeric.',
    action: 'Shop arrivals',
    image: require('../../../assets/products/turmeric.webp'),
    collection: 'Fresh arrivals',
  },
];

export function HomeScreen() {
  const gate = useCatalogGate();
  const catalog = useShop(s => s.catalog);
  const { width } = useWindowDimensions();
  const clearance = useBottomBarClearance();
  const insets = useSafeAreaInsets();
  const [query, setQuery] = useState('');
  const [slide, setSlide] = useState(0);
  const pageWidth = Math.max(280, Math.min(width, 480) - 40);
  const featuredWidth = Math.min(pageWidth, 320);

  const byIds = (name: string) => {
    const ids = catalog.collections.find(c => c.name === name)?.ids ?? [];
    return ids.map(id => catalog.products.find(p => p.id === id)).filter(p => p != null);
  };
  const bestsellers = useMemo(() => byIds('Best sellers'), [catalog]);
  const arrivals = useMemo(() => byIds('Fresh arrivals'), [catalog]);

  const openSearch = () => {
    const q = query.trim();
    if (q) router.push({ pathname: '/shop', params: { q } });
    else router.push('/shop');
  };

  const onPromoScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const next = Math.round(event.nativeEvent.contentOffset.x / (pageWidth + 12));
    setSlide(Math.max(0, Math.min(promos.length - 1, next)));
  };

  if (gate === 'loading') return <SpiceLoader />;
  if (gate) {
    return <View style={styles.fallback}>
      <StatusBar style="light" />
      {gate}
    </View>;
  }

  return <View style={[styles.root, { paddingLeft: insets.left, paddingRight: insets.right }]}>
    <StatusBar style="light" />
    <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}
      contentContainerStyle={[styles.content, { paddingBottom: clearance + 20 }]}>
      <Backdrop edge={insets.top + 95} />
      <View style={[styles.hero, { paddingTop: insets.top + 10 }]}>
        <View style={styles.top}>
          <View style={styles.place}>
            <Text style={styles.kicker}>FROM</Text>
            <View style={styles.placeRow}>
              <MapPin size={16} color={color.lime} />
              <Text style={styles.placeName}>Idukki, Kerala</Text>
            </View>
          </View>
          <Tap accessibilityLabel="Account" onPress={() => router.push('/account')} style={styles.account}>
            <UserRound size={20} color="#14140E" strokeWidth={2.1} />
          </Tap>
        </View>
        <SearchField tone="dark" value={query} onChange={setQuery} onSubmit={openSearch}
          placeholder="Search spices" />
        {!!query.trim() && <Tap onPress={openSearch} accessibilityLabel={`See results for ${query.trim()}`} style={styles.results}>
          <Text style={styles.resultsText}>See results for “{query.trim()}”</Text>
        </Tap>}
      </View>

      <View style={styles.sectionHead}>
        <Text style={styles.sectionTitle}>Categories</Text>
        <Tap onPress={() => router.push('/categories')} accessibilityLabel="See all categories" style={styles.seeAll}>
          <Text style={styles.seeAllText}>See all</Text>
        </Tap>
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.cats}>
        {catalog.categories.map(category => {
          const photo = catalog.products.find(p => p.category === category)?.images[0];
          return <Tap key={category} onPress={() => router.push({ pathname: '/shop', params: { category } })}
            accessibilityLabel={category} style={styles.cat}>
            <View style={styles.catTile}>
              {photo && <View style={styles.catClip}><SpiceImage source={photo} style={styles.catImage} label={category} /></View>}
            </View>
            <Text numberOfLines={1} style={styles.catLabel}>{category}</Text>
          </Tap>;
        })}
      </ScrollView>

      <ScrollView horizontal showsHorizontalScrollIndicator={false}
        decelerationRate="fast" snapToInterval={pageWidth + 12} snapToAlignment="start"
        contentContainerStyle={styles.promos} onScroll={onPromoScroll} scrollEventThrottle={16}>
        {promos.map(promo =>
          <View key={promo.title} style={[styles.promo, { width: pageWidth }]}>
            <View style={styles.promoCopy}>
              <Text style={styles.promoKicker}>{promo.kicker}</Text>
              <Text style={styles.promoTitle}>{promo.title}</Text>
              <Text style={styles.promoBody}>{promo.body}</Text>
              <Tap onPress={() => promo.collection
                ? router.push({ pathname: '/shop', params: { collection: promo.collection } })
                : router.push('/shop')}
                accessibilityLabel={promo.action} style={styles.promoBtn}>
                <Text style={styles.promoBtnText}>{promo.action}</Text>
              </Tap>
            </View>
            <SpiceImage source={promo.image} style={styles.promoImage} label={promo.title} />
          </View>)}
      </ScrollView>
      <View style={styles.dots}>
        {promos.map((promo, index) =>
          <View key={promo.title} style={[styles.dot, index === slide && styles.dotOn]} />)}
      </View>

      <FeaturedRow title="Best sellers" products={bestsellers} width={featuredWidth}
        onSeeAll={() => router.push('/shop')} />
      <FeaturedRow title="Fresh arrivals" products={arrivals} width={featuredWidth}
        onSeeAll={() => router.push({ pathname: '/shop', params: { collection: 'Fresh arrivals' } })} />

      <Text style={styles.note}>{brand.tagline} This preview uses sample catalog data.</Text>
      <StorageNotice />
    </ScrollView>
  </View>;
}

function Backdrop({ edge }: { edge: number }) {
  return <View pointerEvents="none" style={styles.backdrop}>
    <View style={{ height: edge, overflow: 'hidden' }}>
      <Svg width="100%" height="100%">
        <Defs>
          <LinearGradient id="homeHeader" x1="0" y1="0" x2="1" y2="0">
            <Stop offset="0" stopColor="#6E6616" />
            <Stop offset="0.45" stopColor="#3F3C0E" />
            <Stop offset="0.85" stopColor="#0E0D04" />
            <Stop offset="1" stopColor="#0B0A03" />
          </LinearGradient>
          <LinearGradient id="homeHeaderDepth" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor="#000" stopOpacity="0.35" />
            <Stop offset="1" stopColor="#000" stopOpacity="0" />
          </LinearGradient>
        </Defs>
        <Rect width="100%" height="100%" fill="url(#homeHeader)" />
        <Rect width="100%" height="100%" fill="url(#homeHeaderDepth)" />
      </Svg>
    </View>
    <View style={styles.bodyShade}>
      <Svg width="100%" height="100%">
        <Defs>
          <LinearGradient id="homeBody" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor="#35300D" />
            <Stop offset="0.4" stopColor="#2E2A0C" />
            <Stop offset="0.75" stopColor="#0E0C04" />
            <Stop offset="1" stopColor="#000000" />
          </LinearGradient>
          <RadialGradient id="homeGlow" cx="35%" cy="25%" r="55%">
            <Stop offset="0" stopColor="#E0CC3A" stopOpacity="0.18" />
            <Stop offset="1" stopColor="#E0CC3A" stopOpacity="0" />
          </RadialGradient>
          <LinearGradient id="homeEdge" x1="0" y1="0" x2="1" y2="0">
            <Stop offset="0" stopColor="#000" stopOpacity="0" />
            <Stop offset="0.65" stopColor="#000" stopOpacity="0" />
            <Stop offset="1" stopColor="#000" stopOpacity="0.45" />
          </LinearGradient>
        </Defs>
        <Rect width="100%" height="100%" fill="url(#homeBody)" />
        <Rect width="100%" height="100%" fill="url(#homeGlow)" />
        <Rect width="100%" height="100%" fill="url(#homeEdge)" />
      </Svg>
    </View>
  </View>;
}

function FeaturedRow({ title, products, width, onSeeAll }: {
  title: string;
  products: Product[];
  width: number;
  onSeeAll: () => void;
}) {
  return <View style={styles.featuredBlock}>
    <View style={styles.sectionHead}>
      <Text style={styles.sectionTitle}>{title}</Text>
      <Tap onPress={onSeeAll} accessibilityLabel={`See all ${title}`} style={styles.seeAll}>
        <Text style={styles.seeAllText}>See all</Text>
      </Tap>
    </View>
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.featuredRow}>
      {products.map(product =>
        <Tap key={product.id} onPress={() => router.push(`/product/${product.id}`)}
          accessibilityLabel={`Open ${product.name}`} style={[styles.featured, { width }]}>
          <SpiceImage source={product.images[0]} style={styles.featuredImage} label={product.name} />
          <View style={styles.featuredFade}>
            <Svg width="100%" height="100%">
              <Defs>
                <LinearGradient id={`fade-${product.id}`} x1="0" y1="0" x2="0" y2="1">
                  <Stop offset="0" stopColor="#000" stopOpacity="0" />
                  <Stop offset="1" stopColor="#000" stopOpacity="0.82" />
                </LinearGradient>
              </Defs>
              <Rect width="100%" height="100%" fill={`url(#fade-${product.id})`} />
            </Svg>
          </View>
          <View style={styles.featuredCopy}>
            <Text style={styles.featuredName}>{product.name}</Text>
            <Text style={styles.featuredMeta}>{product.origin} · {money(product.packs[0].price)}</Text>
          </View>
        </Tap>)}
    </ScrollView>
  </View>;
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#000000' },
  fallback: { flex: 1, backgroundColor: '#000000', padding: 20, justifyContent: 'center' },
  content: { gap: 18 },
  backdrop: { position: 'absolute', top: 0, left: 0, right: 0 },
  bodyShade: { height: 640 },
  hero: { paddingHorizontal: 20, paddingBottom: 8, gap: 16 },
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  place: { gap: 4, flex: 1 },
  kicker: { fontFamily: font.medium, fontSize: 12, letterSpacing: 1.2, color: '#C8C8BE' },
  placeRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  placeName: { fontFamily: font.bold, fontSize: 20, letterSpacing: -0.4, color: '#F7F7F2' },
  account: { width: 44, height: 44, borderRadius: 14, backgroundColor: color.lime,
    alignItems: 'center', justifyContent: 'center' },
  results: { minHeight: 44, borderRadius: 16, backgroundColor: color.lime, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 14 },
  resultsText: { fontFamily: font.semi, fontSize: 14, color: '#14140E' },
  sectionHead: { paddingHorizontal: 20, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  sectionTitle: { fontFamily: font.bold, fontSize: 20, letterSpacing: -0.4, color: '#F7F7F2' },
  seeAll: { minHeight: 36, justifyContent: 'center', paddingHorizontal: 4 },
  seeAllText: { fontFamily: font.medium, fontSize: 13, color: color.lime },
  cats: { paddingHorizontal: 20, gap: 14 },
  cat: { width: 78, alignItems: 'center', gap: 8 },
  catTile: { width: 78, height: 78, borderRadius: 39, overflow: 'hidden', padding: 2, alignItems: 'center', justifyContent: 'center',
    backgroundColor: '#1A1B0A', borderWidth: 1, borderColor: 'rgba(228, 245, 66, 0.45)' },
  catClip: { width: 72, height: 72, borderRadius: 36, overflow: 'hidden', alignItems: 'center', justifyContent: 'center' },
  catImage: { width: 84, height: 84, flexShrink: 0 },
  catLabel: { fontFamily: font.medium, fontSize: 12, color: '#F4F4F0', textAlign: 'center', width: 78 },
  promos: { paddingHorizontal: 20, gap: 12 },
  promo: { minHeight: 204, borderRadius: 24, backgroundColor: '#13140A', overflow: 'hidden',
    flexDirection: 'row', borderWidth: 1, borderColor: 'rgba(228, 245, 66, 0.22)' },
  promoCopy: { flex: 1, paddingVertical: 18, paddingLeft: 18, paddingRight: 8, gap: 8, justifyContent: 'center' },
  promoKicker: { fontFamily: font.bold, fontSize: 11, letterSpacing: 1.2, color: color.lime },
  promoTitle: { fontFamily: font.bold, fontSize: 22, lineHeight: 26, letterSpacing: -0.5, color: '#FFFFFF' },
  promoBody: { fontFamily: font.regular, fontSize: 13, lineHeight: 18, color: '#C8C8BE' },
  promoBtn: { alignSelf: 'flex-start', minHeight: 40, borderRadius: 14, backgroundColor: color.lime,
    paddingHorizontal: 16, justifyContent: 'center', marginTop: 4 },
  promoBtnText: { fontFamily: font.semi, fontSize: 14, color: '#14140E' },
  promoImage: { width: 156, height: '100%', minHeight: 204 },
  dots: { flexDirection: 'row', justifyContent: 'center', gap: 6, marginTop: -6 },
  dot: { width: 7, height: 7, borderRadius: 4, backgroundColor: '#3A3A32' },
  dotOn: { width: 16, backgroundColor: color.lime },
  featuredBlock: { gap: 12 },
  featuredRow: { paddingHorizontal: 20, gap: 12 },
  featured: { height: 188, borderRadius: 22, overflow: 'hidden', backgroundColor: '#121210' },
  featuredImage: { ...StyleSheet.absoluteFill },
  featuredFade: { position: 'absolute', left: 0, right: 0, bottom: 0, height: 92 },
  featuredCopy: { position: 'absolute', left: 16, right: 16, bottom: 14, gap: 4 },
  featuredName: { fontFamily: font.bold, fontSize: 18, color: '#FFFFFF' },
  featuredMeta: { fontFamily: font.medium, fontSize: 12, color: '#E4F542' },
  note: { paddingHorizontal: 20, fontFamily: font.regular, fontSize: 12, lineHeight: 18, color: '#8E8E84' },
});
