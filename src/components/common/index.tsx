import type { PropsWithChildren, ReactNode } from 'react';
import {
  KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text,
  useWindowDimensions, View, type PressableProps, type StyleProp, type ViewStyle,
} from 'react-native';
import { router } from 'expo-router';
import { ArrowLeft, ArrowRight, Leaf, Minus, Plus, type LucideIcon } from 'lucide-react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { PageBackdrop } from '@/components/common/PageBackdrop';
import { useBottomBarClearance } from '@/hooks/useBottomInset';
import { color, font, ui } from '@/theme';
import { limit } from '@/utils/shopping';

export function useLayout() {
  const { width, fontScale } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const viewport = width - insets.left - insets.right;
  const pad = viewport < 370 ? 14 : 20;
  const inner = viewport - 2 * pad;
  const columns = inner / fontScale < 255 ? 1 : inner >= 540 ? 3 : 2;
  return { pad, inner, columns, cardWidth: Math.floor((inner - 12 * (columns - 1)) / columns) };
}

type TapProps = Omit<PressableProps, 'style'> & { style?: StyleProp<ViewStyle> };
export function Tap({ style, ...props }: TapProps) {
  return <Pressable accessibilityRole="button" {...props}
    style={({ pressed }) => [styles.tap, style, (pressed || props.disabled) && styles.dim]} />;
}

type Action = { label: string; onPress: () => void; disabled?: boolean; icon?: LucideIcon };
export function Button({ label, onPress, disabled, icon: Icon, outline }: Action & { outline?: boolean }) {
  return <Tap onPress={onPress} disabled={disabled} accessibilityState={{ disabled }}
    style={[styles.button, outline && styles.outline]}>
    <Text style={[ui.label, outline ? ui.accent : ui.onLime, styles.center]}>{label}</Text>
    {Icon && <Icon color={outline ? color.lime : color.onLime} size={18} />}
  </Tap>;
}

export function IconButton({ label, icon: Icon, onPress, disabled }: Action & { icon: LucideIcon }) {
  return <Tap accessibilityLabel={label} disabled={disabled} accessibilityState={{ disabled }}
    onPress={onPress} style={styles.icon}>
    <Icon size={21} color={color.lime} strokeWidth={1.9} />
  </Tap>;
}

export function Choice({ label, selected, onPress }: Action & { selected: boolean }) {
  return <Tap onPress={onPress} accessibilityState={{ selected }} style={[styles.chip, selected && styles.selected]}>
    <Text style={[ui.small, styles.choice, selected && ui.onLime]}>{label}</Text>
  </Tap>;
}

export function Section({ title, onPress }: { title: string; onPress?: () => void }) {
  return <View style={ui.between}>
    <Text accessibilityRole="header" style={[ui.heading, ui.fill]}>{title}</Text>
    {onPress && <Tap accessibilityLabel={`View all ${title}`} onPress={onPress} style={styles.link}>
      <Text style={[ui.small, ui.accent, styles.linkText]}>View all</Text>
      <ArrowRight size={15} color={color.lime} />
    </Tap>}
  </View>;
}

export function Stepper({ count, onChange, name, max = limit }: {
  count: number; onChange: (quantity: number) => void; name: string; max?: number;
}) {
  return <View style={styles.stepper}>
    <IconButton label={`Decrease ${name}`} icon={Minus} disabled={count <= 1} onPress={() => onChange(count - 1)} />
    <Text accessibilityLiveRegion="polite" style={ui.label}>{count}</Text>
    <IconButton label={`Increase ${name}`} icon={Plus} disabled={count >= max} onPress={() => onChange(count + 1)} />
  </View>;
}

export function Empty({ title, body, action }: { title: string; body: string; action?: Action }) {
  return <View style={styles.empty}>
    <Leaf size={35} color={color.lime} />
    <Text style={[ui.heading, styles.center]}>{title}</Text>
    <Text style={[ui.body, styles.center]}>{body}</Text>
    {action && <Button {...action} />}
  </View>;
}

export function Screen({ children, title, back, right, footer }: PropsWithChildren<{
  title?: string; back?: boolean; right?: ReactNode; footer?: ReactNode;
}>) {
  const { pad } = useLayout();
  const clearance = useBottomBarClearance();
  const tabbed = !back;
  return <View style={styles.safe}>
    <PageBackdrop />
    <SafeAreaView style={styles.frame} edges={back ? undefined : ['top', 'left', 'right']}>
      <KeyboardAvoidingView style={styles.frame} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        {title && <View style={[ui.row, styles.head, { paddingHorizontal: pad }]}>
          {back && <IconButton icon={ArrowLeft} label="Back"
            onPress={() => router.canGoBack() ? router.back() : router.replace('/')} />}
          <Text accessibilityRole="header" style={[back ? ui.heading : ui.title, ui.fill]}>{title}</Text>
          {right ?? (tabbed && <View style={styles.cartSpace} />)}
        </View>}
        <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}
          contentContainerStyle={[styles.content, { paddingHorizontal: pad },
            tabbed && !footer && { paddingBottom: clearance + 20 }]}>
          {children}
        </ScrollView>
        {footer && <View style={[styles.footer, { paddingHorizontal: pad }, tabbed && { paddingBottom: clearance + 12 }]}>{footer}</View>}
      </KeyboardAvoidingView>
    </SafeAreaView>
  </View>;
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: color.background },
  frame: { flex: 1, width: '100%' },
  head: { minHeight: 64, paddingVertical: 6 },
  cartSpace: { width: 44 },
  content: { paddingTop: 6, paddingBottom: 32, gap: 18 },
  footer: { backgroundColor: color.solid, borderTopWidth: 1, borderTopColor: color.line, paddingVertical: 12, gap: 10 },
  tap: { borderWidth: 0, borderColor: 'transparent' },
  dim: { opacity: 0.55 },
  center: { textAlign: 'center', flexShrink: 1 },
  button: { backgroundColor: color.lime, minHeight: 52, borderRadius: 16, paddingHorizontal: 18,
    paddingVertical: 12, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  outline: { backgroundColor: 'transparent', borderWidth: 1, borderColor: color.lime },
  icon: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center',
    borderRadius: 24, backgroundColor: color.solid },
  chip: { minHeight: 48, justifyContent: 'center', paddingHorizontal: 15, paddingVertical: 8,
    borderRadius: 24, borderWidth: 1, borderColor: color.line, backgroundColor: color.solid },
  selected: { backgroundColor: color.lime, borderColor: color.lime },
  choice: { fontFamily: font.semi, color: color.ink },
  link: { flexDirection: 'row', gap: 4, alignItems: 'center', minHeight: 44 },
  linkText: { fontFamily: font.semi },
  stepper: { alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 6,
    borderWidth: 1, borderColor: color.line, borderRadius: 26, backgroundColor: color.solid },
  empty: { padding: 22, gap: 14, alignItems: 'center', marginTop: 26 },
});
