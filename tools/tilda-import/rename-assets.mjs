// Переименовывает изображения не-Zero блоков из технических кодов (b8801) в понятные имена.
import fs from 'node:fs';
import path from 'node:path';
import { guard } from './guard.mjs';
guard('rename-assets.mjs');
const PUBLIC = path.resolve(import.meta.dirname, '../../frontend/public');
const MANIFEST = path.join(import.meta.dirname, 'manifest.json');
const manifest = JSON.parse(fs.readFileSync(MANIFEST, 'utf8'));
const map = {
  home: { b5401: 'logo', b7201: 'logo', b5101: 'logo', b8801: 'moments', b9501: 'wedding-slider', b0501: 'wedding-gallery', b6301: 'newyear-promo' },
  booking: { b6801: 'logo', b7401: 'logo', b7901: 'logo' },
  cottages: { b1801: 'gallery-1', b2301: 'gallery-2', b8301: 'gallery-3', b7101: 'gallery-4', b2101: 'gallery-5', b8601: 'gallery-6', b6001: 'gallery-7', b7901: 'gallery-8', b1491: 'divider', b1511: 'divider' },
  pool: { b5001: 'gallery', b3601: 'rental' },
  cafe: { b0701: 'gallery', b5701: 'cover' },
  pets: { b8901: 'hero', b8501: 'conditions' },
  'new-year': { b6601: 'intro', b0701: 'formats', b0901: 'packages', b0801: 'program', b1001: 'banquets', b1101: 'booking', b9901: 'package-1', b5201: 'package-2' },
};
let n = 0;
const counters = {};
for (const info of Object.values(manifest.images)) {
  const name = map[info.page]?.[info.section];
  if (!name) continue;
  const key = `${info.page}/${name}`;
  counters[key] = (counters[key] || 0) + 1;
  const ext = path.extname(info.local);
  const local = `/assets/images/${info.page}/${info.page}-${name}-${counters[key]}${ext}`;
  const from = path.join(PUBLIC, info.local), to = path.join(PUBLIC, local);
  if (fs.existsSync(from) && from !== to) fs.renameSync(from, to);
  info.local = local; info.section = name; n++;
}
fs.writeFileSync(MANIFEST, JSON.stringify(manifest, null, 2));
console.log('переименовано', n);
