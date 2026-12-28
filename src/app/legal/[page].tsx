import { useLocalSearchParams } from 'expo-router';
import { Empty, Screen } from '@/components/common';
import { legalPages, type LegalKey } from '@/data/legal';
import { LegalScreen } from '@/features/account/LegalScreen';

export default function LegalRoute() {
  const { page } = useLocalSearchParams<{ page: string }>();
  if (!page || !(page in legalPages)) {
    return <Screen title="Page" back>
      <Empty title="Page not found" body="That information page is not part of this preview." />
    </Screen>;
  }
  return <LegalScreen page={page as LegalKey} />;
}
