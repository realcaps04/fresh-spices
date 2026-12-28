import { useLocalSearchParams } from 'expo-router';
import { OrderDetailScreen } from '@/features/orders/OrdersScreen';

export default function OrderRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <OrderDetailScreen id={id ?? ''} />;
}
