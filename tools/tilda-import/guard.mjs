// Защита от случайного запуска конвертера Tilda.
// Конвертер заморожен: сайт теперь поддерживается вручную, а скрипты перезаписывают
// компоненты, шаблоны, стили и manifest.json. Подробности: docs/TILDA_CONVERTER.md.
//
// Скрипт запускается только если явно передан флаг --confirm-overwrite
// (или переменная TILDA_CONFIRM_OVERWRITE=yes). Флаг убирается из process.argv,
// поэтому остальные аргументы (имена страниц, --dry) работают как раньше.
// При импорте файла из другого скрипта защита ничего не делает.
import path from 'node:path';

export function guard(scriptFile, { allowDry = false } = {}) {
  const entry = process.argv[1] ? path.basename(process.argv[1]) : '';
  if (entry !== scriptFile) return;
  const i = process.argv.indexOf('--confirm-overwrite');
  const confirmed = i !== -1 || process.env.TILDA_CONFIRM_OVERWRITE === 'yes';
  if (i !== -1) process.argv.splice(i, 1);
  if (confirmed || (allowDry && process.argv.includes('--dry'))) {
    if (confirmed) console.warn(`⚠ ${scriptFile}: запуск подтверждён, существующие файлы будут перезаписаны.`);
    return;
  }
  console.error(`
⛔ ${scriptFile} НЕ запущен: конвертер Tilda заморожен.

Он перезаписывает компоненты секций (.ts / .html / .zero.scss), страницы,
manifest.json и картинки в frontend/public, то есть сотрёт ручные правки.

Прочитайте docs/TILDA_CONVERTER.md, сделайте коммит или копию проекта и запустите явно:
  node ${scriptFile} --confirm-overwrite [аргументы]
или:  npm run ${scriptFile.replace('.mjs', '')} -- --confirm-overwrite
`);
  process.exit(2);
}
