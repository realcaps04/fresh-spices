import { useEffect } from 'react';
import { create } from 'zustand';
import { fetchDeliveryAddress, LocationDenied, type DeliveryPlace } from '@/services/location';

const empty: DeliveryPlace = { town: '', pincode: '' };

type Delivery = {
  status: 'idle' | 'loading' | 'ready' | 'denied' | 'error';
  place: DeliveryPlace;
  locate: () => Promise<void>;
};

const useDelivery = create<Delivery>((set, get) => ({
  status: 'idle',
  place: empty,
  async locate() {
    if (get().status === 'loading') return;
    set({ status: 'loading' });
    try {
      set({ place: await fetchDeliveryAddress(), status: 'ready' });
    } catch (error) {
      set({ place: empty, status: error instanceof LocationDenied ? 'denied' : 'error' });
    }
  },
}));

export function useDeliveryAddress() {
  const { status, place, locate } = useDelivery();
  useEffect(() => {
    if (useDelivery.getState().status === 'idle') void locate();
  }, [locate]);

  const label = status === 'ready' ? place.town
    : status === 'denied' ? 'Allow location'
    : status === 'error' ? 'Retry location'
    : 'Locating…';
  const pincode = status === 'ready' ? place.pincode : '';
  return { status, label, pincode, locate };
}
