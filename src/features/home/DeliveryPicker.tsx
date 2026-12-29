import { Check, ChevronDown, MapPin, RotateCw } from 'lucide-react-native';
import { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { Tap } from '@/components/common';
import { useDeliveryAddress } from '@/hooks/useDeliveryAddress';
import { color, font } from '@/theme';

export function DeliveryPicker() {
  const delivery = useDeliveryAddress();
  const [open, setOpen] = useState(false);
  const ready = delivery.status === 'ready';
  const shown = ready && open;

  const refresh = () => {
    setOpen(false);
    void delivery.locate();
  };

  return <View style={styles.root}>
    <View style={styles.top}>
      <Tap style={styles.place}
        accessibilityLabel={`Delivery address: ${delivery.label}${delivery.pincode ? `, ${delivery.pincode}` : ''}`}
        accessibilityState={ready ? { expanded: shown } : undefined}
        onPress={ready ? () => setOpen(!open) : refresh}>
        {!!delivery.pincode && <Text style={styles.kicker}>{delivery.pincode}</Text>}
        <View style={styles.row}>
          <MapPin size={14} color={color.lime} />
          <Text numberOfLines={1} style={styles.name}>{delivery.label}</Text>
          {ready && <ChevronDown size={16} color={color.ink}
            style={{ transform: [{ rotate: shown ? '180deg' : '0deg' }] }} />}
        </View>
      </Tap>
    </View>
    {shown && <View style={styles.panel}>
      <Text style={styles.heading}>{delivery.pincode ? `Places in ${delivery.pincode}` : 'Nearby places'}</Text>
      <ScrollView nestedScrollEnabled style={styles.list} showsVerticalScrollIndicator={false}>
        {delivery.places.map(place => {
          const on = place === delivery.label;
          return <Tap key={place} accessibilityRole="radio" accessibilityState={{ checked: on }}
            accessibilityLabel={place} style={styles.item}
            onPress={() => { delivery.choose(place); setOpen(false); }}>
            <Text numberOfLines={1} style={[styles.itemText, on && styles.itemOn]}>{place}</Text>
            {on && <Check size={16} color={color.lime} />}
          </Tap>;
        })}
      </ScrollView>
      <Tap accessibilityLabel="Refresh location" onPress={refresh} style={styles.refresh}>
        <RotateCw size={14} color={color.lime} />
        <Text style={styles.refreshText}>Refresh location</Text>
      </Tap>
    </View>}
  </View>;
}

const styles = StyleSheet.create({
  root: { gap: 8 },
  top: { flexDirection: 'row', alignItems: 'center', minHeight: 44 },
  place: { gap: 3, flexShrink: 1 },
  kicker: { fontFamily: font.medium, fontSize: 10, letterSpacing: 1.1, color: color.muted },
  row: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  name: { flexShrink: 1, fontFamily: font.bold, fontSize: 16, letterSpacing: -0.3, color: '#F7F7F2' },
  panel: { borderRadius: 18, backgroundColor: '#141414', paddingVertical: 8, overflow: 'hidden' },
  heading: { fontFamily: font.medium, fontSize: 12, color: color.secondary, paddingHorizontal: 14, paddingVertical: 6 },
  list: { maxHeight: 240 },
  item: { minHeight: 42, flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 14 },
  itemText: { flex: 1, fontFamily: font.regular, fontSize: 14, color: color.ink },
  itemOn: { fontFamily: font.semi, color: color.lime },
  refresh: { minHeight: 42, flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 14,
    borderTopWidth: 1, borderTopColor: color.line, marginTop: 4 },
  refreshText: { fontFamily: font.semi, fontSize: 13, color: color.lime },
});
