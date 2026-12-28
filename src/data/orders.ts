export type DemoStatus = 'Packed' | 'In transit' | 'Delivered';

export type DemoOrder = {
  id: string;
  placedOn: string;
  status: DemoStatus;
  items: { name: string; grams: number; quantity: number; price: number }[];
  timeline: { title: string; detail: string; done: boolean }[];
};

// Clearly labelled demo history. These are not live customer orders.
export const demoOrders: DemoOrder[] = [
  {
    id: 'DEMO-1048',
    placedOn: '18 Dec 2026',
    status: 'In transit',
    items: [
      { name: 'Green Cardamom', grams: 100, quantity: 1, price: 349 },
      { name: 'Black Pepper', grams: 250, quantity: 1, price: 299 },
    ],
    timeline: [
      { title: 'Demo order created', detail: 'Sample history for the order screens.', done: true },
      { title: 'Packed', detail: 'Illustrative packing step.', done: true },
      { title: 'In transit', detail: 'Illustrative delivery step.', done: true },
      { title: 'Delivered', detail: 'Not a live shipment.', done: false },
    ],
  },
  {
    id: 'DEMO-1031',
    placedOn: '02 Dec 2026',
    status: 'Delivered',
    items: [{ name: 'Turmeric Powder', grams: 500, quantity: 2, price: 350 }],
    timeline: [
      { title: 'Demo order created', detail: 'Sample history for the order screens.', done: true },
      { title: 'Packed', detail: 'Illustrative packing step.', done: true },
      { title: 'In transit', detail: 'Illustrative delivery step.', done: true },
      { title: 'Delivered', detail: 'Sample delivered status only.', done: true },
    ],
  },
];
