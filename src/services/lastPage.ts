import AsyncStorage from '@react-native-async-storage/async-storage';

const storageKey = 'fresh-spices:last-page:v1';
const kept = /^\/(login|home|shop|categories|cart|bulk|saved|account|checkout|addresses|orders)$|^\/(product|orders|legal)\/[^/?#]+$/;
const shopParams = ['q', 'category', 'collection', 'food'];

let pending: string | null = null;

export function pageHref(path: string, params: Record<string, string | string[] | undefined>) {
  if (path === '/') return '/';
  if (!kept.test(path)) return null;
  if (path !== '/shop') return path;
  const query = shopParams
    .map(name => {
      const value = params[name];
      const text = Array.isArray(value) ? value[0] : value;
      return text ? `${name}=${encodeURIComponent(text)}` : '';
    })
    .filter(Boolean)
    .join('&');
  return query ? `${path}?${query}` : path;
}

function isKept(href: string) {
  return href !== '/' && kept.test(href.split('?')[0]);
}

export async function loadLastPage() {
  try {
    const href = await AsyncStorage.getItem(storageKey);
    pending = href && isKept(href) ? href : null;
  } catch {
    pending = null;
  }
}

export function pendingLastPage() {
  return pending;
}

export function rememberPage(href: string) {
  if (pending) {
    if (href === '/') return;
    pending = null;
  }
  void AsyncStorage.setItem(storageKey, href).catch(() => {});
}
