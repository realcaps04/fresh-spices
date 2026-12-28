import { zodResolver } from '@hookform/resolvers/zod';
import { router } from 'expo-router';
import { Controller, useForm } from 'react-hook-form';
import { Text, TextInput, View } from 'react-native';
import { z } from 'zod';
import { Button, Choice, Empty, Screen } from '@/components/common';
import { SpiceLoader } from '@/components/common/SpiceLoader';
import { useCatalogGate } from '@/hooks/useCatalogGate';
import { useCart } from '@/store/shop';
import { color, ui } from '@/theme';
import { money, subtotal, weight } from '@/utils/shopping';
import { useState } from 'react';

const schema = z.object({
  name: z.string().min(2, 'Enter the recipient name'),
  phone: z.string().regex(/^[6-9]\d{9}$/, 'Enter a 10-digit Indian mobile number'),
  email: z.string().email('Enter a valid email'),
  line1: z.string().min(4, 'Enter the delivery address'),
  city: z.string().min(2, 'Enter the city'),
  state: z.string().min(2, 'Enter the state'),
  pincode: z.string().regex(/^\d{6}$/, 'Enter a 6-digit PIN code'),
});
type Form = z.infer<typeof schema>;

export function CheckoutScreen() {
  const gate = useCatalogGate();
  const items = useCart();
  const [method, setMethod] = useState('UPI');
  const { control, handleSubmit, formState: { errors } } = useForm<Form>({
    resolver: zodResolver(schema),
    defaultValues: { name: '', phone: '', email: '', line1: '', city: '', state: 'Kerala', pincode: '' },
  });

  if (gate === 'loading') return <SpiceLoader />;
  if (gate) return <Screen title="Checkout" back>{gate}</Screen>;
  if (!items.length) {
    return <Screen title="Checkout" back>
      <Empty title="Nothing to check out" body="Add spices to the cart before reviewing delivery details."
        action={{ label: 'Go to shop', onPress: () => router.replace('/shop') }} />
    </Screen>;
  }

  const field = (name: keyof Form, placeholder: string, extra?: object) =>
    <View style={ui.group}>
      <Controller control={control} name={name} render={({ field: f }) =>
        <TextInput {...f} onChangeText={f.onChange} placeholder={placeholder} placeholderTextColor={color.secondary}
          style={ui.field} accessibilityLabel={placeholder} {...extra} />} />
      {errors[name] && <Text style={[ui.small, ui.error]}>{errors[name]?.message}</Text>}
    </View>;

  return <Screen title="Checkout" back>
    <Text style={ui.body}>Review delivery details here. Payment stays disabled until a real gateway is connected. This screen cannot place an order.</Text>
    <Text style={ui.heading}>Contact details</Text>
    {field('name', 'Full name')}
    {field('phone', 'Mobile number', { keyboardType: 'phone-pad' })}
    {field('email', 'Email', { keyboardType: 'email-address', autoCapitalize: 'none' })}
    <Text style={ui.heading}>Delivery address</Text>
    {field('line1', 'House, street and landmark')}
    {field('city', 'City')}
    {field('state', 'State')}
    {field('pincode', 'PIN code', { keyboardType: 'number-pad' })}
    <Text style={ui.heading}>Payment method</Text>
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
      {['UPI', 'Card', 'Cash on delivery'].map(item =>
        <Choice key={item} label={item} selected={method === item} onPress={() => setMethod(item)} />)}
    </View>
    <Text style={ui.small}>Selected method: {method}. Processing is turned off in this preview.</Text>
    <View style={ui.panel}>
      {items.map(item =>
        <View key={`${item.id}:${item.grams}`} style={ui.between}>
          <Text style={ui.small}>{item.product.name} · {weight(item.grams)} × {item.quantity}</Text>
          <Text style={ui.label}>{money(item.price * item.quantity)}</Text>
        </View>)}
      <View style={ui.between}><Text style={ui.body}>Estimated delivery</Text><Text style={ui.small}>Placeholder</Text></View>
      <View style={ui.between}><Text style={ui.heading}>Total</Text><Text style={ui.heading}>{money(subtotal(items))}</Text></View>
    </View>
    <Button disabled label="Payment unavailable in this preview"
      onPress={handleSubmit(() => undefined)} />
  </Screen>;
}
