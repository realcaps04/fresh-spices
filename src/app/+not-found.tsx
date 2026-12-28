import { router } from 'expo-router';
import { Empty, Screen } from '@/components/common';

export default function NotFound() {
  return <Screen title="Page not found" back>
    <Empty title="This page is missing" body="Return to the Fresh Spices home screen."
      action={{ label: 'Go home', onPress: () => router.replace('/home') }} />
  </Screen>;
}
