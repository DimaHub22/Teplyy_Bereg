// Загружает оригинальные изображения из manifest.json и оптимизирует их:
// JPG/PNG -> WebP (качество 82, не шире 2560px), SVG/GIF копируются как есть.
// Записывает фактические размеры в manifest (width/height) для атрибутов <img>.
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import { guard } from './guard.mjs';
guard('download-assets.mjs');

const ROOT = path.resolve(import.meta.dirname, '../..');
const PUBLIC = path.join(ROOT, 'frontend/public');
const MANIFEST = path.join(import.meta.dirname, 'manifest.json');
const manifest = JSON.parse(fs.readFileSync(MANIFEST, 'utf8'));
const UA = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36';
const MAX_W = Number(process.env.MAX_W || 2560);

const entries = Object.entries(manifest.images);
let done = 0, failed = 0;
async function one([url, info]) {
  const out = path.join(PUBLIC, info.local);
  if (fs.existsSync(out) && info.width) { done++; return; }
  fs.mkdirSync(path.dirname(out), { recursive: true });
  try {
    const res = await fetch(url, { headers: { 'User-Agent': UA } });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const buf = Buffer.from(await res.arrayBuffer());
    info.bytesOriginal = buf.length;
    if (/\.(svg|gif)$/.test(out)) {
      fs.writeFileSync(out, buf);
      if (out.endsWith('.gif')) { const m = await sharp(buf).metadata(); info.width = m.width; info.height = m.height; }
    } else {
      const img = sharp(buf, { animated: false }).rotate();
      const m = await img.metadata();
      const pipeline = m.width > MAX_W ? img.resize({ width: MAX_W }) : img;
      const r = await pipeline.webp({ quality: 82, effort: 5 }).toFile(out);
      info.width = r.width; info.height = r.height; info.bytes = r.size;
    }
    done++;
  } catch (e) {
    failed++;
    console.error('FAIL', url, e.message);
  }
}
const queue = [...entries];
await Promise.all(Array.from({ length: 6 }, async () => { while (queue.length) await one(queue.shift()); }));
fs.writeFileSync(MANIFEST, JSON.stringify(manifest, null, 2));
console.log(`готово ${done}, ошибок ${failed}, всего ${entries.length}`);
