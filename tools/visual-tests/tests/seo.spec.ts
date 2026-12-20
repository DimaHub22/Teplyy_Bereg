import { expect, test } from '@playwright/test';
import { PAGES } from './pages';

test.describe('SEO и разметка (HTML от сервера, без JavaScript)', () => {
  test.use({ javaScriptEnabled: false });
  const seen = { title: new Set<string>(), description: new Set<string>() };

  for (const p of PAGES) {
    test(`${p.path}: мета-теги, H1, canonical, JSON-LD`, async ({ page, request }) => {
      const res = await request.get(p.path, { maxRedirects: 0 });
      expect(res.status()).toBe(200);
      await page.goto(p.path);
      const title = await page.title();
      expect(title.length).toBeGreaterThan(10);
      expect(seen.title.has(title), `заголовок повторяется: ${title}`).toBeFalsy();
      seen.title.add(title);
      const descr = await page.locator('meta[name="description"]').getAttribute('content');
      expect(descr && descr.length).toBeGreaterThan(50);
      expect(seen.description.has(descr!)).toBeFalsy();
      seen.description.add(descr!);
      await expect(page.locator('h1')).toHaveCount(1);
      const canonical = await page.locator('link[rel="canonical"]').getAttribute('href');
      expect(canonical).toBe(`https://teplyy-bereg.ru${p.path === '/' ? '/' : p.path}`);
      for (const prop of ['og:title', 'og:description', 'og:image', 'og:url']) {
        await expect(page.locator(`meta[property="${prop}"]`)).toHaveCount(1);
      }
      await expect(page.locator('meta[name="twitter:card"]')).toHaveCount(1);
      const og = await page.locator('meta[property="og:image"]').getAttribute('content');
      const ogRes = await request.get(new URL(og!).pathname);
      expect(ogRes.status(), `OG-картинка ${og}`).toBe(200);
      expect(ogRes.headers()['content-type']).toMatch(/image\//);
      await expect(page.locator('html')).toHaveAttribute('lang', 'ru');
      for (const s of await page.locator('script[type="application/ld+json"]').allTextContents()) {
        const data = JSON.parse(s);
        expect(JSON.stringify(data)).not.toMatch(/aggregateRating|ratingValue/i); // без выдуманных рейтингов
      }
      // изображения: alt обязателен (пустой — только у декоративных), размеры заданы
      const bad = await page.$$eval('img', (imgs) => imgs.filter((i) => !i.hasAttribute('alt') || (!i.getAttribute('width') && !i.closest('noscript') && i.getAttribute('aria-hidden') !== 'true')).map((i) => i.getAttribute('src')));
      expect(bad, 'img без alt или width/height').toEqual([]);
      // кнопки и ссылки-заглушки
      expect(await page.locator('a[href="#"], a[href=""], a:not([href])').count()).toBe(0);
      expect(await page.locator('[data-todo-link], [data-todo-button]').count()).toBe(0);
    });
  }

  test('robots.txt и sitemap.xml', async ({ request }) => {
    const robots = await (await request.get('/robots.txt')).text();
    expect(robots).toContain('Sitemap: https://teplyy-bereg.ru/sitemap.xml');
    const sitemap = await (await request.get('/sitemap.xml')).text();
    for (const p of PAGES.filter((x) => x.name !== 'privacy')) expect(sitemap).toContain(`<loc>https://teplyy-bereg.ru${p.path}</loc>`);
    expect(sitemap).not.toContain('/privacy');
  });

  test('301 со старых адресов, 404 для несуществующих', async ({ request }) => {
    for (const [from, to] of [['/otdyhspitomcem', '/spitomcem'], ['/index.html', '/'], ['/page392652109.html', '/'], ['/booking/', '/booking']]) {
      const r = await request.get(from, { maxRedirects: 0 });
      expect(r.status(), from).toBe(301);
      expect(new URL(r.headers()['location'], 'http://x').pathname).toBe(to);
    }
    const nf = await request.get('/net-takoy-stranicy');
    expect(nf.status()).toBe(404);
  });

  test('заголовки безопасности', async ({ request }) => {
    const h = (await request.get('/')).headers();
    expect(h['x-content-type-options']).toBe('nosniff');
    expect(h['x-powered-by']).toBeUndefined();
    expect(h['referrer-policy']).toBeTruthy();
  });
});
