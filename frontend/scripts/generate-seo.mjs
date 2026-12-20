// Генерация public/sitemap.xml и public/robots.txt из src/app/core/config/pages.config.ts.
// Запускается автоматически перед сборкой (npm run build). Адрес сайта: SITE_URL или environment.ts.
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const cfg = fs.readFileSync(path.join(root, 'src/app/core/config/pages.config.ts'), 'utf8');
const env = fs.readFileSync(path.join(root, 'src/environments/environment.ts'), 'utf8');
const site = (process.env.SITE_URL || env.match(/siteUrl:\s*'([^']+)'/)[1]).replace(/\/$/, '');
const today = new Date().toISOString().slice(0, 10);

// Блоки страниц: «ключ: { path: '...', ... sitemap: true, changefreq: '...', priority: N }»
const pages = [];
for (const m of cfg.matchAll(/\n  (\w+): \{([\s\S]*?)\n  \},/g)) {
  const body = m[2];
  const p = body.match(/path: '([^']+)'/)?.[1];
  if (!p || !/sitemap: true/.test(body)) continue;
  pages.push({ path: p, changefreq: body.match(/changefreq: '(\w+)'/)?.[1] ?? 'monthly', priority: body.match(/priority: ([\d.]+)/)?.[1] ?? '0.5' });
}
if (!pages.length) throw new Error('В pages.config.ts не найдено страниц для sitemap');

const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pages.map((p) => `  <url>
    <loc>${site}${p.path === '/' ? '/' : p.path}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>${p.changefreq}</changefreq>
    <priority>${p.priority}</priority>
  </url>`).join('\n')}
</urlset>
`;
const robots = `User-agent: *
Allow: /
Disallow: /api/
Disallow: /*?utm_
Disallow: /*?yclid=
Disallow: /*?gclid=

User-agent: Yandex
Allow: /
Disallow: /api/
Clean-param: utm_source&utm_medium&utm_campaign&utm_term&utm_content&yclid&gclid&fbclid /

Sitemap: ${site}/sitemap.xml
`;
fs.writeFileSync(path.join(root, 'public/sitemap.xml'), xml);
fs.writeFileSync(path.join(root, 'public/robots.txt'), robots);
console.log(`sitemap.xml: ${pages.length} страниц (${site}); robots.txt обновлён`);
