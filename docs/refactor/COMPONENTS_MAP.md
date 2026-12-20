# Карта компонентов

Всего 119 компонентов с селектором `tb-*`. Все на `ChangeDetectionStrategy.OnPush`, standalone, ленивые по страницам. Каталог: `frontend/src/app/`.

## Ядро и общие (`core`, `layout`, `shared`, `features`)

| Компонент / сервис | Назначение | Где используется |
|---|---|---|
| `SeoService`, `pages.config.ts` | title, description, canonical, OG, JSON-LD по маршруту | все страницы |
| `AnalyticsService`, `ConsentService` | Метрика и GA4 из env, после согласия | весь сайт |
| `UiService` | состояние меню, окон | шапка, боковые меню, окно звонка |
| `ScriptLoader` | подгрузка внешних скриптов (Bnovo) | Bnovo |
| `SiteHeader` (`layout/header`) | шапка и меню сайта | главная, booking |
| `SideMenu` (`layout/side-menu`) | боковое меню страниц | бассейн, кафе |
| `CookieBanner`, `SocialLinks`, `YandexMap`, `CoverImage` (параллакс), `BackgroundVideo` (видео hero) | `shared/components` | разные |
| `BnovoSearch`, `BnovoModule` | виджеты бронирования, через `reservationsteps.ru` | hero, `/booking` |
| `LeadForm` + `LeadService` | форма заявки по JSON-конфигу | главная, домики |
| `CallbackModal`, `NewYearPopup` | модальные окна | весь сайт |
| `DragGallery`, `Lightbox`, `MarqueeGallery`, `MosaicGallery`, `CoverSlider` | галереи | домики, бассейн, кафе, главная |
| `vibe-behaviors.ts` | поведение vibe-блоков: stagger, reveal, flip, select, dots, nyHero, nyForm | новый год, бассейн, питомцы, домики |

## Директивы (`shared/directives`) — работают с DOM Tilda-классов

| Директива | Что делает | Зависит от |
|---|---|---|
| `SbsAnimationDirective` | анимации hover / появление / скролл из Tilda | `.t396__artboard`, `.t396__elem--anim-hidden` |
| `AppearDirective` | эффект появления | `.t-animate_started` |
| `ArtboardScaleDirective` | масштабирование artboard | `.t396__artboard_scale`, `.t396__carrier`, `.t396__filter` |
| `FixedArtboardDirective` | фиксированные/«липкие» артборды (меню-бары) | `.t396__artboard` |

## Секции страниц

| Страница | Секции (все `tb-<страница>-<имя>`) |
|---|---|
| home (14) | hero, welcome, locations, advantages, stay-tabs, stay-cottages, stay-hotel, pool-beach, wedding-gift, banquets-link, booking-help, lead, contacts, footer |
| cottages (29) | menu-bar, menu-panel, hero, intro, intro-title, choose, list-title, cottage-1…8, dates-1…8, equipment, where-to-eat, food-note, territory-map, booking, faq, footer |
| bath (9) | menu-bar, hero, about, included, prices, promo, booking, social, footer |
| pool (9) | menu-bar, hero, stats, beach, cabanas, rental, prices, prices-note, footer |
| cafe (6) | menu-bar, hero, about, features, contacts, footer |
| yacht-club (7+) | header, cover, features, services, security, pricing, contacts, footer |
| new-year (9), pets (3), booking (1) | vibe-блоки |

Страница собирается файлом `<страница>-page.component.ts`, который **сгенерирован** `tools/tilda-import/build-pages.mjs`. Секции — тоже (html + `*.zero.scss`), ручные правки — в `*.component.scss`.

## Структурные проблемы
1. 16 блоков `cottage-N` / `dates-N` — копии друг друга с разными id (почти одинаковый html и CSS).
2. У бани, бассейна, кафе и домиков свои копии `menu-bar`, `footer`, `hero` вместо общих.
3. Нет общих компонентов кнопки, заголовка секции, карточки: везде `t396__elem` с абсолютными координатами.
4. Данные (тексты, цены, телефоны) внутри html секций, а не в типизированных конфигурациях. Исключения: `site.config.ts`, `yacht.data.ts`, `*.galleries.ts`, `nav.config.ts`.
5. Unit-тестов нет (0 `.spec.ts`), только e2e Playwright.
