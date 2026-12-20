// Выгружает не-Zero блоки оригинала (меню, галереи, слайдеры, HTML-блоки T1370)
// в tools/tilda-import/blocks/<page>/ для ручного переноса в Angular:
//   <rec>.html  — разметка без скриптов (для изучения)
//   <rec>.css   — стили блока
//   <rec>.js    — скрипты блока (поведение переносится на Angular, не копируется)
//   <rec>.json  — изображения блока с путями в assets (регистрируются в manifest.json)
import fs from 'node:fs';
import path from 'node:path';
import * as cheerio from 'cheerio';
import { pages } from './sections.config.mjs';
import { guard } from './guard.mjs';
guard('extract-blocks.mjs');

const SRC = path.join(import.meta.dirname, 'source');
const OUT = path.join(import.meta.dirname, 'blocks');
const MANIFEST = path.join(import.meta.dirname, 'manifest.json');
const manifest = JSON.parse(fs.readFileSync(MANIFEST, 'utf8'));

const dirs = { ...Object.fromEntries(Object.entries(pages).map(([k, v]) => [k, v.dir])), spitomcem: 'pets', happynewyear2027: 'new-year', booking: 'booking' };

function register(url, page, section) {
  url = url.trim().replace(/^http:/, 'https:').replace(/thb\.tildacdn\.com\/(tild[\w-]+)\/-\/[^/]+\/[^/]+\//, 'static.tildacdn.com/$1/');
  if (manifest.images[url]) return manifest.images[url].local;
  const ext = path.extname(new URL(url).pathname).toLowerCase();
  const keepExt = ['.svg', '.gif'].includes(ext) ? ext : '.webp';
  const n = Object.values(manifest.images).filter((i) => i.page === page && i.section === section).length + 1;
  const local = `/assets/images/${page}/${page}-${section}-${n}${keepExt}`;
  manifest.images[url] = { local, page, section };
  return local;
}

for (const [pageKey, dir] of Object.entries(dirs)) {
  const file = path.join(SRC, `${pageKey}.html`);
  if (!fs.existsSync(file)) continue;
  const $ = cheerio.load(fs.readFileSync(file, 'utf8'), { decodeEntities: false });
  fs.mkdirSync(path.join(OUT, pageKey), { recursive: true });
  for (const r of $('#allrecords > .t-rec').toArray()) {
    const $r = $(r);
    const type = $r.attr('data-record-type');
    if (type === '396' || type === '215') continue;
    const rec = $r.attr('id').slice(3);
    const css = $r.find('style').toArray().map((s) => $(s).html()).join('\n');
    const js = $r.find('script').toArray().map((s) => $(s).html()).join('\n;\n');
    const $c = $r.clone();
    $c.find('style,script').remove();
    const html = $.html($c);
    const urls = new Set();
    const re = /https?:\/\/(?:static|thb)\.tildacdn\.(?:com|net|pro)\/(?:tild|tila)[\w-]+\/[^"')\s]+/g;
    for (const m of (html + css + js).matchAll(re)) urls.add(m[0].replace(/&amp;/g, '&'));
    const section = `b${rec.slice(-4)}`;
    const images = [...urls].filter((u) => !/\/-\/resize/.test(u) || true).map((u) => ({ url: u, local: register(u, dir, section) }));
    const uniq = Object.values(Object.fromEntries(images.map((i) => [i.local, i])));
    fs.writeFileSync(path.join(OUT, pageKey, `${rec}-t${type}.html`), html.replace(/\s+/g, ' '));
    if (css) fs.writeFileSync(path.join(OUT, pageKey, `${rec}-t${type}.css`), css);
    if (js) fs.writeFileSync(path.join(OUT, pageKey, `${rec}-t${type}.js`), js);
    fs.writeFileSync(path.join(OUT, pageKey, `${rec}-t${type}.json`), JSON.stringify({ rec, type, section, images: uniq }, null, 2));
  }
  console.log(pageKey, 'ok');
}
fs.writeFileSync(MANIFEST, JSON.stringify(manifest, null, 2));
console.log('изображений в манифесте:', Object.keys(manifest.images).length);
