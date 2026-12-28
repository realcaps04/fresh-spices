import { router } from 'expo-router';
import { Text, View } from 'react-native';
import { Empty, Screen, Tap } from '@/components/common';
import { demoOrders } from '@/data/orders';
import { ui } from '@/theme';
import { money } from '@/utils/shopping';

export function OrdersScreen() {
  return <Screen title="My orders" back>
    <Text style={ui.body}>Demo order history for testing the screens. These are not live purchases.</Text>
    {!demoOrders.length
      ? <Empty title="No demo orders" body="Sample history will appear here when demo data is present." />
      : demoOrders.map(order => {
        const total = order.items.reduce((sum, item) => sum + item.price * item.quantity, 0);
        return <Tap key={order.id} onPress={() => router.push(`/orders/${order.id}`)} style={ui.panel}>
          <View style={ui.between}>
            <Text style={ui.label}>{order.id}</Text>
            <Text style={ui.small}>{order.status}</Text>
          </View>
          <Text style={ui.small}>{order.placedOn} · {money(total)}</Text>
          <Text style={ui.small}>Demo data</Text>
        </Tap>;
      })}
  </Screen>;
}

export function OrderDetailScreen({ id }: { id: string }) {
  const order = demoOrders.find(item => item.id === id);
  if (!order) {
    return <Screen title="Order details" back>
      <Empty title="Demo order not found" body="That sample order is not in the preview history."
        action={{ label: 'Back to orders', onPress: () => router.replace('/orders') }} />
    </Screen>;
  }
  const total = order.items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  return <Screen title={order.id} back>
    <View style={ui.panel}>
      <Text style={ui.overline}>DEMO ORDER</Text>
      <Text style={ui.heading}>{order.status}</Text>
      <Text style={ui.small}>Placed {order.placedOn}</Text>
    </View>
    {order.items.map(item =>
      <View key={item.name} style={[ui.panel, ui.between]}>
        <Text style={ui.label}>{item.name}</Text>
        <Text style={ui.small}>{item.quantity} × {money(item.price)}</Text>
      </View>)}
    <Text style={ui.heading}>Delivery status</Text>
    {order.timeline.map(step =>
      <View key={step.title} style={ui.panel}>
        <Text style={ui.label}>{step.done ? 'Done' : 'Pending'} · {step.title}</Text>
        <Text style={ui.small}>{step.detail}</Text>
      </View>)}
    <View style={[ui.panel, ui.between]}>
      <Text style={ui.heading}>Total</Text>
      <Text style={ui.heading}>{money(total)}</Text>
    </View>
  </Screen>;
}
