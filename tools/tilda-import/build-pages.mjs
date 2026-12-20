// Сборка внутренних страниц: компонент страницы с блоками в порядке оригинала.
// Zero-блоки берутся из out-<page>.json (convert.mjs), кастомные HTML-блоки — из vibe.config.mjs
// (convert-vibe.mjs), галереи T2911 и фото-разделители T160 — из исходного HTML,
// остальные стандартные блоки Tilda — из реестра вручную написанных компонентов (custom ниже).
// Запуск: node build-pages.mjs
import fs from 'node:fs';
import path from 'node:path';
import * as cheerio from 'cheerio';
import { vibe } from './vibe.config.mjs';
import { localImage, pascal, manifest, MANIFEST, FRONT, SRC } from './convert.mjs';
import { guard } from './guard.mjs';
guard('build-pages.mjs');

const PAGES = {
  domikivroshe: { dir: 'cottages', key: 'cottages', gallery: (i) => GALLERY_LABELS.cottages[i] },
  teploipar: { dir: 'bath', key: 'bath' },
  poolbeach: { dir: 'pool', key: 'pool', gallery: () => 'Открытый бассейн «Тёплый берег»' },
  vkusnokakdoma: { dir: 'cafe', key: 'cafe', gallery: () => 'Семейное кафе «Вкусно как дома»' },
  sunnyside: { dir: 'yacht-club', key: 'yacht' },
  spitomcem: { dir: 'pets', key: 'pets' },
  happynewyear2027: { dir: 'new-year', key: 'newyear' },
  booking: { dir: 'booking', key: 'booking' },
};
const GALLERY_LABELS = {
  cottages: ['Домик «Счастье» №1', 'Домик «Свет» №2', 'Домик «Рассвет» №3', 'Домик «Полёт» №4', 'Домик «Песня» №5', 'Домик «Сказка» №6', 'Домик «Душа» №7', 'Домик «Тепло» №8'],
};
// Стандартные блоки Tilda, перенесённые вручную: rec → [класс, путь от папки страницы, селектор, атрибуты]
const custom = {
  '4364668001': ['SideMenuComponent', '../../layout/side-menu/side-menu.component', 'tb-side-menu', '[items]="menu" [theme]="menuTheme" [button]="menuButton"'],
  '4348487901': ['SideMenuComponent', '../../layout/side-menu/side-menu.component', 'tb-side-menu', '[items]="menu" [theme]="menuTheme" title="ВКУСНО КАК ДОМА"'],
  '4365356901': ['PoolStatsComponent', './blocks/stats/stats.component', 'tb-pool-stats', ''],
  '4354289301': ['CafeContactsComponent', './blocks/contacts/contacts.component', 'tb-cafe-contacts', ''],
  '4119758501': ['YachtHeaderComponent', './blocks/header/header.component', 'tb-yacht-header', ''],
  '4119758701': ['YachtCoverComponent', './blocks/cover/cover.component', 'tb-yacht-cover', ''],
  '4121616701': ['YachtFeaturesComponent', './blocks/features/features.component', 'tb-yacht-features', ''],
  '4121865101': ['YachtCtaComponent', './blocks/cta/cta.component', 'tb-yacht-cta', 'title="Забронировать место" label="ПОДОБРАТЬ СВОБОДНОЕ МЕСТО" theme="light"'],
  '4122811401': ['YachtCtaComponent', './blocks/cta/cta.component', 'tb-yacht-cta', 'label="ПОДОБРАТЬ МЕСТО ДЛЯ СУДНА" theme="dark"'],
  '4119761301': ['YachtContactsComponent', './blocks/contacts/contacts.component', 'tb-yacht-contacts', ''],
  '4119761601': ['YachtFooterComponent', './blocks/footer/footer.component', 'tb-yacht-footer', ''],
  '4160856801': ['SiteHeaderComponent', '../../layout/header/site-header.component', 'tb-site-header', '[solid]="true"'],
  '4160315501': ['BookingModuleComponent', './blocks/module/module.component', 'tb-booking-module', ''],
};
const SKIP = new Set(['360', '270']);
// дубли шапки для других разрешений (T2083 планшет, T2432 мобильная) — заменены одной адаптивной шапкой
const SKIP_REC = new Set(['4160857401', '4160857901']);

for (const [pageKey, cfg] of Object.entries(PAGES)) {
  const $ = cheerio.load(fs.readFileSync(path.join(SRC, `${pageKey}.html`), 'utf8'), { decodeEntities: false });
  const outJson = path.join(import.meta.dirname, `out-${pageKey}.json`);
  const zero = Object.fromEntries((fs.existsSync(outJson) ? JSON.parse(fs.readFileSync(outJson, 'utf8')) : []).filter((x) => x.cname).map((x) => [x.rec, x]));
  const imports = new Map(); // класс → путь
  const lines = [];
  const data = [];
  const ids = new Set();
  let galleryN = 0, coverN = 0;
  const pageDir = path.join(FRONT, cfg.dir);
  fs.mkdirSync(pageDir, { recursive: true });

  $('#allrecords > .t-rec, #allrecords .t-records > .t-rec').each((_, el) => {
    const $rec = $(el);
    const rec = ($rec.attr('id') || '').replace('rec', '');
    const type = $rec.attr('data-record-type');
    if (!rec || SKIP.has(type) || SKIP_REC.has(rec)) return;
    if (type === '396' && zero[rec]) {
      const z = zero[rec];
      imports.set(z.cname, z.file);
      lines.push(`<${z.selector} />`);
      ids.add(z.anchor || `rec${rec}`);
    } else if (type === '215') {
      const name = $rec.find('a[name]').attr('name');
      if (name && !ids.has(name)) { lines.push(`<span id="${name}" class="tb-anchor"></span>`); ids.add(name); }
    } else if (type === '160') {
      coverN++;
      const url = $rec.find('[data-content-cover-bg]').attr('data-content-cover-bg');
      const src = localImage(url, cfg.dir, 'divider');
      const h = $rec.find('[data-content-cover-height]').attr('data-content-cover-height') || '70vh';
      imports.set('CoverImageComponent', '../../shared/components/cover-image/cover-image.component');
      lines.push(`<tb-cover-image id="rec${rec}" src="${src}" height="${h}" alt="Берёзовая роща и домики комплекса «Тёплый берег»" />`);
    } else if (type === '2911') {
      galleryN++;
      const label = cfg.gallery ? cfg.gallery(galleryN - 1) : 'Фотогалерея';
      const css = $rec.find('style').text();
      const bg = css.match(/--c-bg:\s*([^;]+)/)?.[1]?.trim() || '#F5F0E7';
      const imgs = [];
      $rec.find('img').each((__, img) => {
        const u = $(img).attr('data-original') || $(img).attr('src');
        if (!u || /\.svg/.test(u)) return;
        const local = localImage(u, cfg.dir, `gallery-${galleryN}`);
        const info = Object.values(manifest.images).find((i) => i.local === local) || {};
        if (imgs.some((x) => x.src === local)) return;
        imgs.push({ src: local, width: info.width || 700, height: info.height || 930 });
      });
      imgs.forEach((im, i) => (im.alt = `${label} — фото ${i + 1}`));
      const v = `gallery${galleryN}`;
      data.push(`/** ${label}: ${imgs.length} фото (блок rec${rec} оригинала; подписи заменены — в шаблоне Tilda были «Mountain Silence» и т. п.). */\nexport const ${v.toUpperCase()}: GalleryImage[] = ${JSON.stringify(imgs, null, 2)};`);
      imports.set('DragGalleryComponent', '../../features/gallery/drag-gallery/drag-gallery.component');
      lines.push(`<tb-drag-gallery id="rec${rec}" [images]="g.${v.toUpperCase()}" background="${bg}" label="${label}" />`);
    } else if (type === '674') {
      // T674: фоновая текстура «шум» на всю страницу (фиксированная)
      const u = $rec.find('[data-original]').attr('data-original');
      const bg = $rec.attr('data-bg-color') || '#fffaf5';
      lines.push(`<div class="tb-page-texture" aria-hidden="true" style="background-color:${bg};background-image:url('${localImage(u, cfg.dir, 'texture')}')"></div>`);
    } else if (vibe[rec]) {
      const [, name] = vibe[rec];
      const cname = `${pascal(cfg.dir)}${pascal(name)}BlockComponent`;
      imports.set(cname, `./blocks/${name}/${name}.component`);
      lines.push(`<tb-${cfg.dir}-${name}-block />`);
    } else if (custom[rec]) {
      const [cname, file, sel, attrs] = custom[rec];
      imports.set(cname, file);
      lines.push(`<${sel} ${attrs} />`.replace('  />', ' />'));
    } else {
      console.warn(`[${pageKey}] пропущен блок rec${rec} типа T${type}`);
    }
  });

  const cls = `${pascal(cfg.dir)}PageComponent`;
  const hasData = data.length > 0;
  if (hasData) fs.writeFileSync(path.join(pageDir, `${cfg.dir}.galleries.ts`), `// Сгенерировано tools/tilda-import/build-pages.mjs.\nimport { GalleryImage } from '../../features/gallery/gallery.model';\n\n${data.join('\n\n')}\n`);
  const extraFile = path.join(pageDir, `${cfg.dir}-page.extra.ts`);
  const hasExtra = fs.existsSync(extraFile);
  const imp = [...imports].map(([c, f]) => `import { ${c} } from '${f}';`).join('\n');
  fs.writeFileSync(path.join(pageDir, `${cfg.dir}-page.component.ts`), `// Сгенерировано tools/tilda-import/build-pages.mjs — блоки в порядке оригинала teplyy-bereg.ru/${pageKey}.
// Ручные данные страницы (меню и т. п.) — в ${cfg.dir}-page.extra.ts.
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { SeoService } from '../../core/services/seo.service';
import { PAGES } from '../../core/config/pages.config';
${hasData ? `import * as galleries from './${cfg.dir}.galleries';\n` : ''}${hasExtra ? `import { PageExtra } from './${cfg.dir}-page.extra';\n` : ''}${imp}

@Component({
  selector: 'tb-${cfg.dir}-page',
  standalone: true,
  imports: [${[...imports.keys()].join(', ')}],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'tb-page tb-page_${cfg.dir}' },
  template: \`
    <main id="main">
      ${lines.join('\n      ')}
    </main>
  \`,
})
export class ${cls}${hasExtra ? ' extends PageExtra' : ''} {
${hasData ? '  protected readonly g = galleries;\n\n' : ''}  constructor() {
${hasExtra ? '    super();\n' : ''}    inject(SeoService).apply(PAGES['${cfg.key}']);
  }
}
`);
  console.log(pageKey, '→', cls, lines.length, 'блоков');
}
fs.writeFileSync(MANIFEST, JSON.stringify(manifest, null, 2));
