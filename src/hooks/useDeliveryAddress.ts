import { useEffect } from 'react';
import { create } from 'zustand';
import { fetchDeliveryAddress, fetchPincodePlaces, LocationDenied, uniquePlaces } from '@/services/location';

type Delivery = {
  status: 'idle' | 'loading' | 'ready' | 'denied' | 'error';
  town: string;
  pincode: string;
  places: string[];
  locate: () => Promise<void>;
  choose: (town: string) => void;
};

const useDelivery = create<Delivery>((set, get) => ({
  status: 'idle',
  town: '',
  pincode: '',
  places: [],
  async locate() {
    if (get().status === 'loading') return;
    set({ status: 'loading' });
    try {
      const place = await fetchDeliveryAddress();
      set({ town: place.town, pincode: place.pincode, places: uniquePlaces([place.town, ...place.nearby]), status: 'ready' });
      if (!place.pincode) return;
      const more = await fetchPincodePlaces(place.pincode).catch(() => []);
      if (get().pincode === place.pincode && more.length) {
        set({ places: uniquePlaces([place.town, ...more, ...place.nearby]) });
      }
    } catch (error) {
      set({ town: '', pincode: '', places: [], status: error instanceof LocationDenied ? 'denied' : 'error' });
    }
  },
  choose: town => set({ town }),
}));

export function useDeliveryAddress() {
  const { status, town, pincode, places, locate, choose } = useDelivery();
  useEffect(() => {
    if (useDelivery.getState().status === 'idle') void locate();
  }, [locate]);

  const ready = status === 'ready';
  const label = ready ? town
    : status === 'denied' ? 'Allow location'
    : status === 'error' ? 'Retry location'
    : 'Locating…';
  return { status, label, pincode: ready ? pincode : '', places: ready ? places : [], locate, choose };
}
