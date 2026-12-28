import { useEffect, useState } from 'react';
import { AppState, Modal, Platform, StyleSheet, Text, View } from 'react-native';
import { Button } from '@/components/common';
import { currentVersion } from '@/constants/release';
import { applyUpdate, findNewerRelease, type RemoteRelease } from '@/services/updates';
import { color, font, ui } from '@/theme';

export function UpdatePrompt() {
  const [remote, setRemote] = useState<RemoteRelease | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    const check = () => {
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
        <Text style={ui.heading}>A new Fresh Spices version is ready</Text>
        <Text style={ui.body}>
          Version {remote.version} is available. You are using {currentVersion}. Update now to get the latest screens.
        </Text>
        {!!error && <Text style={[ui.small, ui.error]}>{error}</Text>}
        <Button label={busy ? 'Updating…' : 'Update now'} disabled={busy} onPress={() => void update()} />
        <Button outline label="Later" disabled={busy} onPress={() => setRemote(null)} />
      </View>
    </View>
  </Modal>;
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.55)', alignItems: 'center', justifyContent: 'center', padding: 24 },
  card: { width: '100%', maxWidth: 360, backgroundColor: color.cream, borderRadius: 22, padding: 20, gap: 12 },
  kicker: { fontFamily: font.bold, fontSize: 11, letterSpacing: 1.4, color: color.brass },
});
