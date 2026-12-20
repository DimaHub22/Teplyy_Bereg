// Картинки для соцсетей (Open Graph) 1200×630 из фотографий страниц. node make-og.mjs
import sharp from 'sharp';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { guard } from './guard.mjs';
guard('make-og.mjs');
const pub = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../frontend/public/assets');
const SRC = {
  home: 'images/home/home-hero-poster-1920.webp', cottages: 'images/cottages/cottages-gallery-1-1.webp',
  bath: 'images/bath/bath-hero-2.webp', pool: 'images/pool/pool-hero-1.webp', cafe: 'images/cafe/cafe-gallery-1.webp',
  yacht: 'images/yacht-club/yacht-club-features-1.webp', pets: 'images/pets/pets-hero-1.webp', newyear: 'images/new-year/new-year-intro-1.webp',
};
for (const [name, src] of Object.entries(SRC)) {
  const out = path.join(pub, 'og', `${name}.jpg`);
  await sharp(path.join(pub, src)).resize(1200, 630, { fit: 'cover', position: sharp.strategy.attention }).jpeg({ quality: 82, mozjpeg: true }).toFile(out);
  console.log(name, '→', path.relative(pub, out));
}
