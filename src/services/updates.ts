import { Platform } from 'react-native';
import * as Updates from 'expo-updates';
import { currentBuildId, currentRelease, currentVersion, updateSources } from '@/constants/release';

export type RemoteRelease = { release: number; version: string; buildId?: string };

const seenKey = 'fresh-spices:seen-release';

function bundleRelease(): RemoteRelease {
  return {
    release: currentRelease,
    version: currentVersion,
    buildId: currentBuildId || undefined,
  };
}

function readSeenRelease(): RemoteRelease | null {
  try {
    const raw = localStorage.getItem(seenKey);
    if (!raw) return null;
    const data = JSON.parse(raw) as Partial<RemoteRelease>;
    return typeof data.release === 'number' && typeof data.version === 'string'
      ? { release: data.release, version: data.version, buildId: typeof data.buildId === 'string' ? data.buildId : undefined }
      : null;
  } catch {
    return null;
  }
}

export function rememberRelease(release: RemoteRelease) {
  try {
    localStorage.setItem(seenKey, JSON.stringify({
      release: release.release,
      version: release.version,
      buildId: release.buildId,
    }));
  } catch {
    // Private browsing can block storage. The next open can check again.
  }
}

function isNewer(remote: RemoteRelease, baseline: RemoteRelease) {
  if (remote.release > baseline.release) return true;
  if (remote.release < baseline.release) return false;
  return Boolean(remote.buildId && baseline.buildId && remote.buildId !== baseline.buildId);
}

function asRelease(value: unknown) {
  const release = typeof value === 'number' ? value : typeof value === 'string' ? Number(value) : NaN;
  return Number.isFinite(release) ? release : null;
}

async function readRelease(url: string): Promise<RemoteRelease | null> {
  try {
    const response = await fetch(`${url}${url.includes('?') ? '&' : '?'}t=${Date.now()}`, {
      cache: 'no-store',
      headers: { Accept: 'application/json', 'Cache-Control': 'no-cache' },
    });
    if (!response.ok) return null;
    const data = await response.json() as Partial<RemoteRelease> & { release?: unknown };
    const release = asRelease(data.release);
    return release !== null && typeof data.version === 'string'
      ? { release, version: data.version, buildId: typeof data.buildId === 'string' ? data.buildId : undefined }
      : null;
  } catch {
    return null;
  }
}

async function newestRemote(): Promise<RemoteRelease | null> {
  const urls = Platform.OS === 'web' && typeof location !== 'undefined'
    ? [`${location.origin}/version.json`, ...updateSources]
    : updateSources;

  let newest: RemoteRelease | null = null;
  for (const url of urls) {
    const remote = await readRelease(url);
    if (!remote) continue;
    if (!newest || remote.release > newest.release || (remote.release === newest.release && remote.buildId && remote.buildId !== newest.buildId)) {
      newest = remote;
    }
  }
  return newest;
}

export async function findNewerRelease(): Promise<RemoteRelease | null> {
  const remote = await newestRemote();
  if (!remote) return null;

  const bundle = bundleRelease();
  if (isNewer(remote, bundle)) return remote;

  if (Platform.OS !== 'web') return null;

  const seen = readSeenRelease();
  if (seen) return isNewer(remote, seen) ? remote : null;

  // A phone can download the new files before this check runs. Keep the popup
  // until this phone confirms the published release.
  if (await returningPhone()) return remote;

  rememberRelease(remote);
  return null;
}

export function installedVersion() {
  if (Platform.OS !== 'web') return currentVersion;
  return readSeenRelease()?.version ?? 'an earlier version';
}

function openedOnMobile() {
  if (typeof navigator === 'undefined' || typeof window === 'undefined') return false;
  const standalone = window.matchMedia('(display-mode: standalone)').matches
    || window.matchMedia('(display-mode: fullscreen)').matches
    || Boolean((navigator as Navigator & { standalone?: boolean }).standalone);
  return standalone || /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
}

async function returningPhone() {
  if (!openedOnMobile()) return false;
  const standalone = window.matchMedia('(display-mode: standalone)').matches
    || window.matchMedia('(display-mode: fullscreen)').matches
    || Boolean((navigator as Navigator & { standalone?: boolean }).standalone);
  if (standalone) return true;
  if (typeof navigator !== 'undefined' && navigator.serviceWorker?.controller) return true;
  try {
    return Boolean(localStorage.getItem('fresh-spices:bag:v1'));
  } catch {
    return false;
  }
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
