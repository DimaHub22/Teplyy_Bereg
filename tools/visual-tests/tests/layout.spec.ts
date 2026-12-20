import { expect, test } from './fixtures';
import { IGNORED_CONSOLE, PAGES, WIDTHS } from './pages';

test.describe('Адаптивность: нет горизонтальной прокрутки', () => {
  for (const p of PAGES) {
    test(`${p.path}`, async ({ page }) => {
      test.setTimeout(300_000);
      const errors: string[] = [];
      page.on('pageerror', (e) => errors.push(e.message));
      page.on('console', (m) => { if (m.type() === 'error' && !IGNORED_CONSOLE.some((r) => r.test(m.text()))) errors.push(m.text()); });
      for (const w of WIDTHS) {
        await page.setViewportSize({ width: w, height: 900 });
        await page.goto(p.path, { waitUntil: 'domcontentloaded' });
        await page.waitForTimeout(800);
        const sw = await page.evaluate(() => document.documentElement.scrollWidth);
        expect(sw, `${p.path} @${w}px: scrollWidth ${sw}`).toBeLessThanOrEqual(w);
      }
      expect(errors, 'ошибки в консоли').toEqual([]);
    });
  }
});

test.describe('Навигация', () => {
  for (const p of PAGES) {
    test(`${p.path}: якорные ссылки ведут на существующие блоки`, async ({ page }) => {
      await page.goto(p.path, { waitUntil: 'load' });
      const missing = await page.$$eval('a[href*="#"]', (links, path) => links
        .map((a) => new URL((a as HTMLAnchorElement).href))
        .filter((u) => u.origin === location.origin && u.pathname === path && u.hash.length > 1)
        .map((u) => decodeURIComponent(u.hash.slice(1)))
        .filter((id) => !document.getElementById(id)), p.path);
      expect([...new Set(missing)]).toEqual([]);
    });
  }

  test('внутренние ссылки открываются без 404', async ({ page, request }) => {
    const all = new Set<string>();
    for (const p of PAGES) {
      await page.goto(p.path, { waitUntil: 'load' });
      for (const h of await page.$$eval('a[href^="/"]', (l) => l.map((a) => (a as HTMLAnchorElement).pathname))) all.add(h);
    }
    for (const h of all) {
      const r = await request.get(h);
      expect(r.status(), h).toBe(200);
    }
  });
});
