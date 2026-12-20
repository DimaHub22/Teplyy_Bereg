// Конвертер кастомных HTML-блоков (T1370/T4201) в standalone-компоненты Angular.
// HTML и CSS переносятся как есть (адаптированы ссылки и изображения), а JS оригинала
// переписан в TypeScript: features/vibe/vibe-behaviors.ts (без глобальных id и document.*).
// Запуск: node convert-vibe.mjs
import fs from 'node:fs';
import { renameClasses } from './class-map.mjs';
import path from 'node:path';
import * as cheerio from 'cheerio';
import { pages } from './sections.config.mjs';
import { vibe } from './vibe.config.mjs';
import { localImage, linkAttrs, escTpl, pascal, manifest, MANIFEST, FRONT, SRC } from './convert.mjs';
import { guard } from './guard.mjs';
guard('convert-vibe.mjs');

const dirOf = (pageKey) => pages[pageKey]?.dir || { spitomcem: 'pets', happynewyear2027: 'new-year', booking: 'booking' }[pageKey];
const notes = [];
const sources = {};

for (const [rec, [pageKey, name, behavior]] of Object.entries(vibe)) {
  sources[pageKey] ||= cheerio.load(fs.readFileSync(path.join(SRC, `${pageKey}.html`), 'utf8'), { decodeEntities: false });
  const $ = sources[pageKey];
  const $rec = $(`#rec${rec}`);
  const dir = dirOf(pageKey);
  let css = '';
  $rec.find('style').each((_, s) => { css += $(s).html() + '\n'; });
  const $root = $rec.find('.t1370, .t4201').first().length ? $rec.find('.t1370, .t4201').first() : $rec;
  $root.find('style, script').remove();
  // изображения
  $root.find('img').each((_, img) => {
    const $img = $(img);
    const src = $img.attr('data-original') || $img.attr('src');
    $img.attr('src', localImage(src, dir, name, $img.attr('alt')));
    $img.removeAttr('data-original').removeAttr('srcset');
    if (!$img.attr('loading')) $img.attr('loading', 'lazy');
    $img.attr('decoding', 'async');
    const info = Object.values(manifest.images).find((i) => i.local === $img.attr('src'));
    if (info?.width && !$img.attr('width')) $img.attr('width', String(info.width)).attr('height', String(info.height));
  });
  $root.find('[style*="url("]').each((_, el) => {
    const $el = $(el);
    $el.attr('style', $el.attr('style').replace(/url\((['"]?)(https?:[^'")]+)\1\)/g, (_, q, u) => `url('${localImage(u, dir, name)}')`));
  });
  // якоря «вайб-блоков»
  $root.find('[data-vibeblock-anchor]').each((_, el) => {
    const a = $(el).attr('data-vibeblock-anchor');
    if (a) $(el).before(`<span id="${a}" class="tb-anchor"></span>`);
    $(el).removeAttr('data-vibeblock-anchor');
  });
  // служебные поля Tilda-форм и CRM
  $root.find('input.js-formaction-services').remove();
  // ссылки
  const ctx = { pageKey, rec, section: name, anchorOf: (r) => `rec${r}` };
  $root.find('a').each((_, a) => {
    const $a = $(a);
    const label = $a.text().replace(/\s+/g, ' ').trim().slice(0, 40);
    let href = ($a.attr('href') || '').trim();
    if (href === '#' || !href) notes.push(`[${pageKey}/${name}] пустая ссылка «${label}»`);
    const attrs = linkAttrs(href, $a.attr('target'), { ...ctx, label });
    const keep = Object.entries(a.attribs).filter(([k]) => !['href', 'target', 'rel'].includes(k)).map(([k, v]) => ` ${k}="${v}"`).join('');
    $a.replaceWith(`<a ${attrs}${keep}>${$a.html()}</a>`);
  });
  let html = $root.html().replace(/<!--\s*nominify (begin|end)\s*-->/g, '').trim().replace(/\[routerlink\]/g, '[routerLink]').replace(/\brouterlink=/g, 'routerLink=');
  // экранирование для шаблона Angular (кроме наших привязок)
  html = html.replace(/>([^<]*)</g, (m, t) => '>' + escTpl(t) + '<');
  html = html.replace(/(\s(?:style|title|alt|placeholder|aria-label|data-[\w-]+|value|content)=")([^"]*)"/g, (m, a, v) => a + escTpl(v) + '"');

  css = css.replace(/url\((['"]?)(https?:[^'")]+)\1\)/g, (_, q, u) => `url('${localImage(u, dir, name)}')`);
  css = css.replaceAll(`#rec${rec}`, `.vb-rec-${rec}`);

  const out = path.join(FRONT, dir, 'blocks', name);
  fs.mkdirSync(out, { recursive: true });
  const manual = fs.existsSync(path.join(out, `${name}.component.html`)) && fs.readFileSync(path.join(out, `${name}.component.html`), 'utf8').includes('@manual');
  if (!manual) {
    fs.writeFileSync(path.join(out, `${name}.component.html`), renameClasses(html) + '\n');
    fs.writeFileSync(path.join(out, `${name}.component.scss`), `// Стили блока rec${rec} оригинала (перенесены без изменений, кроме путей к изображениям).\n` + renameClasses(css.trim()) + '\n');
  }
  const cname = `${pascal(dir)}${pascal(name)}BlockComponent`;
  fs.writeFileSync(path.join(out, `${name}.component.ts`), `// Сгенерировано tools/tilda-import/convert-vibe.mjs из блока rec${rec}.
import { ChangeDetectionStrategy, Component, ElementRef, Injector, ViewEncapsulation, afterNextRender, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { UiService } from '../../../../core/services/ui.service';
import { runVibeBehavior } from '../../../../features/vibe/vibe-behaviors';

@Component({
  selector: 'tb-${dir}-${name}-block',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './${name}.component.html',
  styleUrl: './${name}.component.scss',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'tb-section tb-vibe vb-rec-${rec}', id: 'rec${rec}' },
})
export class ${cname} {
  protected readonly ui = inject(UiService);

  constructor() {
    const host = inject(ElementRef<HTMLElement>);
    const injector = inject(Injector);
    afterNextRender(() => runVibeBehavior('${behavior}', host.nativeElement, injector));
  }
}
`);
  console.log('ok', pageKey, name, cname);
}
fs.writeFileSync(MANIFEST, JSON.stringify(manifest, null, 2));
if (notes.length) console.log(notes.join('\n'));
