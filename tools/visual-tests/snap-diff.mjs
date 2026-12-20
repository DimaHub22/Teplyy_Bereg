// Сравнение двух наборов снимков: node snap-diff.mjs out/before out/after
import fs from 'node:fs';
import pixelmatch from 'pixelmatch';
import { PNG } from 'pngjs';
const [a, b] = process.argv.slice(2);
let bad = 0;
for (const f of fs.readdirSync(a).filter((x) => x.endsWith('.png'))) {
  const A = PNG.sync.read(fs.readFileSync(`${a}/${f}`)); const B = PNG.sync.read(fs.readFileSync(`${b}/${f}`));
  if (A.width !== B.width || A.height !== B.height) { console.log(`✗ ${f}: размер ${A.width}×${A.height} → ${B.width}×${B.height}`); bad++; continue; }
  const d = new PNG({ width: A.width, height: A.height });
  const n = pixelmatch(A.data, B.data, d.data, A.width, A.height, { threshold: 0.1 });
  const pct = (n / (A.width * A.height)) * 100;
  if (n) fs.writeFileSync(`${b}/${f.replace('.png', '-diff.png')}`, PNG.sync.write(d));
  console.log(`${pct < 0.01 ? '✓' : '✗'} ${f}: ${n} px (${pct.toFixed(3)}%)`);
  if (pct >= 0.01) bad++;
}
console.log(bad ? `Различаются: ${bad}` : 'Все снимки совпадают');
process.exit(bad ? 1 : 0);
