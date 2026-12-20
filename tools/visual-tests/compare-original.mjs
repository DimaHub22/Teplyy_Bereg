// Попиксельное сравнение копии с оригиналом teplyy-bereg.ru.
// node compare-original.mjs [BASE_URL]  → out/<page>-<w>-{orig,copy,diff}.png и out/report.md
// Оригинал за ddos-guard: при блокировке headless-браузера запустите с PW_CHANNEL=chrome.
import fs from 'node:fs';
import { chromium } from '@playwright/test';
import pixelmatch from 'pixelmatch';
import { PNG } from 'pngjs';

const BASE = process.argv[2] || process.env.BASE_URL || 'http://localhost:4000';
const ORIG = 'https://teplyy-bereg.ru';
const PAGES = ['/', '/domikivroshe', '/teploipar', '/poolbeach', '/vkusnokakdoma', '/sunnyside', '/spitomcem', '/happynewyear2027', '/booking'];
const WIDTHS = [1440, 390];
fs.mkdirSync('out', { recursive: true });

async function shoot(browser, url, w, file) {
  const ctx = await browser.newContext({ viewport: { width: w, height: 900 }, locale: 'ru-RU' });
  await ctx.addInitScript(() => { try { sessionStorage.setItem('vb-pop-ny-dismissed', '1'); sessionStorage.setItem('tb-ny-intro', '1'); } catch { /* */ } });
  const p = await ctx.newPage();
  await p.goto(url, { waitUntil: 'load', timeout: 90_000 });
  const h = await p.evaluate(() => document.body.scrollHeight);
  for (let y = 0; y < h; y += 600) { await p.evaluate((v) => window.scrollTo(0, v), y); await p.waitForTimeout(120); }
  await p.evaluate(() => window.scrollTo(0, 0)); await p.waitForTimeout(2500);
  await p.screenshot({ path: file, fullPage: true });
  await ctx.close();
  return PNG.sync.read(fs.readFileSync(file));
}

const browser = await chromium.launch({ channel: process.env.PW_CHANNEL || undefined });
const rows = [];
for (const path of PAGES) {
  for (const w of WIDTHS) {
    const name = `${path === '/' ? 'home' : path.slice(1)}-${w}`;
    const a = await shoot(browser, ORIG + path, w, `out/${name}-orig.png`);
    const b = await shoot(browser, BASE + path, w, `out/${name}-copy.png`);
    const H = Math.min(a.height, b.height);
    const crop = (img) => { const o = new PNG({ width: w, height: H }); PNG.bitblt(img, o, 0, 0, w, H, 0, 0); return o; };
    const diff = new PNG({ width: w, height: H });
    const n = pixelmatch(crop(a).data, crop(b).data, diff.data, w, H, { threshold: 0.15 });
    fs.writeFileSync(`out/${name}-diff.png`, PNG.sync.write(diff));
    const pct = ((n / (w * H)) * 100).toFixed(1);
    rows.push({ path, w, origH: a.height, copyH: b.height, diff: pct });
    console.log(path, w, `высота ${a.height}/${b.height}`, `отличается ${pct}% пикселей`);
  }
}
await browser.close();
fs.writeFileSync('out/report.md', '| Страница | Ширина | Высота ориг. | Высота копии | Отличие пикселей |\n|---|---|---|---|---|\n' +
  rows.map((r) => `| ${r.path} | ${r.w} | ${r.origH} | ${r.copyH} | ${r.diff}% |`).join('\n') + '\n');
