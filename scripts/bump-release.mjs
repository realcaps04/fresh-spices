import { readFile, writeFile } from 'node:fs/promises';

const file = 'public/version.json';
const current = JSON.parse(await readFile(file, 'utf8'));
const release = Number(current.release) + 1;
const [major, minor, patch] = String(current.version).split('.').map(Number);
const version = `${major}.${minor}.${patch + 1}`;

await writeFile(file, `${JSON.stringify({ release, version }, null, 2)}\n`);

const app = JSON.parse(await readFile('app.json', 'utf8'));
app.expo.version = version;
app.expo.android.versionCode = release;
await writeFile('app.json', `${JSON.stringify(app, null, 2)}\n`);

const constants = await readFile('src/constants/release.ts', 'utf8');
await writeFile('src/constants/release.ts', constants
  .replace(/currentRelease = \d+/, `currentRelease = ${release}`)
  .replace(/currentVersion = '[^']+'/, `currentVersion = '${version}'`));

console.log(`Release ${release} (${version}). Commit and push so installed apps show the update popup.`);
