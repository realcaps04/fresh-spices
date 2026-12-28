// node scripts/assets.mjs <directory containing the three source photographs>
import sharp from 'sharp';
import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';

const source = process.argv[2];
await mkdir('assets/products', { recursive: true });
const names = ['cardamom', 'pepper', 'cloves', 'cinnamon', 'white', 'nutmeg',
  'mace', 'turmeric', 'ginger', 'collection', 'cracked', 'bold'];
for (const [file, suffix] of [['spices-grid', ''], ['spice-detail', '-detail']]) {
  const sheet = sharp(join(source, `${file}.jpg`));
  const { width, height } = await sheet.metadata();
  const size = Math.floor(Math.min(width / 3, height / 4)) - 12;
  for (const [index, name] of names.entries()) {
    const left = Math.round((index % 3 + 0.5) * width / 3 - size / 2);
    const top = Math.round((Math.floor(index / 3) + 0.5) * height / 4 - size / 2);
    await sheet.clone().extract({ left, top, width: size, height: size })
      .resize(540).sharpen({ sigma: 1 }).webp({ quality: 90 })
      .toFile(`assets/products/${name}${suffix}.webp`);
  }
}
await sharp(join(source, 'idukki-banner.jpg')).webp({ quality: 90 }).toFile('assets/hero.webp');

for (const name of ['icon', 'foreground', 'mark']) {
  const ink = name === 'mark' ? '#24452F' : '#F5F0E6';
  const gold = name === 'mark' ? '#C58B48' : '#E4B370';
  const svg = `<svg width="1024" height="1024" viewBox="${name === 'mark' ? '16 13 76 76' : '-8 -10 120 120'}" xmlns="http://www.w3.org/2000/svg">
    ${name === 'icon' ? '<rect x="-8" y="-10" width="120" height="120" fill="#24452F"/>' : ''}
    <path fill="${ink}" d="M48 57 Q28 30 80 17 Q78 54 53 57 Q61 38 70 30 Q55 40 48 57 M43 68 Q19 67 21 34 Q46 42 46 63 L30 46Z"/>
    <path fill="${gold}" d="M49 73 Q56 49 86 56 Q76 80 53 77 Q61 70 75 63 Q60 66 49 73"/>
    <path d="M40 84 Q43 67 51 53" stroke="${ink}" fill="none" stroke-width="4" stroke-linecap="round"/>
    <circle fill="${gold}" cx="33" cy="26" r="5"/>
  </svg>`;
  await sharp(Buffer.from(svg)).resize(name === 'mark' ? 240 : 1024).png().toFile(`assets/${name}.png`);
}
