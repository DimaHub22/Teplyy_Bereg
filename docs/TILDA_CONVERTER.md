# Конвертер Tilda (`tools/tilda-import`)

**Статус: ЗАМОРОЖЕН (20.12.2026).** Сайт поддерживается вручную. Конвертер не удалён и работает, но запускается только по явному подтверждению, потому что перезаписывает файлы, которые теперь правятся руками.

## Назначение
Однократно перенёс сайт teplyy-bereg.ru (Tilda) в Angular: Zero-блоки в компоненты секций, кастомные HTML-блоки в компоненты `vb-*`, порядок блоков в страницы, картинки в WebP. Сейчас нужен только как справочник и на случай повторного импорта.

## Где он запускался автоматически
Проверено: `frontend/package.json` (скрипты и `prebuild`), `backend/package.json`, `tools/tilda-import/package.json`, `angular.json`, `frontend/scripts/*`, наличие CI (`.github` и т.п.). **Автозапуска не было нигде.** `prebuild` вызывает только `write-env.mjs` и `generate-seo.mjs`, они конвертер не трогают. CI/CD в проекте нет.

Что сделано сейчас: каждый скрипт получил защиту (`tools/tilda-import/guard.mjs`). Без флага `--confirm-overwrite` он печатает предупреждение и завершается с кодом 2, ничего не записав. Защита срабатывает только при прямом запуске файла, импорт из другого скрипта ей не мешает. Разметка, стили и компоненты сайта не менялись.

## Входные файлы
| Файл | Назначение |
|---|---|
| `source/*.html` (14 снимков страниц оригинала; в Git не хранятся, `.gitignore`) | исходная разметка Tilda |
| `sections.config.mjs`, `vibe.config.mjs` | какие блоки становятся какими секциями |
| `links.config.mjs` | ручные исправления ссылок, якорей, текста |
| `class-map.mjs` | соответствие старых и новых классов |
| `manifest.json` | список картинок |

## Что создаёт и перезаписывает
| Скрипт | Перезаписывает |
|---|---|
| `convert.mjs [страница]` | `frontend/src/app/pages/*/sections/*/*.component.{ts,html}`, `*.zero.scss`; `out-<страница>.json`, `report.txt`, `manifest.json`. `*.component.scss` не трогает, если файл уже есть. Секции, помеченные в конфиге как ручные, не трогает |
| `convert-vibe.mjs` | компоненты кастомных блоков (`.component.{ts,html,scss}`) |
| `build-pages.mjs` | `pages/*/*-page.component.ts`, `*.galleries.ts`, `manifest.json` |
| `extract-blocks.mjs` | `blocks/<страница>/*`, `manifest.json` |
| `download-assets.mjs` | изображения в `frontend/public/assets`, `manifest.json` (скачивает с сайта оригинала) |
| `rename-assets.mjs` | переименовывает изображения в `frontend/public`, правит `manifest.json` |
| `make-og.mjs` | OG-картинки в `frontend/public/assets` |
| `optimize-zero.mjs` | все `*.zero.scss` (удаляет мёртвые и пустые правила); `--dry` только считает |
| `migrate-classes.mjs` | html, scss, ts в `frontend/src` и тесты (одноразовое переименование классов, уже выполнено); `--dry` только считает |

**Любой запуск `convert*`, `build-pages` сотрёт ручные правки в перечисленных файлах** (включая переписанные вручную классы, `!important`-правки, `alt` и т.д.).

## Ручной запуск
```bash
cd tools/tilda-import
npm run convert -- --confirm-overwrite home      # одна страница
node convert.mjs --confirm-overwrite             # все страницы
```
Остальные скрипты: `convert-vibe`, `build-pages`, `extract-blocks`, `download-assets`, `rename-assets`, `make-og`, `optimize-zero`, `migrate-classes`, с тем же флагом. Вместо флага можно задать `TILDA_CONFIRM_OVERWRITE=yes`. Для `optimize-zero` и `migrate-classes` режим `--dry` флага не требует.

Порядок полного пересоздания: `convert` → `convert-vibe` → `build-pages` → `download-assets` → `optimize-zero`, затем `npm run build` во `frontend` и автотесты.

## Риски
1. Потеря ручных правок в секциях, страницах и стилях (см. таблицу выше).
2. Оригинал сайта мог измениться, а `source/*.html` устарели: снимки сделаны один раз, и свежий сайт они не отражают.
3. Нет откатного механизма внутри конвертера: он пишет прямо поверх файлов.
4. `download-assets` ходит в сеть и пересоздаёт изображения, которые могли быть заменены вручную.
5. После конвертера нужно заново прогнать `optimize-zero` (иначе вернутся мёртвые правила) и проверить сборку и 57 автотестов.

## Как восстановиться через Git
**Важно: на сегодня в репозитории нет ни одного коммита** (`git status`: «No commits yet», все файлы не отслеживаются), поэтому откатиться через Git сейчас не к чему. Перед любым запуском конвертера обязательно сделайте первый коммит или копию папки:
```bash
git add -A && git commit -m "Снимок перед запуском конвертера"
```
После этого, если запуск нанёс вред:
```bash
git status                                  # что изменилось
git diff --stat                             # масштаб
git restore frontend tools                  # откат отслеживаемых файлов
git clean -n -d frontend tools              # показать новые файлы, созданные конвертером (-n = ничего не удаляет)
git clean -f -d frontend/src                # удалить их, когда убедились в списке
```
Файлы из `.gitignore` (`tools/tilda-import/source/`, `node_modules`, `dist`) Git не вернёт: храните копию `source/` отдельно.
