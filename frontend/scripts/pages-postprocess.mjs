// Подготовка статической сборки для GitHub Pages (адрес вида https://логин.github.io/<репозиторий>/).
// Картинки, шрифты и стили в приложении подключены от корня («/assets/…»), а на Pages сайт живёт в подпапке.
// Скрипт дописывает подпапку к таким путям, кладёт 404.html (возврат на клиентский роутер) и .nojekyll.
// Использование: node scripts/pages-postprocess.mjs <папка сборки> <подпапка, например /Teplyy_Bereg>
import fs from 'node:fs';
import path from 'node:path';

const [dir, baseArg] = process.argv.slice(2);
if (!dir || !baseArg) { console.error('Укажите папку сборки и подпапку'); process.exit(1); }
const base = '/' + baseArg.replace(/^\/+|\/+$/g, '');
const exts = new Set(['.html', '.js', '.css', '.webmanifest', '.json', '.xml', '.txt']);
const re = /(["'`(\s,=])\/(assets\/|favicon\.ico|site\.webmanifest)/g;
let files = 0, changed = 0;
(function walk(d) {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    const p = path.join(d, e.name);
    if (e.isDirectory()) { walk(p); continue; }
    if (!exts.has(path.extname(e.name))) continue;
    files++;
    const src = fs.readFileSync(p, 'utf8');
    const out = src.replace(re, (_m, pre, rest) => `${pre}${base}/${rest}`);
    if (out !== src) { fs.writeFileSync(p, out); changed++; }
  }
})(dir);
const csr = path.join(dir, 'index.csr.html');
fs.copyFileSync(fs.existsSync(csr) ? csr : path.join(dir, 'index.html'), path.join(dir, '404.html'));
fs.writeFileSync(path.join(dir, '.nojekyll'), '');
console.log(`pages-postprocess: файлов ${files}, изменено ${changed}, подпапка ${base}`);
