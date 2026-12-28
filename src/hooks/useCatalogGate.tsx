import { useEffect } from 'react';
import { ActivityIndicator, Text, View } from 'react-native';
import { Button, Empty } from '@/components/common';
import { useShop } from '@/store/shop';
import { color, ui } from '@/theme';

export function useCatalogGate() {
  const status = useShop(s => s.status);
  const load = useShop(s => s.load);

  useEffect(() => { if (status === 'loading') void load(); }, [load, status]);

  if (status === 'ready') return null;
  if (status === 'error') {
    return <Empty title="Catalog unavailable" body="The sample catalog could not be loaded. Try again."
      action={{ label: 'Retry', onPress: () => void load() }} />;
  }
  return <View style={{ paddingVertical: 48, alignItems: 'center', gap: 12 }}>
    <ActivityIndicator color={color.green} />
    <Text style={ui.body}>Loading spices…</Text>
  </View>;
}

export function StorageNotice() {
  const issue = useShop(s => s.storageIssue);
  if (!issue) return null;
  return <Text style={[ui.small, { paddingHorizontal: 4 }]}>Cart changes may not stay saved on this device.</Text>;
}
