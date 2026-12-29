import { Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

function installedApp() {
  if (typeof window === 'undefined') return false;
  return window.matchMedia('(display-mode: standalone)').matches
    || window.matchMedia('(display-mode: fullscreen)').matches
    || ('standalone' in navigator && Boolean((navigator as Navigator & { standalone?: boolean }).standalone));
}

export function bottomInset(reported: number) {
  if (Platform.OS !== 'web' || typeof window === 'undefined' || reported <= 0) return reported;
  if (!installedApp()) return reported;

  // Some installed phones already shorten the window above the home indicator.
  // Adding the inset again leaves an extra empty margin under the screen.
  const reserved = Math.max(0, Math.round(window.screen.height - window.innerHeight));
  return reserved >= reported ? 0 : reported;
}

export function useBottomInset() {
  return bottomInset(useSafeAreaInsets().bottom);
}

export const bottomBarHeight = 54;

export function barLift(inset: number) {
  return Math.max(inset, 8) + 20;
}

export function useBottomBarClearance() {
  return bottomBarHeight + barLift(useBottomInset());
}
