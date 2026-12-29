import { useEffect } from 'react';
import { create } from 'zustand';
import { fetchDeliveryAddress, LocationDenied } from '@/services/location';

type Delivery = {
  status: 'idle' | 'loading' | 'ready' | 'denied' | 'error';
  address: string;
  locate: () => Promise<void>;
};

const useDelivery = create<Delivery>((set, get) => ({
  status: 'idle',
  address: '',
  async locate() {
    if (get().status === 'loading') return;
    set({ status: 'loading' });
    try {
      set({ address: await fetchDeliveryAddress(), status: 'ready' });
    } catch (error) {
      set({ address: '', status: error instanceof LocationDenied ? 'denied' : 'error' });
    }
  },
}));

export function useDeliveryAddress() {
  const { status, address, locate } = useDelivery();
  useEffect(() => {
    if (useDelivery.getState().status === 'idle') void locate();
  }, [locate]);

  const label = status === 'ready' ? address
    : status === 'denied' ? 'Allow location'
    : status === 'error' ? 'Retry location'
    : 'Locating…';
  return { status, label, locate };
}
