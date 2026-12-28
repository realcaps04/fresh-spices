import { Platform } from 'react-native';
import * as Updates from 'expo-updates';
import { currentRelease, updateSources } from '@/constants/release';

export type RemoteRelease = { release: number; version: string };

async function readRelease(url: string): Promise<RemoteRelease | null> {
  try {
    const response = await fetch(`${url}${url.includes('?') ? '&' : '?'}t=${Date.now()}`, {
      cache: 'no-store',
      headers: { Accept: 'application/json', 'Cache-Control': 'no-cache' },
    });
    if (!response.ok) return null;
    const data = await response.json() as Partial<RemoteRelease>;
    return typeof data.release === 'number' && typeof data.version === 'string'
      ? { release: data.release, version: data.version }
      : null;
  } catch {
    return null;
  }
}

export async function findNewerRelease(): Promise<RemoteRelease | null> {
  const urls = Platform.OS === 'web' && typeof location !== 'undefined'
    ? [`${location.origin}/version.json`, ...updateSources]
    : updateSources;

  let newest: RemoteRelease | null = null;
  for (const url of urls) {
    const remote = await readRelease(url);
    if (remote && remote.release > currentRelease && (!newest || remote.release > newest.release)) {
      newest = remote;
    }
  }
  return newest;
}

async function refreshInstalledWebApp() {
  if (typeof navigator !== 'undefined' && 'serviceWorker' in navigator) {
    const registration = await navigator.serviceWorker.getRegistration();
    await registration?.update();
    registration?.waiting?.postMessage({ type: 'SKIP_WAITING' });
  }
  if (typeof caches !== 'undefined') {
    const keys = await caches.keys();
    await Promise.all(keys.map(key => caches.delete(key)));
  }
  const url = new URL(location.href);
  url.searchParams.set('fresh', String(Date.now()));
  location.replace(url.toString());
}

export async function applyUpdate() {
  if (Platform.OS === 'web' && typeof location !== 'undefined') {
    await refreshInstalledWebApp();
    return;
  }
  if (Updates.isEnabled) {
    const check = await Updates.checkForUpdateAsync();
    if (check.isAvailable) await Updates.fetchUpdateAsync();
    await Updates.reloadAsync();
    return;
  }
  throw new Error('This install cannot reload itself. Close and reopen the app after the new version is published.');
}
