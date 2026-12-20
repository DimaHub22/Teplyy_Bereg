import { expect, test } from './fixtures';
import { PAGES } from './pages';

// Регрессионные снимки первого экрана (эталоны: tests/visual.spec.ts-snapshots, обновить: npm run test:update)
for (const w of [1440, 390]) {
  for (const p of PAGES) {
    test(`${p.path} — первый экран ${w}px`, async ({ page }) => {
      await page.addInitScript(() => { try { sessionStorage.setItem('vb-pop-ny-dismissed', '1'); sessionStorage.setItem('tb-ny-intro', '1'); } catch { /* */ } });
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.setViewportSize({ width: w, height: 900 });
      await page.goto(p.path, { waitUntil: 'load' });
      await page.waitForTimeout(1500);
      await expect(page).toHaveScreenshot(`${p.name}-${w}.png`, {
        mask: [page.locator('iframe, video, tb-bnovo-search, tb-bnovo-module, tb-yandex-map, tb-cookie-banner')],
      });
    });
  }
}
