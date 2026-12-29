import { useState } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';
import { Button, Choice, Screen, Stepper } from '@/components/common';
import { SpiceLoader } from '@/components/common/SpiceLoader';
import { useCatalogGate } from '@/hooks/useCatalogGate';
import { useShop } from '@/store/shop';
import { color, ui } from '@/theme';

const sizes = [5, 10, 25, 50];

export function BulkOrderScreen() {
  const gate = useCatalogGate();
  const products = useShop(s => s.catalog.products);
  const [picked, setPicked] = useState<string[]>([]);
  const [kilos, setKilos] = useState(10);
  const [bags, setBags] = useState(1);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [note, setNote] = useState('');
  const [message, setMessage] = useState<{ text: string; error: boolean } | null>(null);

  if (gate === 'loading') return <SpiceLoader />;
  if (gate) return <Screen title="Bulk order">{gate}</Screen>;

  const toggle = (id: string) => {
    setMessage(null);
    setPicked(list => list.includes(id) ? list.filter(item => item !== id) : [...list, id]);
  };

  const submit = () => {
    const problem = !picked.length ? 'Choose at least one spice.'
      : name.trim().length < 2 ? 'Enter your name.'
      : !/^[6-9]\d{9}$/.test(phone.trim()) ? 'Enter a 10-digit Indian mobile number.'
      : '';
    setMessage(problem ? { text: problem, error: true } : {
      text: 'Your bulk order details look good. Requests are not sent in this preview.', error: false,
    });
  };

  const each = kilos * bags;

  return <Screen title="Bulk order">
    <Text style={ui.body}>Order spices in larger quantities for restaurants, caterers and shops.</Text>

    <Text style={ui.heading}>Spices</Text>
    <View style={styles.wrap}>
      {products.filter(p => p.available).map(p =>
        <Choice key={p.id} label={p.name} selected={picked.includes(p.id)} onPress={() => toggle(p.id)} />)}
    </View>

    <Text style={ui.heading}>Pack size</Text>
    <View style={styles.wrap}>
      {sizes.map(size =>
        <Choice key={size} label={`${size} kg`} selected={kilos === size} onPress={() => setKilos(size)} />)}
    </View>

    <Text style={ui.heading}>Packs per spice</Text>
    <Stepper count={bags} onChange={setBags} name="packs" />

    <View style={ui.panel}>
      <View style={ui.between}>
        <Text style={ui.body}>Spices selected</Text>
        <Text style={ui.label}>{picked.length}</Text>
      </View>
      <View style={ui.between}>
        <Text style={ui.body}>Each spice</Text>
        <Text style={ui.label}>{each} kg</Text>
      </View>
      <View style={ui.between}>
        <Text style={ui.body}>Total quantity</Text>
        <Text style={[ui.label, ui.accent]}>{each * picked.length} kg</Text>
      </View>
    </View>

    <Text style={ui.heading}>Contact details</Text>
    <TextInput value={name} onChangeText={setName} placeholder="Your name" accessibilityLabel="Your name"
      placeholderTextColor={color.secondary} style={ui.field} />
    <TextInput value={phone} onChangeText={setPhone} placeholder="Mobile number" accessibilityLabel="Mobile number"
      keyboardType="phone-pad" maxLength={10} placeholderTextColor={color.secondary} style={ui.field} />
    <TextInput value={note} onChangeText={setNote} placeholder="Notes (optional)" accessibilityLabel="Notes"
      multiline placeholderTextColor={color.secondary} style={[ui.field, styles.note]} />

    {message && <Text accessibilityLiveRegion="polite"
      style={[ui.small, message.error ? ui.error : ui.accent]}>{message.text}</Text>}
    <Button label="Request bulk quote" onPress={submit} />
  </Screen>;
}

const styles = StyleSheet.create({
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  note: { minHeight: 90, paddingVertical: 12, textAlignVertical: 'top' },
});
