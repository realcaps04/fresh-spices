import { useEffect, useState } from 'react';
import { AppState, Modal, Platform, StyleSheet, Text, View } from 'react-native';
import { Tap } from '@/components/common';
import { applyUpdate, findNewerRelease, installedVersion, rememberRelease, type RemoteRelease } from '@/services/updates';
import { font } from '@/theme';

const lime = '#E4F542';

export function UpdatePrompt() {
  const [remote, setRemote] = useState<RemoteRelease | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    const check = () => {
      if (Platform.OS === 'web' && typeof navigator !== 'undefined' && 'serviceWorker' in navigator) {
        void navigator.serviceWorker.getRegistration().then(registration => registration?.update());
      }
      void findNewerRelease().then(next => {
        if (!cancelled && next) setRemote(next);
      });
    };

    check();
    const sub = AppState.addEventListener('change', state => { if (state === 'active') check(); });
    const timer = setInterval(check, 30000);

    const onVisible = () => {
      if (typeof document !== 'undefined' && document.visibilityState === 'visible') check();
    };
    if (Platform.OS === 'web' && typeof window !== 'undefined') {
      window.addEventListener('focus', check);
      window.addEventListener('pageshow', check);
      document.addEventListener('visibilitychange', onVisible);
    }

    return () => {
      cancelled = true;
      sub.remove();
      clearInterval(timer);
      if (Platform.OS === 'web' && typeof window !== 'undefined') {
        window.removeEventListener('focus', check);
        window.removeEventListener('pageshow', check);
        document.removeEventListener('visibilitychange', onVisible);
      }
    };
  }, []);

  if (!remote) return null;

  const update = async () => {
    setBusy(true);
    setError('');
    try {
      rememberRelease(remote);
      await applyUpdate();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'The update could not be applied.');
      setBusy(false);
    }
  };

  return <Modal transparent animationType="fade" visible onRequestClose={() => setRemote(null)}>
    <View style={styles.backdrop}>
      <View style={styles.card}>
        <Text style={styles.kicker}>UPDATE AVAILABLE</Text>
        <Text style={styles.title}>A new Fresh Spices version is ready</Text>
        <Text style={styles.body}>
          Version {remote.version} is available. You are using {installedVersion()}. Update now to get the latest screens.
        </Text>
        {!!error && <Text style={styles.error}>{error}</Text>}
        <Tap onPress={() => void update()} disabled={busy} accessibilityLabel="Update now" style={styles.update}>
          <Text style={styles.updateText}>{busy ? 'Updating…' : 'Update now'}</Text>
        </Tap>
        <Tap onPress={() => setRemote(null)} disabled={busy} accessibilityLabel="Later" style={styles.later}>
          <Text style={styles.laterText}>Later</Text>
        </Tap>
      </View>
    </View>
  </Modal>;
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.72)', alignItems: 'center', justifyContent: 'center', padding: 24 },
  card: { width: '100%', maxWidth: 360, backgroundColor: '#111111', borderRadius: 22, padding: 20, gap: 12,
    borderWidth: 1, borderColor: '#2A2A2A' },
  kicker: { fontFamily: font.bold, fontSize: 11, letterSpacing: 1.4, color: lime, textAlign: 'center' },
  title: { fontFamily: font.bold, fontSize: 20, lineHeight: 26, color: '#FFFFFF', textAlign: 'center' },
  body: { fontFamily: font.regular, fontSize: 14, lineHeight: 20, color: '#C8C8C8', textAlign: 'center' },
  error: { fontFamily: font.medium, fontSize: 13, lineHeight: 18, color: lime, textAlign: 'center' },
  update: { minHeight: 48, borderRadius: 16, borderWidth: 0, borderColor: 'transparent', backgroundColor: lime,
    alignItems: 'center', justifyContent: 'center' },
  updateText: { fontFamily: font.semi, fontSize: 15, color: '#111111' },
  later: { minHeight: 48, borderRadius: 16, borderWidth: 1, borderColor: '#3A3A3A', backgroundColor: '#1A1A1A',
    alignItems: 'center', justifyContent: 'center' },
  laterText: { fontFamily: font.semi, fontSize: 15, color: '#FFFFFF' },
});
