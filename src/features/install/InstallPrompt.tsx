import { Image } from 'expo-image';
import { useEffect, useState } from 'react';
import { Platform, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Tap } from '@/components/common';
import { font } from '@/theme';

type InstallEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
};

const dismissedKey = 'fresh-spices:install-dismissed';

function isMobileBrowser() {
  if (typeof navigator === 'undefined') return false;
  return /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
}

function isInstalled() {
  if (typeof window === 'undefined') return false;
  return window.matchMedia('(display-mode: standalone)').matches
    || ('standalone' in navigator && Boolean((navigator as Navigator & { standalone?: boolean }).standalone));
}

function isIos() {
  return typeof navigator !== 'undefined' && /iPhone|iPad|iPod/i.test(navigator.userAgent);
}

export function InstallPrompt() {
  const insets = useSafeAreaInsets();
  const [visible, setVisible] = useState(false);
  const [iosHelp, setIosHelp] = useState(false);
  const [installEvent, setInstallEvent] = useState<InstallEvent | null>(null);

  useEffect(() => {
    if (Platform.OS !== 'web' || typeof window === 'undefined') return;
    if (!isMobileBrowser() || isInstalled()) return;
    if (sessionStorage.getItem(dismissedKey)) return;

    const onPrompt = (event: Event) => {
      event.preventDefault();
      setInstallEvent(event as InstallEvent);
      setVisible(true);
    };
    const onInstalled = () => setVisible(false);

    window.addEventListener('beforeinstallprompt', onPrompt);
    window.addEventListener('appinstalled', onInstalled);

    if ('serviceWorker' in navigator) {
      void navigator.serviceWorker.register('/sw.js');
    }

    // iPhone Safari does not fire beforeinstallprompt, so show the install sheet directly.
    const timer = window.setTimeout(() => {
      if (isIos() || !sessionStorage.getItem(dismissedKey)) setVisible(true);
    }, 700);

    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('beforeinstallprompt', onPrompt);
      window.removeEventListener('appinstalled', onInstalled);
    };
  }, []);

  if (Platform.OS !== 'web' || !visible) return null;

  const dismiss = () => {
    sessionStorage.setItem(dismissedKey, '1');
    setVisible(false);
  };

  const install = async () => {
    if (installEvent) {
      await installEvent.prompt();
      const choice = await installEvent.userChoice;
      setInstallEvent(null);
      if (choice.outcome === 'accepted') setVisible(false);
      return;
    }
    setIosHelp(true);
  };

  return <View style={[styles.sheet, { paddingBottom: Math.max(insets.bottom, 14) }]}>
    <View style={styles.row}>
      <Image source={require('../../../public/icon-192.png')} style={styles.icon} contentFit="cover" />
      <View style={styles.copy}>
        <Text style={styles.title}>Install Fresh Spices</Text>
        <Text style={styles.body}>Add the app to your home screen for quicker access.</Text>
      </View>
    </View>
    {iosHelp && <Text style={styles.help}>
      {isIos()
        ? 'On iPhone, tap Share, then Add to Home Screen.'
        : 'Open the browser menu and tap Install app or Add to Home screen.'}
    </Text>}
    <View style={styles.actions}>
      <Tap onPress={dismiss} style={styles.later}><Text style={styles.laterText}>Not now</Text></Tap>
      <Tap onPress={() => void install()} style={styles.install}><Text style={styles.installText}>Install app</Text></Tap>
    </View>
  </View>;
}

const styles = StyleSheet.create({
  sheet: { position: 'absolute', left: 12, right: 12, bottom: 12, backgroundColor: '#161616',
    borderRadius: 22, padding: 16, gap: 12, borderWidth: 1, borderColor: '#2C2C2C', zIndex: 20 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  icon: { width: 48, height: 48, borderRadius: 12 },
  copy: { flex: 1, gap: 4 },
  title: { fontFamily: font.semi, fontSize: 16, color: '#FFFFFF' },
  body: { fontFamily: font.regular, fontSize: 13, lineHeight: 18, color: '#C8C8C8' },
  help: { fontFamily: font.medium, fontSize: 13, lineHeight: 18, color: '#E4F542' },
  actions: { flexDirection: 'row', gap: 10 },
  later: { flex: 1, minHeight: 46, borderRadius: 16, borderWidth: 1, borderColor: '#3A3A3A',
    alignItems: 'center', justifyContent: 'center' },
  laterText: { fontFamily: font.semi, fontSize: 14, color: '#FFFFFF' },
  install: { flex: 1, minHeight: 46, borderRadius: 16, backgroundColor: '#E4F542',
    alignItems: 'center', justifyContent: 'center' },
  installText: { fontFamily: font.semi, fontSize: 14, color: '#111111' },
});
