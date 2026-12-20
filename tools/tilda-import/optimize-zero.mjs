// Оптимизация сгенерированных *.zero.scss (запускается после convert.mjs):
//  1. удаляет пустые правила и пустые @media;
//  2. удаляет правила на классы, которых нет ни в одном шаблоне (мёртвый код Tilda).
// Префикс секции `.zb-<id>` НЕ убираем: секции работают с ViewEncapsulation.None, и префикс — единственная изоляция стилей.
// node optimize-zero.mjs [--dry]
import fs from 'node:fs';
import path from 'node:path';
import { guard } from './guard.mjs';
guard('optimize-zero.mjs', { allowDry: true });

const SRC = path.resolve(import.meta.dirname, '../../frontend/src');
const dry = process.argv.includes('--dry');
const all = []; (function walk(d) { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (e.isDirectory()) walk(p); else all.push(p); } })(SRC);

// слова, встречающиеся в разметке и TypeScript (классы могут добавляться из кода)
const used = new Set();
for (const f of all.filter((f) => /\.(html|ts)$/.test(f))) for (const w of fs.readFileSync(f, 'utf8').match(/[A-Za-z0-9_-]+/g) || []) used.add(w);
// классы, которые добавляют сторонние скрипты/состояния и не должны считаться мёртвыми
const keep = new Set(['is-visible', 'is-open', 'is-active', 'div_for__bn_widget_adaptive']); // последний добавляет скрипт Bnovo

let before = 0, after = 0; const dead = {};
for (const f of all.filter((f) => f.endsWith('.zero.scss'))) {
  let s = fs.readFileSync(f, 'utf8'); before += s.length;
  // мёртвые классы
  s = s.replace(/[^{}]*\.([A-Za-z_][\w-]*)[^{}]*\{[^{}]*\}/g, (rule, ...m) => {
    const classes = [...rule.matchAll(/\.([A-Za-z_][\w-]*)/g)].map((x) => x[1]).filter((c) => !/^\d/.test(c));
    const bad = classes.filter((c) => !used.has(c) && !keep.has(c));
    if (!bad.length) return rule;
    for (const c of bad) dead[c] = (dead[c] || 0) + 1;
    return '';
  });
  for (let i = 0; i < 4; i++) s = s.replace(/[^{}\n]*\{\s*\}\n?/g, '');
  after += s.length;
  if (!dry) fs.writeFileSync(f, s);
}
console.log(`${dry ? '[dry] ' : ''}zero.scss: ${(before / 1024).toFixed(0)} КБ → ${(after / 1024).toFixed(0)} КБ (${(((before - after) / before) * 100).toFixed(1)}%)`);
console.log('удалены правила на классы без разметки:', dead);
