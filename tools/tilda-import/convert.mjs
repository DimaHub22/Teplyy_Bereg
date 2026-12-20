// Конвертер Zero-блоков Tilda (T396) в standalone-компоненты Angular 18.
// Источник: снимки страниц teplyy-bereg.ru в ./source (не хранятся в git).
// Результат: frontend/src/app/pages/<dir>/sections/<name>/<name>.component.{ts,html,scss}
//            и manifest.json со списком изображений для загрузки (download-assets.mjs).
//
// Запуск: node convert.mjs [page ...]
import fs from 'node:fs';
import path from 'node:path';
import * as cheerio from 'cheerio';
import { pages } from './sections.config.mjs';
import { renameClasses } from './class-map.mjs';
import { anchors as extraAnchors, links as linkFixes, elems as elemFixes } from './links.config.mjs';
import { guard } from './guard.mjs';
guard('convert.mjs');

const ROOT = path.resolve(import.meta.dirname, '../..');
const FRONT = path.join(ROOT, 'frontend/src/app/pages');
const SRC = path.join(import.meta.dirname, 'source');
const MANIFEST = path.join(import.meta.dirname, 'manifest.json');

const manifest = fs.existsSync(MANIFEST) ? JSON.parse(fs.readFileSync(MANIFEST, 'utf8')) : { images: {} };
const report = [];
const altCount = {};
const ALT_PAGE = {
  home: 'Комплекс отдыха «Тёплый берег» в Воронеже', cottages: 'Домики в берёзовой роще «Тёплый берег»', bath: 'Банный комплекс «Тепло и пар»',
  pool: 'Открытый бассейн и пляж «Тёплый берег»', cafe: 'Семейное кафе «Вкусно как дома»', 'yacht-club': 'Яхт-клуб Sunny Side',
};
const ALT_SECTION = {
  'cottages/cottage-1': 'домик «Счастье» №1', 'cottages/cottage-2': 'домик «Свет» №2', 'cottages/cottage-3': 'домик «Рассвет» №3', 'cottages/cottage-4': 'домик «Полёт» №4',
  'cottages/cottage-5': 'домик «Песня» №5', 'cottages/cottage-6': 'домик «Сказка» №6', 'cottages/cottage-7': 'домик «Душа» №7', 'cottages/cottage-8': 'домик «Тепло» №8',
  'cottages/where-to-eat': 'где поесть', 'cottages/territory-map': 'карта территории', 'bath/prices': 'цены', 'bath/about': 'парная, терраса и чан',
  'pool/beach': 'песчаный пляж', 'pool/cabanas': 'VIP-зона', 'home/locations': 'локации', 'home/pool-beach': 'бассейн и пляж',
};

const pascal = (s) => s.replace(/(^|[-_])(\w)/g, (_, __, c) => c.toUpperCase());
const escTpl = (s) => s.replace(/\{/g, '&#123;').replace(/\}/g, '&#125;').replace(/@/g, '&#64;');

function localImage(url, page, section, hint) {
  if (!url) return url;
  url = url.trim().replace(/^http:/, 'https:');
  if (!/static\.tildacdn\.(com|net|pro)|tildacdn/.test(url)) return url;
  // миниатюры thb.tildacdn.com/.../-/resize/20x/name -> оригинал
  url = url.replace(/thb\.tildacdn\.com\/(tild[\w-]+)\/-\/[^/]+\/[^/]+\//, 'static.tildacdn.com/$1/');
  if (manifest.images[url]) return manifest.images[url].local;
  const ext = path.extname(new URL(url).pathname).toLowerCase();
  const keepExt = ['.svg', '.gif'].includes(ext) ? ext : '.webp';
  const n = Object.values(manifest.images).filter((i) => i.page === page && i.section === section).length + 1;
  const base = `${page}-${section}-${n}`.replace(/[^a-z0-9-]/gi, '-').toLowerCase();
  const local = `/assets/images/${page}/${base}${keepExt}`;
  manifest.images[url] = { local, page, section, hint: hint || '' };
  return local;
}

// Ссылки: внутренние -> routerLink, якоря -> fragment, спец. действия -> (click)
/** Действие для кнопки без ссылки, если оно однозначно следует из текста. */
function autoHref(label = '') {
  const m = label.match(/(?:\+?7|8)?[\s(]*\(?(\d{3})\)?[\s-]*(\d{3})[\s-]*(\d{2})[\s-]*(\d{2})/);
  if (m) return `tel:+7${m[1]}${m[2]}${m[3]}${m[4]}`;
  if (/Изыскателей/i.test(label)) return 'https://yandex.ru/maps/-/CXUHQHJY';
  return '';
}

function linkAttrs(href, target, ctx) {
  href = (href || '').trim();
  const fix = linkFixes[`${ctx.pageKey}:${ctx.rec}:${ctx.label}`] ?? linkFixes[`${ctx.pageKey}:${href}`] ?? linkFixes[href];
  if (fix !== undefined) href = fix;
  if (href === '#menuopen') return `href="#menu" (click)="ui.openMenu($event)"`;
  if (href === '#up' || href === '#top') return `href="#top" (click)="ui.scrollTop($event)"`;
  if (href.startsWith('#rec')) {
    const id = ctx.anchorOf(href.slice(4));
    return `[routerLink]="[]" fragment="${id}"`;
  }
  if (href.startsWith('#') && href.length > 1) return `[routerLink]="[]" fragment="${href.slice(1)}"`;
  let m = href.match(/^(?:https?:\/\/(?:www\.)?teplyy-bereg\.ru)?(\/[^#?]*)?(?:#(.+))?$/);
  if (href && m && (m[1] || m[2]) && !href.startsWith('//')) {
    const p = (m[1] || '/').replace(/\/$/, '') || '/';
    return `routerLink="${p}"` + (m[2] ? ` fragment="${m[2]}"` : '');
  }
  if (!href || href === '#') {
    report.push(`[${ctx.pageKey}/${ctx.section}] пустая ссылка у «${ctx.label}»`);
    return `href="#" data-todo-link="1"`;
  }
  const ext = /^https?:/.test(href);
  return `href="${escTpl(href)}"` + (ext || target === '_blank' ? ' target="_blank" rel="noopener"' : '');
}

function convertInnerLinks($, $root, ctx) {
  $root.find('a').each((_, a) => {
    const $a = $(a);
    const attrs = linkAttrs($a.attr('href'), $a.attr('target'), { ...ctx, label: $a.text().trim().slice(0, 40) });
    const style = $a.attr('style');
    const html = $a.html();
    $a.replaceWith(`<a ${attrs}${style ? ` style="${style}"` : ''}>${html}</a>`);
  });
}

function cssForRecWrapper(recEl, cls) {
  const st = recEl.attr('style') || '';
  const decl = [];
  const pt = st.match(/padding-top:(\d+)px/);
  const pb = st.match(/padding-bottom:(\d+)px/);
  const bg = st.match(/background-color:([^;]+);/);
  if (pt) decl.push(`padding-top:${pt[1]}px`);
  if (pb) decl.push(`padding-bottom:${pb[1]}px`);
  if (bg) decl.push(`background-color:${bg[1].trim()}`);
  const c = recEl.attr('class') || '';
  const t = c.match(/t-rec_pt_(\d+)/), b = c.match(/t-rec_pb_(\d+)/);
  if (t && !pt) decl.push(`padding-top:${t[1]}px`);
  if (b && !pb) decl.push(`padding-bottom:${b[1]}px`);
  let css = `.${cls}{${decl.join(';')}}`;
  const mt = c.match(/t-rec_pt-res-480_(\d+)/), mb = c.match(/t-rec_pb-res-480_(\d+)/);
  if (mt || mb) css += `@media screen and (max-width:480px){.${cls}{${mt ? `padding-top:${mt[1]}px;` : ''}${mb ? `padding-bottom:${mb[1]}px;` : ''}}}`;
  return css;
}

function fixCss(css, rec, cls, page, section) {
  css = css.replaceAll(`#rec${rec}`, `.${cls}`);
  css = css.replace(/#molecule-(\d+)/g, '.tn-molecule[data-molecule-id="$1"]'); // без дублирующихся id в DOM
  css = css.replace(/(^|[;{])\s*[a-z-]+:\s*px\s*(?=;|\})/g, '$1'); // width:px; мусор
  css = css.replace(/(^|[;{])\s*[a-z-]+:\s*(?=;|\})/g, '$1'); // пустые значения (order:;)
  css = css.replace(/;;+/g, ';').replace(/\{;/g, '{');
  // Высота артборда — ещё и min-height: для flex-артбордов высота снимается (см. _zero.scss),
  // чтобы контент не обрезался сверху, если не помещается (дефект оригинала на странице бани)
  css = css.replace(/(\.t396__artboard[^{}]*\{)height:(\d+)px;/g, '$1height:$2px;min-height:$2px;');
  css = css.replace(/url\((['"]?)(https?:[^'")]+)\1\)/g, (_, q, u) => `url('${localImage(u, page, section)}')`);
  return css;
}

function prettyCss(css) {
  return css.replace(/\}/g, '}\n').replace(/\{/g, ' {').trim() + '\n';
}

function convertZero($, recEl, ctx) {
  const rec = ctx.rec;
  const cls = `zb-${rec}`;
  let css = '';
  recEl.find('style').each((_, s) => { css += $(s).html(); });
  const $t396 = recEl.find('.t396').first();
  const $ab = $t396.find('.t396__artboard').first();
  const imports = new Set(['RouterLink']);
  const out = [];
  const abAttrs = Object.keys($ab[0].attribs)
    .filter((a) => /^data-artboard-(upscale|pos|heightmode|ovrflw|screens|height|fixed-trigger|appear-anim)/.test(a))
    .map((a) => `${a}="${$ab.attr(a)}"`).join(' ');
  const abClass = ($ab.attr('class') || 't396__artboard').replace(/\brendering\b|\brendered\b/g, '').trim();
  const usesWindowScale = $ab.attr('data-artboard-upscale') === 'window';
  if (usesWindowScale) imports.add('ArtboardScaleDirective');
  const isFixed = $ab.attr('data-artboard-pos') === 'fixed';
  if (isFixed) imports.add('FixedArtboardDirective');
  out.push(`<div class="t396">`);
  out.push(`  <div class="${abClass}" ${abAttrs}${usesWindowScale ? ' tbArtboardScale' : ''}${isFixed ? ' tbFixedArtboard' : ''}>`);
  out.push(`    <div class="t396__carrier"></div>`);
  out.push(`    <div class="t396__filter"></div>`);

  const renderElem = (el, indent) => {
    const $el = $(el);
    const type = $el.attr('data-elem-type');
    const id = $el.attr('data-elem-id');
    const anim = {};
    for (const a of Object.keys(el.attribs)) if (a.startsWith('data-animate-')) anim[a] = el.attribs[a];
    const elClasses = ($el.attr('class') || '').split(/\s+/).filter((c) => c && !/^tn-elem__\d+$/.test(c) && c !== 't-animate');
    if ($el.attr('data-field-container-value') === 'window') elClasses.push('tn-elem_window'); // позиционируется от окна, а не от сетки
    let attrs = `class="${elClasses.join(' ')}" data-elem-id="${id}" data-elem-type="${type}"`;
    for (const [k, v] of Object.entries(anim)) attrs += ` ${k}="${escTpl(v.replace(/"/g, '&quot;'))}"`;
    if (anim['data-animate-style']) imports.add('AppearDirective');
    if (anim['data-animate-sbs-event']) imports.add('SbsAnimationDirective');
    const $atom = $el.children('.tn-atom, a.tn-atom, div.tn-atom').first();
    // Точечные исправления содержимого оригинала (см. links.config.mjs → elems)
    const efix = elemFixes[`${ctx.pageKey}:${ctx.rec}:${id}`];
    if (efix) {
      if (efix.replace) $atom.html($atom.html().split(efix.replace[0]).join(efix.replace[1]));
      if (efix.tag) $atom[0].name = efix.tag; // семантика: h1/h2 вместо div
      if (efix.href) {
        if ($atom[0].name !== 'a') $atom[0].name = 'a';
        $atom.attr('href', efix.href).removeAttr('target');
      }
    }
    let inner = '';
    const ictx = { ...ctx, label: $el.text().replace(/\s+/g, ' ').trim().slice(0, 40) };
    if (type === 'text') {
      convertInnerLinks($, $atom, ictx);
      const tag = $atom.prop('tagName').toLowerCase();
      const h = escTpl($atom.html().trim());
      if (tag === 'a') inner = `<a class="tn-atom" ${linkAttrs($atom.attr('href'), $atom.attr('target'), ictx)}>${h}</a>`;
      else inner = `<${tag} class="tn-atom">${h}</${tag}>`;
    } else if (type === 'image') {
      const $img = $el.find('img').first();
      const src = localImage($img.attr('data-original') || $img.attr('src'), ctx.page, ctx.section, ictx.label);
      const w = $el.attr('data-field-filewidth-value'), h = $el.attr('data-field-fileheight-value');
      // В оригинале у фото не было alt — подписываем по странице и разделу; мелкие (иконки, декор) остаются alt=""
      const altN = (altCount[`${ctx.page}/${ctx.section}`] = (altCount[`${ctx.page}/${ctx.section}`] || 0) + 1);
      const autoAlt = (w || 0) >= 240 ? `${ALT_PAGE[ctx.page] || 'Тёплый берег'}${ALT_SECTION[`${ctx.page}/${ctx.section}`] ? ` — ${ALT_SECTION[`${ctx.page}/${ctx.section}`]}` : ''}, фото ${altN}` : '';
      const alt = escTpl(($img.attr('alt') || '').trim() || autoAlt);
      const img = `<img class="tn-atom__img" src="${src}" alt="${alt}"${w ? ` width="${w}" height="${h}"` : ''} loading="lazy" decoding="async" />`;
      const isLink = $atom.prop('tagName').toLowerCase() === 'a';
      inner = isLink ? `<a class="tn-atom" ${linkAttrs($atom.attr('href'), $atom.attr('target'), ictx)}>${img}</a>` : `<div class="tn-atom">${img}</div>`;
    } else if (type === 'shape' || type === 'button' || type === 'video') {
      const tag = $atom.prop('tagName').toLowerCase();
      const bg = $atom.attr('data-original') || ($atom.attr('style') || '').match(/background-image:\s*url\(['"]?([^'")]+)['"]?\)/)?.[1];
      const st = bg ? ` style="background-image:url('${localImage(bg, ctx.page, ctx.section, ictx.label)}')"` : '';
      const acls = ($atom.attr('class') || 'tn-atom').replace(/\bt-bgimg\b/, '').trim();
      convertInnerLinks($, $atom, ictx);
      $atom.find('style,script').remove();
      let h = escTpl($atom.html().trim());
      if (type === 'video') {
        h = '';
        report.push(`[${ctx.pageKey}/${ctx.section}] video-элемент ${id}: подключить вручную`);
      }
      if (tag === 'a') inner = `<a class="${acls}" ${linkAttrs($atom.attr('href'), $atom.attr('target'), ictx)}${st}>${h}</a>`;
      else if (type === 'button' && linkFixes[`${ctx.pageKey}:${ctx.rec}:${ictx.label}`]) {
        // Кнопка без ссылки в оригинале: действие задано в links.config.mjs
        const fx = linkFixes[`${ctx.pageKey}:${ctx.rec}:${ictx.label}`];
        inner = `<a class="${acls}" ${linkAttrs(fx, fx.startsWith('http') ? '_blank' : '', ictx)}${ictx.label ? '' : ` aria-label="${fx.startsWith('tel:') ? 'Позвонить' : 'Перейти'}"`}${st}>${h}</a>`;
      } else if (type === 'button' && autoHref(ictx.label)) {
        // Кнопка без ссылки в оригинале, но по тексту понятно действие (телефон, адрес)
        const auto = autoHref(ictx.label);
        inner = `<a class="${acls}" ${linkAttrs(auto, auto.startsWith('http') ? '_blank' : '', ictx)}${st}>${h}</a>`;
      } else if (type === 'button' && /права защищены/i.test(ictx.label)) {
        inner = `<div class="${acls}"${st}>${h}</div>`; // декоративная плашка, не кнопка
      } else {
        if (type === 'button') report.push(`[${ctx.pageKey}/${ctx.section}] кнопка без ссылки: «${ictx.label}»`);
        inner = `<div class="${acls}"${st}${type === 'button' ? ' data-todo-button="1"' : ''}>${h}</div>`;
      }
    } else if (type === 'html') {
      const raw = $atom.html();
      if (/kinescope/.test(raw)) {
        const src = raw.match(/src="([^"]+kinescope[^"]+)"/)[1];
        imports.add('BackgroundVideoComponent');
        inner = `<div class="tn-atom tn-atom__html"><tb-background-video provider="kinescope" src="${escTpl(src.replace(/&amp;/g, '&'))}" /></div>`;
      } else if (/_bn_widget|Bnovo/.test(raw)) {
        imports.add('BnovoSearchComponent');
        const opts = raw.match(/Bnovo_Widget\.open\('[^']+',(\{.*?\})\);/s);
        inner = `<div class="tn-atom tn-atom__html"><tb-bnovo-search variant="${ctx.pageKey}" /></div>`;
        report.push(`[${ctx.pageKey}/${ctx.section}] Bnovo-виджет: ${opts ? opts[1].slice(0, 120) : '?'}`);
      } else if (/yandex\.ru\/sprav\/widget/.test(raw)) {
        const src = raw.match(/src="([^"]+)"/)[1];
        inner = `<div class="tn-atom tn-atom__html"><iframe src="${escTpl(src)}" width="150" height="50" title="Рейтинг на Яндекс Картах" loading="lazy" style="border:0"></iframe></div>`;
      } else {
        report.push(`[${ctx.pageKey}/${ctx.section}] html-элемент ${id}: ${raw.replace(/\s+/g, ' ').slice(0, 100)}`);
        inner = `<div class="tn-atom tn-atom__html">${escTpl(raw.trim())}</div>`;
      }
    } else if (type === 'form') {
      imports.add('LeadFormComponent');
      const data = $el.find('.tn-atom__inputs-data').attr('data-value');
      const fields = JSON.parse(data || '[]').map((f) => ({
        type: f.li_type, name: f.li_nm, title: f.li_title || '', placeholder: f.li_ph || '',
        label: (f.li_label || '').replace(/<[^>]+>/g, ''), required: f.li_req === 'y',
        variants: f.li_variants ? f.li_variants.split('\n') : undefined, checked: f.li_checked === 'y',
      }));
      ctx.forms.push({ id, fields, attrs: Object.fromEntries(Object.entries(el.attribs).filter(([k]) => /^data-field-(input|button|field|toggle|form_)/.test(k)).map(([k, v]) => [k.replace(/^data-field-/, '').replace(/-value$/, ''), v])) });
      inner = `<div class="tn-atom tn-atom__form"><tb-lead-form [config]="forms['${id}']" source="${ctx.pageKey}/${ctx.section}" /></div>`;
    } else {
      report.push(`[${ctx.pageKey}/${ctx.section}] неизвестный тип ${type}`);
    }
    out.push(`${indent}<div ${attrs}>`);
    out.push(`${indent}  ${inner}`);
    out.push(`${indent}</div>`);
  };

  // Группы автолейаута вложены: group > .tn-molecule > (group | elem)*
  const walk = ($parent, indent) => {
    $parent.children().each((_, el) => {
      const $el = $(el);
      if ($el.hasClass('t396__carrier') || $el.hasClass('t396__filter')) return;
      if ($el.hasClass('t396__group') || $el.hasClass('tn-group')) {
        const gcls = ($el.attr('class') || '').split(/\s+/).filter((c) => c && !/__\d+$/.test(c) && c !== 't-animate').join(' ');
        const gid = $el.attr('data-group-id');
        const anim = Object.entries(el.attribs).filter(([k]) => /^data-animate-/.test(k)).map(([k, v]) => ` ${k}="${v}"`).join('');
        if (anim.includes('data-animate-style')) imports.add('AppearDirective');
        if (anim.includes('data-animate-sbs-event')) imports.add('SbsAnimationDirective');
        out.push(`${indent}<div class="${gcls}"${gid ? ` data-group-id="${gid}"` : ''}${anim}>`);
        walk($el, indent + '  ');
        out.push(`${indent}</div>`);
        return;
      }
      if ($el.hasClass('tn-molecule')) {
        const mid = ($el.attr('id') || '').replace('molecule-', '');
        const mbg = $el.attr('data-original');
        const mst = mbg ? ` style="background-image:url('${localImage(mbg, ctx.page, ctx.section, 'card')}')"` : '';
        const mcls = $el.hasClass('t-bgimg') ? 'tn-molecule tn-molecule_bg' : 'tn-molecule';
        out.push(`${indent}<div class="${mcls}"${mid ? ` data-molecule-id="${mid}"` : ''}${mst}>`);
        walk($el, indent + '  ');
        out.push(`${indent}</div>`);
        return;
      }
      if ($el.hasClass('t396__elem')) renderElem(el, indent);
    });
  };
  walk($ab, '    ');
  out.push(`  </div>`);
  out.push(`</div>`);

  // Вертикальное центрирование сетки в артбордах «по высоте окна» (valign=center, height_vh):
  // Tilda сдвигает элементы скриптом, здесь — CSS calc() по каждому брейкпоинту.
  let valignCss = '';
  if (($ab.attr('data-artboard-valign') || 'center') === 'center' && !$ab.hasClass('t396__artboard-flex')) {
    const screens = ($ab.attr('data-artboard-screens') || '320,480,640,960,1200').split(',').map(Number).sort((a, b) => b - a);
    let H = +$ab.attr('data-artboard-height') || 0, vh = $ab.attr('data-artboard-height_vh') || '';
    screens.forEach((bp, i) => {
      if (i > 0) {
        const rh = $ab.attr(`data-artboard-height-res-${bp}`); if (rh) H = +rh;
        const rv = $ab.attr(`data-artboard-height_vh-res-${bp}`); if (rv !== undefined) vh = rv;
      }
      const rule = vh ? `calc((max(${vh}vh, ${H}px) - ${H}px) / 2)` : '0px';
      const sel = `.${cls} .t396__artboard > .t396__elem:not(.tn-elem_window), .${cls} .t396__artboard > .t396__group`;
      if (i === 0) { if (vh) valignCss += `${sel} {margin-top:${rule};}`; }
      else valignCss += `@media screen and (max-width:${screens[i - 1] - 1}px) {${sel} {margin-top:${rule};}}`;
    });
    if (!/vh/.test(valignCss)) valignCss = '';
  }
  const scss = `// Импортировано из Tilda (rec${rec}) конвертером tools/tilda-import.\n// Геометрия по брейкпоинтам Zero-блока: 1200+ / 960 / 640 / 480 / 320.\n` +
    prettyCss(cssForRecWrapper(recEl, cls) + fixCss(css, rec, cls, ctx.page, ctx.section) + valignCss);
  return { html: (out.join('\n') + '\n').replace(/\[routerlink\]/g, '[routerLink]').replace(/\brouterlink=/g, 'routerLink='), scss, imports: [...imports], cls };
}

const IMPORT_PATHS = {
  RouterLink: '@angular/router',
  AppearDirective: '../../../../shared/directives/appear.directive',
  SbsAnimationDirective: '../../../../shared/directives/sbs-animation.directive',
  ArtboardScaleDirective: '../../../../shared/directives/artboard-scale.directive',
  FixedArtboardDirective: '../../../../shared/directives/fixed-artboard.directive',
  BackgroundVideoComponent: '../../../../shared/components/background-video/background-video.component',
  BnovoSearchComponent: '../../../../features/booking/bnovo-search/bnovo-search.component',
  LeadFormComponent: '../../../../features/forms/lead-form/lead-form.component',
};

function writeSection(pageCfg, name, anchor, res, forms) {
  const dir = path.join(FRONT, pageCfg.dir, 'sections', name);
  fs.mkdirSync(dir, { recursive: true });
  const htmlFile = path.join(dir, `${name}.component.html`);
  // Секции, доработанные вручную, помечены <!-- @manual --> и не перезаписываются
  const manual = fs.existsSync(htmlFile) && fs.readFileSync(htmlFile, 'utf8').includes('@manual');
  const cname = `${pascal(pageCfg.dir)}${pascal(name)}Component`;
  const byPath = {};
  for (const i of res.imports) (byPath[IMPORT_PATHS[i]] ||= []).push(i);
  const importLines = Object.entries(byPath).map(([p, n]) => `import { ${n.join(', ')} } from '${p}';`).join('\n');
  const needsForms = forms.length > 0;
  const ts = `// Сгенерировано tools/tilda-import/convert.mjs. Правки вносить в шаблон/стили, а не в конвертер.
import { ChangeDetectionStrategy, Component, ViewEncapsulation, inject } from '@angular/core';
${importLines}
import { UiService } from '../../../../core/services/ui.service';
${needsForms ? "import { LeadFormConfig } from '../../../../features/forms/lead-form/lead-form.model';\n" : ''}
@Component({
  selector: 'tb-${pageCfg.dir}-${name}',
  standalone: true,
  imports: [${res.imports.join(', ')}],
  templateUrl: './${name}.component.html',
  styleUrl: './${name}.component.scss',
  // Стили Zero-блока адресуются по data-атрибутам элементов и ограничены классом секции .${res.cls}
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'tb-section ${res.cls}', id: '${anchor || `rec${res.cls.slice(3)}`}' },
})
export class ${cname} {
  protected readonly ui = inject(UiService);
${needsForms ? `  protected readonly forms: Record<string, LeadFormConfig> = ${JSON.stringify(Object.fromEntries(forms.map((f) => [f.id, { fields: f.fields, theme: f.attrs }])), null, 2).replace(/\n/g, '\n  ')};\n` : ''}}
`;
  // Сгенерированные стили всегда в <name>.zero.scss; компонентный .scss подключает их
  // и содержит только ручные правки (его конвертер не трогает, если он уже есть).
  const scssFile = path.join(dir, `${name}.component.scss`);
  const usesZero = !fs.existsSync(scssFile) || fs.readFileSync(scssFile, 'utf8').includes(`@use './${name}.zero'`);
  if (usesZero) fs.writeFileSync(path.join(dir, `${name}.zero.scss`), renameClasses(res.scss));
  if (!fs.existsSync(scssFile)) fs.writeFileSync(scssFile, `@use './${name}.zero';\n`);
  if (!manual) {
    fs.writeFileSync(path.join(dir, `${name}.component.ts`), renameClasses(ts));
    fs.writeFileSync(htmlFile, renameClasses(res.html));
  }
  return { cname, file: `./sections/${name}/${name}.component`, selector: `tb-${pageCfg.dir}-${name}` };
}

export { localImage, linkAttrs, convertInnerLinks, escTpl, pascal, manifest, MANIFEST, report, FRONT, SRC, ROOT };

const isMain = process.argv[1] && path.resolve(process.argv[1]) === path.resolve(import.meta.filename);
const only = isMain ? process.argv.slice(2) : ['__none__'];
for (const [pageKey, cfg] of Object.entries(pages)) {
  if (only.length && !only.includes(pageKey)) continue;
  const $ = cheerio.load(fs.readFileSync(path.join(SRC, `${pageKey}.html`), 'utf8'), { decodeEntities: false });
  const recs = $('#allrecords > .t-rec').toArray();
  // якоря T215 -> следующая запись
  const anchorOf = (rec) => cfg.sections[rec]?.[1] || extraAnchors[pageKey]?.[rec] || `rec${rec}`;
  const list = [];
  for (const r of recs) {
    const $r = $(r);
    const rec = $r.attr('id').slice(3);
    if ($r.attr('data-record-type') !== '396') { list.push({ rec, type: $r.attr('data-record-type') }); continue; }
    const [name, anchor] = cfg.sections[rec] || [`zb-${rec}`, null];
    const ctx = { pageKey, page: cfg.dir, section: name, rec, anchorOf, forms: [] };
    const res = convertZero($, $r, ctx);
    const info = writeSection(cfg, name, anchor, res, ctx.forms);
    list.push({ rec, type: '396', ...info, screenMin: $r.attr('data-screen-min'), screenMax: $r.attr('data-screen-max') });
  }
  fs.writeFileSync(path.join(import.meta.dirname, `out-${pageKey}.json`), JSON.stringify(list, null, 2));
  console.log(pageKey, list.filter((l) => l.type === '396').length, 'zero-секций');
}
if (isMain) {
  fs.writeFileSync(MANIFEST, JSON.stringify(manifest, null, 2));
  fs.writeFileSync(path.join(import.meta.dirname, 'report.txt'), report.join('\n') + '\n');
  console.log('изображений в манифесте:', Object.keys(manifest.images).length, '| замечаний:', report.length);
}
