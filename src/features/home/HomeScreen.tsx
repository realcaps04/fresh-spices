import { router, useIsFocused } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { MapPin } from 'lucide-react-native';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  NativeScrollEvent, NativeSyntheticEvent, Platform, ScrollView, StyleSheet, Text,
  useWindowDimensions, View, type ScrollViewInstance,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Defs, LinearGradient, RadialGradient, Rect, Stop } from 'react-native-svg';
import { SearchField } from '@/components/common/SearchField';
import { Tap } from '@/components/common';
import { SpiceLoader } from '@/components/common/SpiceLoader';
import { SpiceImage } from '@/components/products/SpiceImage';
import { brand } from '@/constants/brand';
import { foodSpecials } from '@/data/food';
import { useBottomBarClearance } from '@/hooks/useBottomInset';
import { StorageNotice, useCatalogGate } from '@/hooks/useCatalogGate';
import { useDeliveryAddress } from '@/hooks/useDeliveryAddress';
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
  const delivery = useDeliveryAddress();
  const [query, setQuery] = useState('');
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
          <Tap style={styles.place}
            accessibilityLabel={`Delivery address: ${delivery.label}${delivery.pincode ? `, ${delivery.pincode}` : ''}`}
            onPress={() => void delivery.locate()}>
            {!!delivery.pincode && <Text style={styles.kicker}>{delivery.pincode}</Text>}
            <View style={styles.placeRow}>
              <MapPin size={14} color={color.lime} />
              <Text numberOfLines={1} style={styles.placeName}>{delivery.label}</Text>
            </View>
          </Tap>
        </View>
        <SearchField value={query} onChange={setQuery} onSubmit={openSearch}
          placeholder="Search spices" />
        {!!query.trim() && <Tap onPress={openSearch} accessibilityLabel={`See results for ${query.trim()}`} style={styles.results}>
          <Text style={styles.resultsText}>See results for “{query.trim()}”</Text>
        </Tap>}
      </View>

      <PromoCarousel width={pageWidth} />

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
              {photo && <SpiceImage source={photo} style={styles.catImage} label={category} />}
            </View>
            <Text numberOfLines={1} style={styles.catLabel}>{category}</Text>
          </Tap>;
        })}
      </ScrollView>

      <FeaturedRow title="Best sellers" products={bestsellers} width={featuredWidth}
        onSeeAll={() => router.push('/shop')} />
      <FeaturedRow title="Fresh arrivals" products={arrivals} width={featuredWidth}
        onSeeAll={() => router.push({ pathname: '/shop', params: { collection: 'Fresh arrivals' } })} />

      <View style={styles.featuredBlock}>
        <View style={styles.sectionHead}>
          <Text style={styles.sectionTitle}>Food specials</Text>
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.featuredRow}>
          {foodSpecials.map(food => {
            const spices = food.spices
              .map(id => catalog.products.find(p => p.id === id)?.category)
              .filter((name, index, all) => name && all.indexOf(name) === index);
            return <Tap key={food.id} accessibilityLabel={`Shop spices for ${food.name}`}
              onPress={() => router.push({ pathname: '/shop', params: { food: food.id } })} style={styles.food}>
              <SpiceImage source={food.image} style={styles.foodImage} label={food.name} />
              <View style={styles.foodCopy}>
                <Text numberOfLines={1} style={styles.foodName}>{food.name}</Text>
                <Text numberOfLines={2} style={styles.foodSpices}>{spices.join(', ')}</Text>
                <Text style={styles.foodAction}>Shop spices</Text>
              </View>
            </Tap>;
          })}
        </ScrollView>
      </View>

      <Text style={styles.note}>{brand.tagline} This preview uses sample catalog data.</Text>
      <StorageNotice />
    </ScrollView>
  </View>;
}

const promoGap = 12;
const promoHold = 3200;
const promoGlide = 900;

function PromoCarousel({ width }: { width: number }) {
  const focused = useIsFocused();
  const scroller = useRef<ScrollViewInstance>(null);
  const offset = useRef(0);
  const frame = useRef<number | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const holding = useRef(false);
  const dragging = useRef(false);
  const [slide, setSlide] = useState(0);
  const step = width + promoGap;
  const loop = step * promos.length;

  const moveTo = useCallback((x: number) => {
    offset.current = x;
    scroller.current?.scrollTo({ x, y: 0, animated: false });
  }, []);

  const stop = useCallback(() => {
    if (timer.current) clearTimeout(timer.current);
    if (frame.current != null) cancelAnimationFrame(frame.current);
    timer.current = null;
    frame.current = null;
  }, []);

  const active = useRef(false);
  const schedule = useCallback(function schedule(delay = promoHold) {
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
    if (!active.current) return;
    timer.current = setTimeout(() => {
      timer.current = null;
      if (holding.current) return schedule();
      if (offset.current >= loop - 1) moveTo(offset.current - loop);
      const from = offset.current;
      const to = (Math.floor((from + 2) / step) + 1) * step;
      const start = Date.now();
      const tick = () => {
        const t = Math.min(1, (Date.now() - start) / promoGlide);
        const eased = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
        moveTo(from + (to - from) * eased);
        if (t < 1) {
          frame.current = requestAnimationFrame(tick);
          return;
        }
        frame.current = null;
        if (to >= loop) moveTo(to - loop);
        schedule();
      };
      frame.current = requestAnimationFrame(tick);
    }, delay);
  }, [loop, moveTo, step]);

  useEffect(() => {
    moveTo(0);
    setSlide(0);
  }, [moveTo, step]);

  useEffect(() => {
    if (!focused) return;
    active.current = true;
    holding.current = false;
    dragging.current = false;
    schedule();
    return () => {
      active.current = false;
      stop();
    };
  }, [focused, schedule, stop]);

  const hold = useCallback(() => {
    holding.current = true;
    stop();
  }, [stop]);
  const release = useCallback(() => {
    if (!holding.current) return;
    holding.current = false;
    schedule(promoHold + 800);
  }, [schedule]);

  useEffect(() => {
    if (Platform.OS !== 'web' || !focused) return;
    const node = scroller.current as unknown as HTMLElement | null;
    if (!node?.addEventListener) return;
    const wheel = () => { stop(); schedule(promoHold + 800); };
    node.addEventListener('pointerdown', hold);
    window.addEventListener('pointerup', release);
    window.addEventListener('pointercancel', release);
    node.addEventListener('wheel', wheel, { passive: true });
    return () => {
      node.removeEventListener('pointerdown', hold);
      window.removeEventListener('pointerup', release);
      window.removeEventListener('pointercancel', release);
      node.removeEventListener('wheel', wheel);
    };
  }, [focused, hold, release, schedule, stop]);

  const onScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const x = event.nativeEvent.contentOffset.x;
    if (frame.current == null) offset.current = x;
    const next = Math.max(0, Math.round(x / step)) % promos.length;
    setSlide(current => current === next ? current : next);
  };

  const settle = () => {
    if (frame.current == null && offset.current >= loop) moveTo(offset.current - loop);
  };

  return <>
    <ScrollView ref={scroller} horizontal showsHorizontalScrollIndicator={false}
      decelerationRate="fast" snapToInterval={step} snapToAlignment="start"
      contentContainerStyle={styles.promos} onScroll={onScroll} scrollEventThrottle={16}
      onTouchStart={Platform.OS === 'web' ? undefined : hold}
      onTouchEnd={Platform.OS === 'web' ? undefined : release}
      onTouchCancel={Platform.OS === 'web' ? undefined : () => { if (!dragging.current) release(); }}
      onScrollBeginDrag={() => { dragging.current = true; hold(); }}
      onScrollEndDrag={() => { dragging.current = false; release(); }}
      onMomentumScrollEnd={settle}>
      {[...promos, ...promos].map((promo, index) => {
        const copy = index >= promos.length;
        return <View key={`${promo.title}-${index}`} style={[styles.promo, { width }]}
          aria-hidden={copy} importantForAccessibility={copy ? 'no-hide-descendants' : 'auto'}>
          <SpiceImage source={promo.image} style={styles.promoImage} label={promo.title} />
          <View pointerEvents="none" style={StyleSheet.absoluteFill}>
            <Svg width="100%" height="100%">
              <Defs>
                <LinearGradient id={`promo-${index}`} x1="0" y1="0" x2="1" y2="0">
                  <Stop offset="0" stopColor="#000" stopOpacity="0.88" />
                  <Stop offset="0.6" stopColor="#000" stopOpacity="0.68" />
                  <Stop offset="1" stopColor="#000" stopOpacity="0.1" />
                </LinearGradient>
                <LinearGradient id={`promo-v-${index}`} x1="0" y1="0" x2="0" y2="1">
                  <Stop offset="0" stopColor="#000" stopOpacity="0" />
                  <Stop offset="1" stopColor="#000" stopOpacity="0.3" />
                </LinearGradient>
              </Defs>
              <Rect width="100%" height="100%" fill={`url(#promo-${index})`} />
              <Rect width="100%" height="100%" fill={`url(#promo-v-${index})`} />
            </Svg>
          </View>
          <View style={styles.promoCopy}>
            <Text style={styles.promoKicker}>{promo.kicker}</Text>
            <Text style={styles.promoTitle}>{promo.title}</Text>
            <Text style={styles.promoBody}>{promo.body}</Text>
            <Tap onPress={() => promo.collection
              ? router.push({ pathname: '/shop', params: { collection: promo.collection } })
              : router.push('/shop')}
              focusable={!copy} accessibilityLabel={promo.action} style={styles.promoBtn}>
              <Text style={styles.promoBtnText}>{promo.action}</Text>
            </Tap>
          </View>
        </View>;
      })}
    </ScrollView>
    <View style={styles.dots}>
      {promos.map((promo, index) =>
        <View key={promo.title} style={[styles.dot, index === slide && styles.dotOn]} />)}
    </View>
  </>;
}

function Backdrop({ edge }: { edge: number }) {
  return <View pointerEvents="none" style={styles.backdrop}>
    <View style={{ height: edge, overflow: 'hidden' }}>
      <Svg width="100%" height="100%">
        <Defs>
          <LinearGradient id="homeHeader" x1="0" y1="0" x2="1" y2="0">
            <Stop offset="0" stopColor="#646B1D" />
            <Stop offset="0.45" stopColor="#3A3E11" />
            <Stop offset="0.85" stopColor="#0E0F04" />
            <Stop offset="1" stopColor="#0A0B03" />
          </LinearGradient>
          <LinearGradient id="homeHeaderDepth" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor="#000" stopOpacity="0.25" />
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
            <Stop offset="0" stopColor="#2F320E" />
            <Stop offset="0.4" stopColor="#26290B" />
            <Stop offset="0.75" stopColor="#0C0D03" />
            <Stop offset="1" stopColor="#000000" />
          </LinearGradient>
          <RadialGradient id="homeGlow" cx="35%" cy="25%" r="55%">
            <Stop offset="0" stopColor={color.lime} stopOpacity="0.12" />
            <Stop offset="1" stopColor={color.lime} stopOpacity="0" />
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
  top: { flexDirection: 'row', alignItems: 'center', minHeight: 44 },
  place: { gap: 3, flex: 1 },
  kicker: { fontFamily: font.medium, fontSize: 10, letterSpacing: 1.1, color: color.muted },
  placeRow: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  placeName: { flexShrink: 1, fontFamily: font.bold, fontSize: 16, letterSpacing: -0.3, color: '#F7F7F2' },
  results: { minHeight: 44, borderRadius: 16, backgroundColor: color.lime, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 14 },
  resultsText: { fontFamily: font.semi, fontSize: 14, color: '#14140E' },
  sectionHead: { paddingHorizontal: 20, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  sectionTitle: { fontFamily: font.bold, fontSize: 20, letterSpacing: -0.4, color: '#F7F7F2' },
  seeAll: { minHeight: 36, justifyContent: 'center', paddingHorizontal: 4 },
  seeAllText: { fontFamily: font.medium, fontSize: 13, color: color.lime },
  cats: { paddingHorizontal: 20, gap: 14 },
  cat: { width: 78, alignItems: 'center', gap: 8 },
  catTile: { width: 78, height: 78, borderRadius: 39, overflow: 'hidden', alignItems: 'center', justifyContent: 'center',
    backgroundColor: '#1A1A1A' },
  catImage: { width: 92, height: 92, flexShrink: 0 },
  catLabel: { fontFamily: font.medium, fontSize: 12, color: '#F4F4F0', textAlign: 'center', width: 78 },
  promos: { paddingHorizontal: 20, gap: 12 },
  promo: { minHeight: 220, borderRadius: 24, backgroundColor: '#141414', overflow: 'hidden', justifyContent: 'center' },
  promoCopy: { width: '78%', padding: 20, gap: 8 },
  promoKicker: { fontFamily: font.bold, fontSize: 11, letterSpacing: 1.2, color: color.lime },
  promoTitle: { fontFamily: font.bold, fontSize: 22, lineHeight: 26, letterSpacing: -0.5, color: '#FFFFFF',
    textShadowColor: 'rgba(0, 0, 0, 0.6)', textShadowOffset: { width: 0, height: 1 }, textShadowRadius: 6 },
  promoBody: { fontFamily: font.regular, fontSize: 13, lineHeight: 18, color: '#F0F0F0',
    textShadowColor: 'rgba(0, 0, 0, 0.7)', textShadowOffset: { width: 0, height: 1 }, textShadowRadius: 4 },
  promoBtn: { alignSelf: 'flex-start', minHeight: 40, borderRadius: 14, backgroundColor: color.lime,
    paddingHorizontal: 16, justifyContent: 'center', marginTop: 4 },
  promoBtnText: { fontFamily: font.semi, fontSize: 14, color: '#14140E' },
  promoImage: { ...StyleSheet.absoluteFill },
  dots: { flexDirection: 'row', justifyContent: 'center', gap: 6, marginTop: -6 },
  dot: { width: 7, height: 7, borderRadius: 4, backgroundColor: '#3A3A3A' },
  dotOn: { width: 16, backgroundColor: color.lime },
  featuredBlock: { gap: 12 },
  featuredRow: { paddingHorizontal: 20, gap: 12 },
  featured: { height: 188, borderRadius: 22, overflow: 'hidden', backgroundColor: '#121212' },
  featuredImage: { ...StyleSheet.absoluteFill },
  featuredFade: { position: 'absolute', left: 0, right: 0, bottom: 0, height: 92 },
  featuredCopy: { position: 'absolute', left: 16, right: 16, bottom: 14, gap: 4 },
  featuredName: { fontFamily: font.bold, fontSize: 18, color: '#FFFFFF' },
  featuredMeta: { fontFamily: font.medium, fontSize: 12, color: '#E4F542' },
  food: { width: 200, borderRadius: 22, overflow: 'hidden', backgroundColor: '#141414',
    borderWidth: 1, borderColor: color.line },
  foodImage: { width: '100%', height: 140 },
  foodCopy: { padding: 14, gap: 6 },
  foodName: { fontFamily: font.bold, fontSize: 16, color: color.ink },
  foodSpices: { fontFamily: font.regular, fontSize: 12, lineHeight: 17, minHeight: 34, color: color.secondary },
  foodAction: { fontFamily: font.medium, fontSize: 12, color: color.lime },
  note: { paddingHorizontal: 20, fontFamily: font.regular, fontSize: 12, lineHeight: 18, color: '#8E8E8E' },
});
