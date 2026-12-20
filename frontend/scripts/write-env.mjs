// Генерирует src/environments/environment.ts из переменных окружения перед production-сборкой.
// Секретов здесь нет и быть не должно: файл попадает в браузер.
//   YANDEX_METRIKA_ID=12345678 GA4_ID=G-XXXXXXX npm run build
// Пустое значение = счётчик не подключается. ID не выдумываются — берутся из кабинетов владельца.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
for (const f of ['.env', '.env.local']) {
  const p = path.join(root, f);
  if (!fs.existsSync(p)) continue;
  for (const line of fs.readFileSync(p, 'utf8').split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/);
    if (m && process.env[m[1]] === undefined) process.env[m[1]] = m[2].replace(/^['"]|['"]$/g, '');
  }
}
const env = (k, def = '') => (process.env[k] ?? def).trim();
const metrika = env('YANDEX_METRIKA_ID');
const ga4 = env('GA4_ID');
if (metrika && !/^\d{5,10}$/.test(metrika)) throw new Error(`YANDEX_METRIKA_ID должен быть числом, получено «${metrika}»`);
if (ga4 && !/^G-[A-Z0-9]{4,16}$/.test(ga4)) throw new Error(`GA4_ID должен иметь вид G-XXXXXXX, получено «${ga4}»`);

const cfg = {
  production: true,
  siteUrl: env('SITE_URL', 'https://teplyy-bereg.ru').replace(/\/$/, ''),
  apiUrl: env('API_PUBLIC_PATH', '/api'),
  yandexMetrikaId: metrika,
  ga4Id: ga4,
  bnovoUid: env('BNOVO_UID', '2f6384d2-0b59-458d-a6a9-e3fc43d93d10'), // публичный UID виджета с оригинального сайта
};
const out = `// Сгенерировано scripts/write-env.mjs из переменных окружения — не редактируйте вручную.
// Не храните здесь секреты: файл попадает в браузер.
export const environment = ${JSON.stringify(cfg, null, 2).replace(/"([a-zA-Z0-9]+)":/g, '$1:').replace(/"/g, "'")};
`;
fs.writeFileSync(path.join(root, 'src/environments/environment.ts'), out);
console.log(`environment.ts: Метрика ${metrika || 'не подключена'}, GA4 ${ga4 || 'не подключён'}`);
