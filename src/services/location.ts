import * as Location from 'expo-location';
import { Platform } from 'react-native';

type Point = { latitude: number; longitude: number };

export class LocationDenied extends Error {}

function webPoint() {
  return new Promise<Point>((resolve, reject) => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      reject(new Error('Location is not available'));
      return;
    }
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => resolve({ latitude: coords.latitude, longitude: coords.longitude }),
      error => reject(error.code === error.PERMISSION_DENIED ? new LocationDenied() : new Error(error.message)),
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 60000 },
    );
  });
}

async function nativePoint(): Promise<Point> {
  const permission = await Location.requestForegroundPermissionsAsync();
  if (!permission.granted) throw new LocationDenied();
  const position = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.High })
    .catch(async error => {
      const last = await Location.getLastKnownPositionAsync();
      if (last) return last;
      throw error;
    });
  return { latitude: position.coords.latitude, longitude: position.coords.longitude };
}

function join(...parts: (string | null | undefined)[]) {
  const seen = new Set<string>();
  return parts
    .map(part => part?.trim() ?? '')
    .filter(part => part && !seen.has(part.toLowerCase()) && seen.add(part.toLowerCase()))
    .slice(0, 2)
    .join(', ');
}

async function getJson<T>(url: string): Promise<T> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 10000);
  try {
    const response = await fetch(url, { signal: controller.signal });
    if (!response.ok) throw new Error(`Address lookup failed: ${response.status}`);
    return await response.json() as T;
  } finally {
    clearTimeout(timer);
  }
}

async function osmAddress({ latitude, longitude }: Point) {
  const { address: a = {} } = await getJson<{ address?: Record<string, string> }>(
    `https://nominatim.openstreetmap.org/reverse?format=jsonv2&zoom=17&accept-language=en&lat=${latitude}&lon=${longitude}`,
  );
  const area = a.neighbourhood || a.suburb || a.quarter || a.road || a.village || a.hamlet;
  const city = a.city || a.town || a.municipality || a.village || a.state_district || a.county;
  return join(area, city, a.state);
}

async function cityAddress({ latitude, longitude }: Point) {
  const a = await getJson<{ locality?: string; city?: string; principalSubdivision?: string }>(
    `https://api.bigdatacloud.net/data/reverse-geocode-client?localityLanguage=en&latitude=${latitude}&longitude=${longitude}`,
  );
  return join(a.locality, a.city, a.principalSubdivision);
}

async function nativeAddress(point: Point) {
  const [a] = await Location.reverseGeocodeAsync(point);
  if (!a) return '';
  return join(a.district || a.street, a.city || a.subregion, a.region);
}

export async function fetchDeliveryAddress() {
  const web = Platform.OS === 'web';
  const point = web ? await webPoint() : await nativePoint();
  const lookups = web ? [osmAddress, cityAddress] : [nativeAddress, osmAddress, cityAddress];
  for (const lookup of lookups) {
    const address = await lookup(point).catch(() => '');
    if (address) return address;
  }
  throw new Error('Address not found');
}
