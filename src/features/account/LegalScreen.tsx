import { Text, View } from 'react-native';
import { Button, Screen } from '@/components/common';
import { foodSpecials } from '@/data/food';
import { legalPages, type LegalKey } from '@/data/legal';
import { useShop } from '@/store/shop';
import { ui } from '@/theme';

export function LegalScreen({ page }: { page: LegalKey }) {
  const copy = legalPages[page];
  const clear = useShop(s => s.clear);
  return <Screen title={copy.title} back>
    {copy.body.map(paragraph => <Text key={paragraph} style={ui.body}>{paragraph}</Text>)}
    {page === 'about' && <View style={ui.group}>
      <Text style={ui.label}>Food photo credits</Text>
      {foodSpecials.map(({ id, name, credit }) =>
        <Text key={id} style={ui.small}>
          {name}: {credit.author}, {credit.licence}, cropped. {credit.source}
        </Text>)}
    </View>}
    {page === 'deletion' && <View style={ui.group}>
      <Button label="Clear local cart and saved items" onPress={clear} />
    </View>}
  </Screen>;
}
