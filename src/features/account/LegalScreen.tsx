import { Text, View } from 'react-native';
import { Button, Screen } from '@/components/common';
import { legalPages, type LegalKey } from '@/data/legal';
import { useShop } from '@/store/shop';
import { ui } from '@/theme';

export function LegalScreen({ page }: { page: LegalKey }) {
  const copy = legalPages[page];
  const clear = useShop(s => s.clear);
  return <Screen title={copy.title} back>
    {copy.body.map(paragraph => <Text key={paragraph} style={ui.body}>{paragraph}</Text>)}
    {page === 'deletion' && <View style={ui.group}>
      <Button label="Clear local cart and saved items" onPress={clear} />
    </View>}
  </Screen>;
}
