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

export type DeliveryPlace = { town: string; pincode: string; nearby: string[] };

export function uniquePlaces(names: (string | null | undefined)[]) {
  const seen = new Set<string>();
  return names.map(name => name?.trim() ?? '').filter(name => {
    const key = name.toLowerCase();
    if (!name || seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

const first = (...parts: (string | null | undefined)[]) => parts.map(part => part?.trim() ?? '').find(Boolean) ?? '';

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

async function osmAddress({ latitude, longitude }: Point): Promise<DeliveryPlace> {
  const { address: a = {} } = await getJson<{ address?: Record<string, string> }>(
    `https://nominatim.openstreetmap.org/reverse?format=jsonv2&zoom=17&accept-language=en&lat=${latitude}&lon=${longitude}`,
  );
  return {
    town: first(a.town, a.city, a.municipality, a.village, a.hamlet, a.suburb, a.county, a.state_district, a.state),
    pincode: first(a.postcode),
    nearby: uniquePlaces([a.suburb, a.village, a.hamlet, a.neighbourhood, a.quarter]),
  };
}

async function cityAddress({ latitude, longitude }: Point): Promise<DeliveryPlace> {
  const a = await getJson<{ locality?: string; city?: string; principalSubdivision?: string; postcode?: string }>(
    `https://api.bigdatacloud.net/data/reverse-geocode-client?localityLanguage=en&latitude=${latitude}&longitude=${longitude}`,
  );
  return { town: first(a.city, a.locality, a.principalSubdivision), pincode: first(a.postcode),
    nearby: uniquePlaces([a.locality]) };
}

async function nativeAddress(point: Point): Promise<DeliveryPlace> {
  const [a] = await Location.reverseGeocodeAsync(point);
  return { town: first(a?.city, a?.district, a?.subregion, a?.region), pincode: first(a?.postalCode),
    nearby: uniquePlaces([a?.district]) };
}

export async function fetchDeliveryAddress(): Promise<DeliveryPlace> {
  const web = Platform.OS === 'web';
  const point = web ? await webPoint() : await nativePoint();
  const lookups = web ? [osmAddress, cityAddress] : [nativeAddress, osmAddress, cityAddress];
  const place: DeliveryPlace = { town: '', pincode: '', nearby: [] };
  for (const lookup of lookups) {
    const found = await lookup(point).catch(() => null);
    if (!found) continue;
    if (!place.town) place.nearby = found.nearby;
    place.town ||= found.town;
    place.pincode ||= found.pincode;
    if (place.town && place.pincode) break;
  }
  if (!place.town) throw new Error('Address not found');
  return place;
}

export async function fetchPincodePlaces(pincode: string) {
  if (!/^\d{6}$/.test(pincode)) return [];
  const [result] = await getJson<{ PostOffice?: { Name?: string }[] | null }[]>(
    `https://api.postalpincode.in/pincode/${pincode}`,
  );
  return uniquePlaces((result?.PostOffice ?? []).map(office => office.Name));
}
