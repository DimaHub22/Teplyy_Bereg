// Разовая миграция: переименовывает Tilda-классы во всех исходниках фронтенда.
//   node migrate-classes.mjs --dry   — только посчитать
//   node migrate-classes.mjs         — применить
import fs from 'node:fs';
import path from 'node:path';
import { CLASS_MAP, renameClasses, TILDA_RE } from './class-map.mjs';
import { guard } from './guard.mjs';
guard('migrate-classes.mjs', { allowDry: true });

const ROOT = path.resolve(import.meta.dirname, '../..');
const dry = process.argv.includes('--dry');
const dirs = [path.join(ROOT, 'frontend/src/app'), path.join(ROOT, 'frontend/src/styles'), path.join(ROOT, 'tools/visual-tests/tests')];
const counts = {}; let files = 0, changed = 0;
function walk(d) { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (e.isDirectory()) walk(p); else if (/\.(html|scss|ts)$/.test(e.name)) one(p); } }
function one(p) {
  files++;
  const src = fs.readFileSync(p, 'utf8');
  for (const m of src.matchAll(TILDA_RE)) counts[m[1]] = (counts[m[1]] || 0) + 1;
  const out = renameClasses(src);
  if (out !== src) { changed++; if (!dry) fs.writeFileSync(p, out); }
}
dirs.forEach(walk);
console.log(`${dry ? '[dry] ' : ''}файлов: ${files}, изменено: ${changed}`);
for (const [k, v] of Object.entries(counts).sort((a, b) => b[1] - a[1])) console.log(String(v).padStart(7), k, '→', CLASS_MAP[k]);
