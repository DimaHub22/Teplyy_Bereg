// Полностраничные снимки всех страниц для проверки рефакторинга «до / после».
//   BASE_URL=http://localhost:4300 PW_CHANNEL=chrome node snap.mjs out/before
//   BASE_URL=... node snap.mjs out/after && node snap-diff.mjs out/before out/after
import fs from 'node:fs';
import { chromium } from '@playwright/test';

const BASE = process.env.BASE_URL || 'http://localhost:4000';
const dir = process.argv[2] || 'out/snap';
const PAGES = ['/', '/domikivroshe', '/teploipar', '/poolbeach', '/vkusnokakdoma', '/sunnyside', '/spitomcem', '/happynewyear2027', '/booking', '/privacy'];
const WIDTHS = [1440, 960, 390];
fs.mkdirSync(dir, { recursive: true });

async function shoot(path, w, file) {
  // отдельный браузер на каждый снимок: Chrome падает на длинных полностраничных снимках после нескольких подряд
  const browser = await chromium.launch({ channel: process.env.PW_CHANNEL || undefined });
  try {
    const ctx = await browser.newContext({ viewport: { width: w, height: 900 }, reducedMotion: 'reduce', locale: 'ru-RU', timezoneId: 'Europe/Moscow' });
    await ctx.addInitScript(() => { try { sessionStorage.setItem('vb-pop-ny-dismissed', '1'); sessionStorage.setItem('tb-ny-intro', '1'); localStorage.setItem('tb-cookie-consent', 'necessary'); } catch { /* */ } });
    const p = await ctx.newPage();
    await p.goto(BASE + path, { waitUntil: 'load', timeout: 90_000 });
    await p.addStyleTag({ content: 'iframe,video{visibility:hidden!important} *{caret-color:transparent!important}' });
    const h = await p.evaluate(() => document.body.scrollHeight);
    for (let y = 0; y < h; y += 700) { await p.evaluate((v) => window.scrollTo(0, v), y); await p.waitForTimeout(80); }
    // Chrome падает на полностраничном снимке длинных страниц с большим числом картинок, поэтому снимаем экраны подряд
    const step = 900; let i = 0;
    for (let y = 0; y < h; y += step, i++) {
      await p.evaluate((v) => window.scrollTo(0, v), y);
      await p.waitForTimeout(250);
      await p.screenshot({ path: `${file}-${String(i).padStart(2, '0')}.png`, timeout: 30_000 });
    }
  } finally { await browser.close(); }
}

for (const w of WIDTHS) {
  for (const path of PAGES) {
    const name = `${path === '/' ? 'home' : path.slice(1)}-${w}`;
    for (let attempt = 1; attempt <= 3; attempt++) {
      try { await shoot(path, w, `${dir}/${name}`); console.log('snap', name); break; }
      catch (e) { console.log(`повтор ${attempt} для ${name}: ${String(e.message).split('\n')[0]}`); if (attempt === 3) throw e; }
    }
  }
}
