import { useEffect } from 'react';
import { Text } from 'react-native';
import { Empty } from '@/components/common';
import { useShop } from '@/store/shop';
import { ui } from '@/theme';

export function useCatalogGate() {
  const status = useShop(s => s.status);
  const load = useShop(s => s.load);

  useEffect(() => { if (status === 'loading') void load(); }, [load, status]);

  if (status === 'ready') return null;
  if (status === 'error') {
    return <Empty title="Catalog unavailable" body="The sample catalog could not be loaded. Try again."
      action={{ label: 'Retry', onPress: () => void load() }} />;
  }
  return 'loading' as const;
}

export function StorageNotice() {
  const issue = useShop(s => s.storageIssue);
  if (!issue) return null;
  return <Text style={[ui.small, { paddingHorizontal: 4 }]}>Cart changes may not stay saved on this device.</Text>;
}
