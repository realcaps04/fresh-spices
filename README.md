# Fresh Spices

Premium spice shopping app for Idukki, Kerala.

This repository is a React Native + Expo frontend preview. Catalog, cart and checkout use local sample data. Payment processing is disabled. Demo orders are labelled and are not live purchases. The Google button is a sample only and does not sign in with Google.

## Laptop preview

```bash
npm install
npm run dev
```

Open `http://localhost:8081`.

## Phone preview with Expo Go

1. Install Expo Go from the Play Store.
2. On the laptop, run `npx expo start`.
3. Scan the QR code with Expo Go. The phone and laptop must be on the same network.

## Phone preview on Vercel

GitHub stores the code. It does not install the app.

1. Import `realcaps04/fresh-spices` in Vercel.
2. Use the included `vercel.json` settings. The build command is `npx expo export --platform web` and the output folder is `dist`.
3. Open the Vercel URL in the phone browser.

A native Android install needs a later app build. This preview is not a Play Store release.

## Updates on an installed phone app

Each new push must raise the release number, or the installed app will not know an update exists.

```bash
npm run release
git add public/version.json app.json src/constants/release.ts
git commit -m "Release a new app version"
git push
```

When the installed app opens, or comes back to the foreground, it checks `public/version.json`. If the published release is newer, the app shows an update popup.

## Checks

```bash
npm run typecheck
npm test
```
