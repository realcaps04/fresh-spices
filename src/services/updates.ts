import { Platform } from 'react-native';
import * as Updates from 'expo-updates';
import { currentRelease, updateSources } from '@/constants/release';

export type RemoteRelease = { release: number; version: string };

async function readRelease(url: string): Promise<RemoteRelease | null> {
  try {
    const response = await fetch(`${url}${url.includes('?') ? '&' : '?'}t=${Date.now()}`, {
      cache: 'no-store',
      headers: { Accept: 'application/json' },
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

  for (const url of urls) {
    const remote = await readRelease(url);
    if (remote && remote.release > currentRelease) return remote;
  }
  return null;
}

export async function applyUpdate() {
  if (Platform.OS === 'web' && typeof location !== 'undefined') {
    location.reload();
    return;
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
