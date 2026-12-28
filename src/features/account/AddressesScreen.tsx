import { Text, View } from 'react-native';
import { Screen } from '@/components/common';
import { ui } from '@/theme';

export function AddressesScreen() {
  return <Screen title="Saved addresses" back>
    <Text style={ui.body}>Sample address for layout testing. This preview does not store a live customer address book.</Text>
    <View style={ui.panel}>
      <Text style={ui.overline}>DEMO ADDRESS</Text>
      <Text style={ui.label}>Guest shopper</Text>
      <Text style={ui.body}>Near the spice market road, Idukki, Kerala 685001</Text>
    </View>
  </Screen>;
}
