import { router, useLocalSearchParams } from 'expo-router';
import { ChevronLeft, ChevronRight, Heart, Minus, Plus, Search, ShoppingCart, X } from 'lucide-react-native';
import { useId, useMemo, useState } from 'react';
import { Platform, ScrollView, StyleSheet, Text, useWindowDimensions, View, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Defs, LinearGradient, RadialGradient, Rect, Stop } from 'react-native-svg';
import { Button, Empty, Screen, Tap } from '@/components/common';
import { SearchField } from '@/components/common/SearchField';
import { SpiceLoader } from '@/components/common/SpiceLoader';
import { SpiceImage } from '@/components/products/SpiceImage';
import { brand } from '@/constants/brand';
import { useBottomInset } from '@/hooks/useBottomInset';
import { useCatalogGate } from '@/hooks/useCatalogGate';
import { useCart, useShop } from '@/store/shop';
import { color, font, ui } from '@/theme';
import type { Catalog, Product } from '@/types/catalog';
import { browse, limit, money, weight } from '@/utils/shopping';

const glass = (Platform.OS === 'web'
  ? { backdropFilter: 'blur(16px)', WebkitBackdropFilter: 'blur(16px)' }
  : {}) as ViewStyle;
const glassFill = Platform.OS === 'web' ? 'rgba(14, 14, 14, 0.62)' : 'rgba(14, 14, 14, 0.88)';

export function ProductScreen() {
  const gate = useCatalogGate();
  const { id } = useLocalSearchParams<{ id: string }>();
  const catalog = useShop(s => s.catalog);
  const product = catalog.products.find(p => p.id === id);

  if (gate === 'loading') return <SpiceLoader />;
  if (gate) return <Screen title="Product" back>{gate}</Screen>;
  if (!product) {
    return <Screen title="Product" back>
      <Empty title="Product not found" body="That sample item is not in the catalog."
        action={{ label: 'Back to shop', onPress: () => router.replace('/shop') }} />
    </Screen>;
  }
  return <ProductDetail key={product.id} product={product} catalog={catalog} />;
}

function ProductDetail({ product, catalog }: { product: Product; catalog: Catalog }) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');
  const insets = useSafeAreaInsets();
  const bottom = useBottomInset();
  const { width } = useWindowDimensions();
  const add = useShop(s => s.add);
  const saved = useShop(s => s.saved.includes(product.id));
  const toggleSaved = useShop(s => s.toggleSaved);
  const cartCount = useCart().reduce((sum, item) => sum + item.quantity, 0);
  const [grams, setGrams] = useState(product.packs[0].grams);
  const [count, setCount] = useState(1);
  const [photo, setPhoto] = useState(0);
  const [tab, setTab] = useState(0);
  const [searching, setSearching] = useState(false);
  const [query, setQuery] = useState('');

  const pack = product.packs.find(p => p.grams === grams) ?? product.packs[0];
  const viewport = width - insets.left - insets.right;
  const pad = viewport < 370 ? 14 : 20;
  const heroHeight = Math.round(Math.min(viewport, 520) * 0.82 + insets.top);

  const others = useMemo(() => catalog.products.filter(p => p.id !== product.id), [catalog, product.id]);
  const groups = useMemo(() => {
    const members = (ids: string[]) => ids.map(i => others.find(p => p.id === i)).filter(p => p != null);
    const shared = catalog.collections.filter(c => c.ids.includes(product.id));
    const rest = catalog.collections.filter(c => !c.ids.includes(product.id));
    const related = [...new Set([
      ...others.filter(p => p.category === product.category),
      ...shared.flatMap(c => members(c.ids)),
      ...others,
    ])].slice(0, 4);
    return [
      { name: 'Related spices', items: related },
      ...[...shared, ...rest].map(c => ({ name: c.name, items: members(c.ids) })).filter(g => g.items.length),
    ];
  }, [catalog, others, product]);

  const group = groups[tab] ?? groups[0];
  const filtering = searching && !!query.trim();
  const listed = filtering ? browse(others, query, '', 'Recommended', false) : group.items;

  const stats = [
    { label: 'Price', value: money(pack.price) },
    { label: 'Pack size', value: weight(pack.grams) },
    { label: 'Stock', value: product.available ? 'In stock' : 'Unavailable' },
  ];

  return <View style={[styles.root, { paddingLeft: insets.left, paddingRight: insets.right }]}>
    <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}
      contentContainerStyle={styles.content}>
      <View pointerEvents="none" style={[styles.glow, { top: heroHeight }]}>
        <Svg width="100%" height="100%">
          <Defs>
            <RadialGradient id={`${uid}glow`} cx="100%" cy="50%" r="50%">
              <Stop offset="0" stopColor="#4A4F15" stopOpacity="1" />
              <Stop offset="1" stopColor="#4A4F15" stopOpacity="0" />
            </RadialGradient>
          </Defs>
          <Rect width="100%" height="100%" fill={`url(#${uid}glow)`} />
        </Svg>
      </View>
      <View style={[styles.hero, { height: heroHeight }]}>
        <SpiceImage key={photo} source={product.images[photo]} label={product.name} style={styles.heroImage} />
        <View pointerEvents="none" style={StyleSheet.absoluteFill}>
          <Svg width="100%" height="100%">
            <Defs>
              <LinearGradient id={`${uid}hero`} x1="0" y1="0" x2="0" y2="1">
                <Stop offset="0" stopColor="#000" stopOpacity="0.75" />
                <Stop offset="0.3" stopColor="#000" stopOpacity="0.1" />
                <Stop offset="0.6" stopColor="#000" stopOpacity="0.15" />
                <Stop offset="0.94" stopColor="#000" stopOpacity="1" />
                <Stop offset="1" stopColor="#000" stopOpacity="1" />
              </LinearGradient>
            </Defs>
            <Rect width="100%" height="100%" fill={`url(#${uid}hero)`} />
          </Svg>
        </View>
        <View style={[styles.controls, { top: insets.top + 12, paddingHorizontal: pad }]}>
          <Tap accessibilityLabel="Back" style={[styles.control, glass]}
            onPress={() => router.canGoBack() ? router.back() : router.replace('/home')}>
            <ChevronLeft size={22} color={color.ink} />
          </Tap>
          <View style={styles.controlGroup}>
            <Tap accessibilityLabel={saved ? `Remove saved ${product.name}` : `Save ${product.name}`}
              accessibilityState={{ selected: saved }} onPress={() => toggleSaved(product.id)}
              style={[styles.control, glass]}>
              <Heart size={20} color={saved ? color.lime : color.ink} fill={saved ? color.lime : 'transparent'} />
            </Tap>
            <Tap accessibilityLabel={`Cart, ${cartCount} items`} onPress={() => router.push('/cart')}
              style={[styles.control, glass]}>
              <ShoppingCart size={19} color={color.ink} />
              {cartCount > 0 && <View style={styles.badge}>
                <Text style={styles.badgeText}>{cartCount > 99 ? '99+' : cartCount}</Text>
              </View>}
            </Tap>
          </View>
        </View>
      </View>

      <View style={[styles.column, { paddingHorizontal: pad }]}>
        <View style={[styles.card, glass]}>
          <View style={styles.identity}>
            <Tap accessibilityLabel="Show next photo" onPress={() => setPhoto((photo + 1) % product.images.length)}
              style={styles.avatar}>
              <SpiceImage key={photo} source={product.images[(photo + 1) % product.images.length]}
                style={styles.avatarImage} label={`${product.name} alternate photo`} />
            </Tap>
            <View style={styles.identityCopy}>
              <Text accessibilityRole="header" numberOfLines={2} style={styles.name}>{product.name}</Text>
              <Tap accessibilityLabel={`Browse ${product.category}`} style={styles.origin}
                onPress={() => router.push({ pathname: '/shop', params: { category: product.category } })}>
                <Text numberOfLines={1} style={styles.originText}>{product.origin}</Text>
                <ChevronRight size={18} color={color.ink} />
              </Tap>
            </View>
          </View>
          <View style={styles.stats}>
            {stats.map(stat => <View key={stat.label} style={styles.stat}>
              <Text style={styles.statLabel}>{stat.label}</Text>
              <Text numberOfLines={1} style={styles.statValue}>{stat.value}</Text>
            </View>)}
          </View>
        </View>

        <View style={styles.segments} accessibilityRole="radiogroup">
          {product.packs.map(item => {
            const on = item.grams === pack.grams;
            return <Tap key={item.grams} accessibilityRole="radio" accessibilityState={{ checked: on }}
              accessibilityLabel={`${weight(item.grams)} for ${money(item.price)}`}
              onPress={() => setGrams(item.grams)} style={[styles.segment, on && styles.segmentOn]}>
              <Text numberOfLines={1} style={[styles.segmentText, on && ui.onLime]}>{weight(item.grams)}</Text>
            </Tap>;
          })}
        </View>

        <View style={styles.about}>
          <Text accessibilityRole="header" style={styles.sectionTitle}>About this spice</Text>
          <Text style={ui.body}>{product.description}</Text>
          <View style={styles.info}>
            <Text style={styles.infoLabel}>Category</Text>
            <Text style={styles.infoValue}>{product.category}</Text>
            <Text style={styles.infoLabel}>Food licence</Text>
            <Text style={styles.infoValue}>{product.foodLicence ?? brand.licenceNote}</Text>
          </View>
        </View>
      </View>

      <View style={styles.column}>
        <View style={styles.tabRow}>
          <Tap accessibilityLabel={searching ? 'Close search' : 'Search other spices'}
            onPress={() => { setSearching(!searching); setQuery(''); }}
            style={[styles.searchToggle, { marginLeft: pad - 8 }]}>
            {searching ? <X size={20} color={color.ink} /> : <Search size={20} color={color.ink} />}
          </Tap>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ paddingRight: pad }}>
            {groups.map((g, index) => {
              const on = index === tab && !filtering;
              return <Tap key={g.name} accessibilityRole="tab" accessibilityState={{ selected: on }}
                onPress={() => { setTab(index); setSearching(false); setQuery(''); }}
                style={[styles.tab, on && styles.tabOn]}>
                <Text style={[styles.tabText, on && styles.tabTextOn]}>{g.name}</Text>
              </Tap>;
            })}
          </ScrollView>
        </View>
      </View>

      <View style={[styles.column, { paddingHorizontal: pad }]}>
        {searching && <SearchField value={query} onChange={setQuery} placeholder="Search other spices" />}
        <Text accessibilityRole="header" style={styles.sectionTitle}>{filtering ? 'Search results' : group.name}</Text>
        {listed.map(item => <RelatedRow key={item.id} product={item} onAdd={() => add(item, item.packs[0].grams, 1)} />)}
        {!listed.length && <Text style={ui.body}>No spices match “{query.trim()}”.</Text>}
      </View>
    </ScrollView>

    <View style={[styles.footer, { paddingHorizontal: pad, paddingBottom: Math.max(bottom, 12) }]}>
      <View style={styles.footerInner}>
        {product.available && <View style={styles.stepper}>
          <Tap accessibilityLabel={`Decrease ${product.name}`} disabled={count <= 1}
            accessibilityState={{ disabled: count <= 1 }} onPress={() => setCount(count - 1)} style={styles.step}>
            <Minus size={18} color={color.lime} />
          </Tap>
          <Text accessibilityLiveRegion="polite" style={styles.stepCount}>{count}</Text>
          <Tap accessibilityLabel={`Increase ${product.name}`} disabled={count >= limit}
            accessibilityState={{ disabled: count >= limit }} onPress={() => setCount(count + 1)} style={styles.step}>
            <Plus size={18} color={color.lime} />
          </Tap>
        </View>}
        <View style={ui.fill}>
          <Button label={product.available ? `Add to cart · ${money(pack.price * count)}` : 'Currently unavailable'}
            disabled={!product.available}
            onPress={() => { add(product, pack.grams, count); router.push('/cart'); }} />
        </View>
      </View>
    </View>
  </View>;
}

function RelatedRow({ product, onAdd }: { product: Product; onAdd: () => void }) {
  const pack = product.packs[0];
  return <View style={styles.row}>
    <Tap accessibilityLabel={`Open ${product.name}`} onPress={() => router.push(`/product/${product.id}`)}
      style={styles.rowMain}>
      <View style={styles.rowCopy}>
        <Text numberOfLines={1} style={styles.rowName}>{product.name}</Text>
        <Text numberOfLines={2} style={styles.rowBody}>{product.description}</Text>
        <Text style={styles.rowPrice}>{money(pack.price)}
          <Text style={styles.rowWeight}>  ·  {product.available ? weight(pack.grams) : 'Unavailable'}</Text>
        </Text>
      </View>
      <View style={styles.rowImageWrap}>
        <SpiceImage source={product.images[0]} style={styles.rowImage} label={product.name} />
      </View>
    </Tap>
    {product.available && <Tap accessibilityLabel={`Add ${product.name} to cart`} onPress={onAdd} style={styles.plus}>
      <Plus size={20} color={color.onLime} strokeWidth={2.4} />
    </Tap>}
  </View>;
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: color.background },
  content: { paddingBottom: 28 },
  hero: { overflow: 'hidden', backgroundColor: color.background },
  heroImage: { ...StyleSheet.absoluteFill, bottom: 4 },
  glow: { position: 'absolute', left: 0, right: 0, height: 720 },
  column: { width: '100%', maxWidth: 640, alignSelf: 'center', gap: 16 },
  controls: { position: 'absolute', left: 0, right: 0, flexDirection: 'row', justifyContent: 'space-between' },
  controlGroup: { flexDirection: 'row', gap: 10 },
  control: { width: 44, height: 44, borderRadius: 14, alignItems: 'center', justifyContent: 'center',
    backgroundColor: glassFill, borderWidth: 1, borderColor: 'rgba(255, 255, 255, 0.18)' },
  badge: { position: 'absolute', top: -5, right: -5, minWidth: 18, height: 18, borderRadius: 9,
    paddingHorizontal: 4, backgroundColor: color.lime, alignItems: 'center', justifyContent: 'center' },
  badgeText: { fontFamily: font.bold, fontSize: 10, color: color.onLime },
  card: { marginTop: -96, borderRadius: 22, overflow: 'hidden', backgroundColor: glassFill,
    borderWidth: 1, borderColor: 'rgba(255, 255, 255, 0.16)' },
  identity: { flexDirection: 'row', alignItems: 'center', gap: 14, padding: 16 },
  avatar: { width: 60, height: 60, borderRadius: 30, overflow: 'hidden', alignItems: 'center', justifyContent: 'center' },
  avatarImage: { width: 68, height: 68, flexShrink: 0 },
  identityCopy: { flex: 1, gap: 4 },
  name: { fontFamily: font.bold, fontSize: 21, letterSpacing: -0.5, color: color.ink },
  origin: { flexDirection: 'row', alignItems: 'center', gap: 4, minHeight: 24 },
  originText: { flex: 1, fontFamily: font.regular, fontSize: 13, color: color.muted },
  stats: { flexDirection: 'row', paddingHorizontal: 16, paddingVertical: 14, gap: 8,
    backgroundColor: 'rgba(0, 0, 0, 0.45)', borderTopWidth: 1, borderTopColor: color.line },
  stat: { flex: 1, gap: 4 },
  statLabel: { fontFamily: font.regular, fontSize: 12, color: color.secondary },
  statValue: { fontFamily: font.semi, fontSize: 15, color: color.ink },
  segments: { flexDirection: 'row', padding: 4, gap: 4, borderRadius: 14, backgroundColor: color.solid,
    borderWidth: 1, borderColor: color.line },
  segment: { flex: 1, minHeight: 40, borderRadius: 10, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 2 },
  segmentOn: { backgroundColor: color.lime },
  segmentText: { fontFamily: font.semi, fontSize: 13, color: color.muted },
  about: { gap: 10, marginTop: 6 },
  sectionTitle: { fontFamily: font.semi, fontSize: 17, color: color.ink },
  info: { gap: 4, padding: 14, borderRadius: 16, backgroundColor: color.surface, borderWidth: 1, borderColor: color.line },
  infoLabel: { fontFamily: font.medium, fontSize: 12, color: color.secondary },
  infoValue: { fontFamily: font.regular, fontSize: 13, lineHeight: 19, color: color.muted, marginBottom: 6 },
  tabRow: { flexDirection: 'row', alignItems: 'center', marginTop: 24, marginBottom: 16,
    borderBottomWidth: 1, borderBottomColor: color.line },
  searchToggle: { width: 40, height: 44, alignItems: 'center', justifyContent: 'center' },
  tab: { minHeight: 44, justifyContent: 'center', paddingHorizontal: 12, borderBottomWidth: 2, borderBottomColor: 'transparent' },
  tabOn: { borderBottomColor: color.lime },
  tabText: { fontFamily: font.regular, fontSize: 14, color: color.muted },
  tabTextOn: { fontFamily: font.semi, color: color.ink },
  row: { borderRadius: 22, backgroundColor: color.surface, borderWidth: 1, borderColor: color.line },
  rowMain: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, paddingLeft: 18 },
  rowCopy: { flex: 1, gap: 6 },
  rowName: { fontFamily: font.semi, fontSize: 16, color: color.ink },
  rowBody: { fontFamily: font.regular, fontSize: 13, lineHeight: 18, color: color.secondary },
  rowPrice: { fontFamily: font.semi, fontSize: 15, color: color.lime },
  rowWeight: { fontFamily: font.regular, fontSize: 12, color: color.secondary },
  rowImageWrap: { width: 100, height: 100, borderRadius: 50, overflow: 'hidden', alignItems: 'center', justifyContent: 'center' },
  rowImage: { width: 116, height: 116, flexShrink: 0 },
  plus: { position: 'absolute', right: 10, bottom: 10, width: 38, height: 38, borderRadius: 12,
    backgroundColor: color.lime, alignItems: 'center', justifyContent: 'center' },
  footer: { paddingTop: 12, backgroundColor: '#0E0E0E', borderTopWidth: 1, borderTopColor: color.line },
  footerInner: { width: '100%', maxWidth: 600, alignSelf: 'center', flexDirection: 'row', alignItems: 'center', gap: 10 },
  stepper: { flexDirection: 'row', alignItems: 'center', minHeight: 52, borderRadius: 16,
    backgroundColor: color.solid, borderWidth: 1, borderColor: color.line },
  step: { width: 38, height: 50, alignItems: 'center', justifyContent: 'center' },
  stepCount: { minWidth: 22, textAlign: 'center', fontFamily: font.semi, fontSize: 15, color: color.ink },
});
