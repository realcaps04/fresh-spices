export const legalPages = {
  about: {
    title: 'About Fresh Spices',
    body: [
      'Fresh Spices is a spice shop built around the highland produce of Idukki, Kerala.',
      'The brand promise is simple: Authentic Idukki Spices. Naturally Fresh.',
      'This build is a frontend preview. Catalog prices, stock and order history are sample data for design and testing.',
    ],
  },
  privacy: {
    title: 'Privacy Policy',
    body: [
      'This preview stores cart and saved-item choices on the device only. Checkout contact details stay in the current session and are not sent to a server.',
      'With your permission, the app reads your current location to show a delivery address. On the web, those coordinates are sent to OpenStreetMap Nominatim, or BigDataCloud as a backup, to look up the address. The resulting PIN code is sent to the India Post PIN code lookup to list nearby place names. The app does not store your location.',
      'The app does not request contacts, SMS, call logs, camera or microphone access.',
      'A production privacy policy will be published before a public store listing.',
    ],
  },
  terms: {
    title: 'Terms and Conditions',
    body: [
      'This application is a shopping preview. It cannot place a real order or take payment.',
      'Sample prices are in Indian Rupees and may change when a live catalog is connected.',
      'Do not treat demo order history as a record of a purchase.',
    ],
  },
  support: {
    title: 'Customer support',
    body: [
      'Live support channels will be published with the store listing.',
      'For this preview, use the shopping flows to review layout, search, cart and checkout screens.',
      'No message is sent from this screen.',
    ],
  },
  deletion: {
    title: 'Delete account and local data',
    body: [
      'This preview has no customer account on a server.',
      'You can clear the cart and saved items stored on this device. Checkout details entered during the session are discarded when you leave the screen.',
      'A production deletion request flow will be added with real accounts.',
    ],
  },
} as const;

export type LegalKey = keyof typeof legalPages;
