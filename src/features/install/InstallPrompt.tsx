import { Image } from 'expo-image';
import { useEffect, useState } from 'react';
import { Modal, Platform, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Tap } from '@/components/common';
import { font } from '@/theme';

type InstallEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
};

const dismissedKey = 'fresh-spices:install-dismissed';

function readDismissed() {
  try {
    return sessionStorage.getItem(dismissedKey) === '1';
  } catch {
    return false;
  }
}

function writeDismissed() {
  try {
    sessionStorage.setItem(dismissedKey, '1');
  } catch {
    // Private browsing can block session storage.
  }
}

function isIos() {
  if (typeof navigator === 'undefined') return false;
  const ua = navigator.userAgent;
  const iPadOs = navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1;
  return /iPhone|iPad|iPod/i.test(ua) || iPadOs;
}

function isMobileBrowser() {
  if (typeof navigator === 'undefined' || typeof window === 'undefined') return false;
  if (/Android|iPhone|iPad|iPod/i.test(navigator.userAgent) || isIos()) return true;
  return window.matchMedia('(pointer: coarse)').matches
    && window.matchMedia('(max-width: 820px)').matches
    && /Mobile|Android/i.test(navigator.userAgent);
}

function isInstalled() {
  if (typeof window === 'undefined') return false;
  return window.matchMedia('(display-mode: standalone)').matches
    || window.matchMedia('(display-mode: fullscreen)').matches
    || ('standalone' in navigator && Boolean((navigator as Navigator & { standalone?: boolean }).standalone));
}

function ensureHeadTag(selector: string, create: () => HTMLElement) {
  if (!document.querySelector(selector)) document.head.appendChild(create());
}

function prepareInstallSurface() {
  ensureHeadTag('link[rel="manifest"]', () => {
    const link = document.createElement('link');
    link.rel = 'manifest';
    link.href = '/manifest.json';
    return link;
  });
  ensureHeadTag('link[rel="apple-touch-icon"]', () => {
    const link = document.createElement('link');
    link.rel = 'apple-touch-icon';
    link.href = '/icon-192.png';
    return link;
  });
  ensureHeadTag('meta[name="theme-color"]', () => {
    const meta = document.createElement('meta');
    meta.name = 'theme-color';
    meta.content = '#000000';
    return meta;
  });
  ensureHeadTag('meta[name="apple-mobile-web-app-capable"]', () => {
    const meta = document.createElement('meta');
    meta.name = 'apple-mobile-web-app-capable';
    meta.content = 'yes';
    return meta;
  });
  if ('serviceWorker' in navigator) {
    void navigator.serviceWorker.register('/sw.js');
  }
}

export function InstallPrompt() {
  const insets = useSafeAreaInsets();
  const [visible, setVisible] = useState(false);
  const [help, setHelp] = useState(false);
  const [installEvent, setInstallEvent] = useState<InstallEvent | null>(null);
  const ios = isIos();

  useEffect(() => {
    if (Platform.OS !== 'web' || typeof window === 'undefined') return;

    prepareInstallSurface();
    if (!isMobileBrowser() || isInstalled() || readDismissed()) return;

    const onPrompt = (event: Event) => {
      event.preventDefault();
      setInstallEvent(event as InstallEvent);
      setHelp(false);
      setVisible(true);
    };
    const onInstalled = () => {
      setInstallEvent(null);
      setVisible(false);
    };

    window.addEventListener('beforeinstallprompt', onPrompt);
    window.addEventListener('appinstalled', onInstalled);

    // iPhone Safari never fires beforeinstallprompt. Android Chrome does,
    // but only after the site is installable, so a short wait keeps the sheet accurate.
    const timer = window.setTimeout(() => {
      if (readDismissed() || isInstalled()) return;
      setVisible(true);
      if (isIos()) setHelp(true);
    }, isIos() ? 500 : 1400);

    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('beforeinstallprompt', onPrompt);
      window.removeEventListener('appinstalled', onInstalled);
    };
  }, []);

  if (Platform.OS !== 'web') return null;

  const dismiss = () => {
    writeDismissed();
    setVisible(false);
  };

  const install = async () => {
    if (installEvent) {
      await installEvent.prompt();
      const choice = await installEvent.userChoice;
      setInstallEvent(null);
      if (choice.outcome === 'accepted') setVisible(false);
      else dismiss();
      return;
    }
    if (help) {
      dismiss();
      return;
    }
    setHelp(true);
  };

  const canPrompt = Boolean(installEvent);
  const steps = ios
    ? 'Tap the Share button, then tap Add to Home Screen.'
    : 'Tap the browser menu, then tap Install app or Add to Home screen.';
  const actionLabel = canPrompt ? 'Install app' : help ? 'Got it' : ios ? 'Add to Home Screen' : 'How to install';

  return <Modal transparent visible={visible} animationType="fade" onRequestClose={dismiss}>
    <View style={styles.backdrop}>
      <View style={[styles.sheet, { paddingBottom: Math.max(insets.bottom, 16) }]}>
        <View style={styles.handle} />
        <View style={styles.row}>
          <Image source={{ uri: '/icon-192.png' }} style={styles.icon} contentFit="cover" />
          <View style={styles.copy}>
            <Text style={styles.title}>Install Fresh Spices</Text>
            <Text style={styles.body}>
              {canPrompt
                ? 'Install the app on this phone for quicker access.'
                : 'Add Fresh Spices to your home screen.'}
            </Text>
          </View>
        </View>
        {help && <Text style={styles.help}>{steps}</Text>}
        <View style={styles.actions}>
          <Tap onPress={dismiss} style={styles.later}>
            <Text style={styles.laterText}>Not now</Text>
          </Tap>
          <Tap onPress={() => void install()} style={styles.install}>
            <Text style={styles.installText}>{actionLabel}</Text>
          </Tap>
        </View>
      </View>
    </View>
  </Modal>;
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.62)', justifyContent: 'flex-end' },
  sheet: { backgroundColor: '#111111', borderTopLeftRadius: 24, borderTopRightRadius: 24,
    paddingHorizontal: 18, paddingTop: 10, gap: 14, borderWidth: 1, borderColor: '#2A2A2A' },
  handle: { alignSelf: 'center', width: 42, height: 4, borderRadius: 2, backgroundColor: '#3A3A3A', marginBottom: 4 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  icon: { width: 52, height: 52, borderRadius: 14, backgroundColor: '#1C2A1C' },
  copy: { flex: 1, gap: 4 },
  title: { fontFamily: font.semi, fontSize: 18, color: '#FFFFFF' },
  body: { fontFamily: font.regular, fontSize: 14, lineHeight: 20, color: '#C8C8C8' },
  help: { fontFamily: font.medium, fontSize: 14, lineHeight: 20, color: '#E4F542' },
  actions: { flexDirection: 'row', gap: 10 },
  later: { flex: 1, minHeight: 48, borderRadius: 16, borderWidth: 1, borderColor: '#3A3A3A',
    alignItems: 'center', justifyContent: 'center', backgroundColor: '#1A1A1A' },
  laterText: { fontFamily: font.semi, fontSize: 15, color: '#FFFFFF' },
  install: { flex: 1, minHeight: 48, borderRadius: 16, backgroundColor: '#E4F542',
    alignItems: 'center', justifyContent: 'center' },
  installText: { fontFamily: font.semi, fontSize: 15, color: '#111111' },
});
