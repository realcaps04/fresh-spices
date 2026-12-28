import { router } from 'expo-router';
import { Trash2 } from 'lucide-react-native';
import { Text, View } from 'react-native';
import { Button, Empty, IconButton, Screen, Stepper } from '@/components/common';
import { SpiceLoader } from '@/components/common/SpiceLoader';
import { SpiceImage } from '@/components/products/SpiceImage';
import { StorageNotice, useCatalogGate } from '@/hooks/useCatalogGate';
import { useCart, useShop } from '@/store/shop';
import { ui } from '@/theme';
import { money, subtotal, weight } from '@/utils/shopping';

export function CartScreen() {
  const gate = useCatalogGate();
  const items = useCart();
  const change = useShop(s => s.change);
  if (gate === 'loading') return <SpiceLoader />;
  if (gate) return <Screen title="Cart">{gate}</Screen>;

  const total = subtotal(items);
  if (!items.length) {
    return <Screen title="Cart">
      <Empty title="Your cart is empty" body="Add a spice and a pack size to start a basket."
        action={{ label: 'Continue shopping', onPress: () => router.push('/shop') }} />
    </Screen>;
  }

  return <Screen title="Cart" footer={
    <>
      <Button outline label="Continue shopping" onPress={() => router.push('/shop')} />
      <Button label="Proceed to checkout" onPress={() => router.push('/checkout')} />
    </>
  }>
    {items.map(item =>
      <View key={`${item.id}:${item.grams}`} style={ui.panel}>
        <View style={ui.row}>
          <SpiceImage source={item.product.images[0]} label={item.product.name}
            style={{ width: 72, height: 72, borderRadius: 14 }} />
          <View style={ui.fill}>
            <Text style={ui.label}>{item.product.name}</Text>
            <Text style={ui.small}>{weight(item.grams)} · {money(item.price)}</Text>
          </View>
          <IconButton label={`Remove ${item.product.name}`} icon={Trash2}
            onPress={() => change(item, 0)} />
        </View>
        <View style={ui.between}>
          <Stepper count={item.quantity} name={item.product.name}
            onChange={quantity => change(item, quantity)} />
          <Text style={ui.label}>{money(item.price * item.quantity)}</Text>
        </View>
      </View>)}
    <View style={ui.panel}>
      <View style={ui.between}><Text style={ui.body}>Subtotal</Text><Text style={ui.label}>{money(total)}</Text></View>
      <View style={ui.between}><Text style={ui.body}>Estimated delivery</Text><Text style={ui.small}>Calculated later</Text></View>
      <View style={ui.rule} />
      <View style={ui.between}><Text style={ui.heading}>Order summary</Text><Text style={ui.heading}>{money(total)}</Text></View>
      <Text style={ui.small}>Delivery charge is a placeholder until shipping is connected.</Text>
    </View>
    <StorageNotice />
  </Screen>;
}
