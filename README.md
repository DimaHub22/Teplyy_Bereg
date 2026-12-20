# Сайт «Тёплый берег» — Angular 18

Точная копия сайта [teplyy-bereg.ru](https://teplyy-bereg.ru/) (оригинал на Tilda), перенесённая на Angular 18 с SSR и пререндером,
с исправленными дефектами оригинала, полноценным SEO и собственным сервисом приёма заявок.

| Папка | Что внутри |
|---|---|
| `frontend/` | Angular 18: standalone-компоненты, SCSS, Router (lazy loading), Signals, Reactive Forms, HttpClient, SSR (Express) + пререндер |
| `backend/` | API заявок: Node.js + Express + TypeScript (zod, Helmet, rate limit, антиспам, pino-логи, Telegram / почта / файл) |
| `tools/tilda-import/` | Конвертер блоков Tilda → Angular-компоненты (Zero-блоки, Vibe-блоки, галереи), загрузка и оптимизация картинок |
| `tools/visual-tests/` | Playwright: SEO, адаптивность 320–1920, ссылки, формы, визуальные снимки, сравнение с оригиналом |
| `docs/` | PROJECT_STATUS, SITE_AUDIT, SEO_AUDIT, TEST_REPORT |

Нужен Node.js 20+ (проверено на 22).

## Быстрый старт (разработка)

```bash
cd backend && npm install && cp .env.example .env && npm run dev      # API на :3000
cd frontend && npm install && npm start                                # сайт на :4200 (/api проксируется на :3000)
```

## Production

```bash
# 1. Фронтенд: переменные сборки (публичные!) — см. frontend/.env.example
cd frontend
cp .env.example .env          # впишите YANDEX_METRIKA_ID и GA4_ID из кабинетов владельца (или оставьте пустыми)
npm ci && npm run build       # перед сборкой: environment.ts, sitemap.xml, robots.txt; затем SSR + пререндер 10 страниц
PORT=4000 API_URL=http://127.0.0.1:3000 node dist/frontend/server/server.mjs

# 2. Бэкенд заявок — см. backend/.env.example (токен Telegram и SMTP-пароль только здесь, не во фронтенде)
cd backend
cp .env.example .env && npm ci && npm run build && npm start
```

SSR-сервер отдаёт пререндеренные страницы, сжимает ответы, проксирует `/api/*` на бэкенд,
делает 301 со старых адресов (`src/server/redirects.ts`) и отдаёт 404 для несуществующих.
Перед ним ставится nginx (или аналог) с HTTPS; заголовок `X-Forwarded-For` должен передаваться (в бэкенде `TRUST_PROXY=1`).

## Что где править

- Контакты, телефоны, адрес, соцсети — `frontend/src/app/core/config/site.config.ts` (единый источник для разметки, JSON-LD и мета-тегов).
- Заголовки, описания, OG-картинки и приоритеты sitemap — `frontend/src/app/core/config/pages.config.ts`.
- Пункты главного меню — `frontend/src/app/layout/nav.config.ts`.
- Тексты и вёрстка блоков — в `frontend/src/app/pages/<страница>/sections|blocks/`.
  Файлы `*.zero.scss` и html секций сгенерированы конвертером; ручные правки — в `*.component.scss`
  (конвертер их не перезаписывает). Как перегенерировать — раздел «Конвертер» в docs/PROJECT_STATUS.md.
- Бронирование — модуль Bnovo (UID в `.env` → `BNOVO_UID`), своей формы бронирования нет.

## Тесты

```bash
cd backend && npm test                                  # 9 тестов API заявок
cd tools/visual-tests && npm install
BASE_URL=http://localhost:4000 npx playwright test      # SEO, адаптивность, ссылки, формы, снимки
npm run compare                                         # попиксельное сравнение с teplyy-bereg.ru → out/report.md
```

Результаты — в [docs/TEST_REPORT.md](docs/TEST_REPORT.md).

## Безопасность

- Секреты (токен Telegram-бота, SMTP) — только в `backend/.env`, он в `.gitignore`. Во фронтенде секретов нет.
- ID счётчиков не выдуманы: пока владелец не укажет их в `.env`, счётчики не подключаются.
  Счётчики загружаются только после согласия в баннере cookie.
- Оригинальный сайт не изменялся; публикация копии на боевой домен — только по решению владельца.
