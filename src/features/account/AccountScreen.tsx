import { router } from 'expo-router';
import { ChevronRight, LogOut } from 'lucide-react-native';
import { Text, View } from 'react-native';
import { Button, Screen, Tap } from '@/components/common';
import { brand } from '@/constants/brand';
import { color, ui } from '@/theme';

const rows = [
  { label: 'My orders', href: '/orders' },
  { label: 'Saved spices', href: '/saved' },
  { label: 'Saved addresses', href: '/addresses' },
  { label: 'Customer support', href: '/legal/support' },
  { label: 'About Fresh Spices', href: '/legal/about' },
  { label: 'Privacy Policy', href: '/legal/privacy' },
  { label: 'Terms and Conditions', href: '/legal/terms' },
  { label: 'Delete account', href: '/legal/deletion' },
] as const;

const logOut = () => router.replace('/login');

export function AccountScreen() {
  return <Screen title="Account">
    <View style={ui.panel}>
      <Text style={ui.overline}>PREVIEW PROFILE</Text>
      <Text style={ui.heading}>Guest shopper</Text>
      <Text style={ui.body}>{brand.tagline}</Text>
      <Text style={ui.small}>Sign-in will be added with the backend. Cart choices stay on this device.</Text>
    </View>
    {rows.map(row =>
      <Tap key={row.href} onPress={() => router.push(row.href)} style={[ui.panel, ui.between]}>
        <Text style={ui.label}>{row.label}</Text>
        <ChevronRight size={18} color={color.lime} />
      </Tap>)}
    <Button outline label="Log out" icon={LogOut} onPress={logOut} />
  </Screen>;
}
