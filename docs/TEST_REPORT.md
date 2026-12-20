# Отчёт о тестировании

Дата: 20 декабря 2026 г. Тесты шли против production-сборки (SSR на :4300) в Chrome.

| Набор | Результат |
|---|---|
| backend (`npm test`, vitest + supertest) | 9 / 9 |
| Playwright `tools/visual-tests` (SEO, адаптивность 320–1920 на 11 ширинах, якоря и внутренние ссылки, формы, визуальные снимки первого экрана 1440/390) | 57 / 57 |
| `ng build` (production, пререндер 10 страниц) | без ошибок |

В прогон входит проверка OG-картинок (каждая отдаётся с HTTP 200). Повторный запуск:
`cd tools/visual-tests && BASE_URL=http://localhost:4000 npx playwright test`.

Попиксельное сравнение с оригиналом: `npm run compare` → `out/report.md`.
