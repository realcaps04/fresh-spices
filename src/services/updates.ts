import { Platform } from 'react-native';
import * as Updates from 'expo-updates';
import { currentBuildId, currentRelease, updateSources } from '@/constants/release';

export type RemoteRelease = { release: number; version: string; buildId?: string };

function isNewer(remote: RemoteRelease) {
  if (remote.release > currentRelease) return true;
  return Boolean(remote.buildId && currentBuildId && remote.buildId !== currentBuildId);
}

async function readRelease(url: string): Promise<RemoteRelease | null> {
  try {
    const response = await fetch(`${url}${url.includes('?') ? '&' : '?'}t=${Date.now()}`, {
      cache: 'no-store',
      headers: { Accept: 'application/json', 'Cache-Control': 'no-cache' },
    });
    if (!response.ok) return null;
    const data = await response.json() as Partial<RemoteRelease>;
    return typeof data.release === 'number' && typeof data.version === 'string'
      ? { release: data.release, version: data.version, buildId: typeof data.buildId === 'string' ? data.buildId : undefined }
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
    if (remote && isNewer(remote) && (!newest || remote.release > newest.release || (remote.release === newest.release && remote.buildId !== newest.buildId))) {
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
