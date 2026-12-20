# Карта страниц и маршрутов

Все маршруты — `loadComponent` (ленивая загрузка), адреса совпадают с оригиналом. Пререндерятся все 10. Каталог страниц: `frontend/src/app/pages/`.
Размеры — готовый HTML после пререндера (без сжатия / по сети).

| Страница | Маршрут | Основные блоки | HTML |
|---|---|---|---|
| Главная | `/` | hero (видео + Bnovo), welcome, locations, advantages, stay-tabs, stay-cottages, stay-hotel, pool-beach, wedding-gift, banquets-link, booking-help, lead (форма), contacts (карта), footer | 674 КБ / 49 КБ |
| Домики | `/domikivroshe` | menu-bar, menu-panel, hero (Bnovo), intro, choose, 8 × (cottage-N + dates-N + галерея), equipment (vibe), where-to-eat, food-note, territory-map, booking, faq, footer | 1386 КБ / 86 КБ |
| Баня | `/teploipar` | menu-bar, hero, about, included, prices, promo, booking, social, footer | 435 КБ / 27 КБ |
| Бассейн и пляж | `/poolbeach` | menu-bar, hero, stats, beach, cabanas, rental (vibe, карточки-перевёртыши), prices, prices-note, footer | 361 КБ / 30 КБ |
| Кафе | `/vkusnokakdoma` | menu-bar, hero, about, features, галерея, contacts (карта), footer | 315 КБ / 24 КБ |
| Яхт-клуб | `/sunnyside` | header, cover (H1), features, services, security, pricing, contacts, footer — на отдельных данных `yacht.data.ts` | 190 КБ / 18 КБ |
| С питомцем | `/spitomcem` | hero, info, book (vibe) | 35 КБ / 10 КБ |
| Новый год | `/happynewyear2027` | hero + заставка, night, solyanka, packages (2 пакета), banquet, booking (форма), footer (всё vibe) | 126 КБ / 26 КБ |
| Бронирование | `/booking` | шапка + модуль Bnovo | 28 КБ / 7 КБ |
| Политика | `/privacy` | текст | 32 КБ / 8 КБ |
| 404 | `**` | заглушка, `noindex`, HTTP 404 | — |

Перенаправления 301 (`server.ts`, `src/server/redirects.ts`): `/otdyhspitomcem` → `/spitomcem`, `/index`, `/index.html`, `/page392652109.html` → `/`, слэш на конце убирается.
Прокси `/api/*` → backend заявок. Заявки уходят на `/api/leads`.

## Проблемы по страницам

| Страница | Структура / CSS | UX/UI и адаптивность | Функциональные риски |
|---|---|---|---|
| `/` | 14 секций × Zero, 558 КБ SCSS; позиционирование абсолютное под 5 ширин | между 480 и 640 px и между 960 и 1200 px блоки только масштабируются, текст мельчает; hero зависит от высоты окна (vh) | Bnovo-поиск и видео фона, форма заявки |
| `/domikivroshe` | **1,2 МБ SCSS**, 29 секций; 8 почти одинаковых блоков cottage-N и dates-N | самая тяжёлая страница; длинная прокрутка на телефоне; меню-панель и меню-бар дублируют друг друга | 8 галерей, якоря между блоками, Bnovo в hero и в booking |
| `/teploipar` | 9 секций, 397 КБ | часть фото была скрыта в оригинале (теперь показаны), нужна проверка композиции на 480–960 px | якорь `#promotion` — на него ссылаются другие страницы |
| `/poolbeach` | 7 секций + vibe-карточки | карточки-перевёртыши требуют клавиатуры и касания; sup в статистике | телефон бассейна расходится с общим |
| `/vkusnokakdoma` | 6 секций | подвал и контакты кафе с отдельной палитрой | Яндекс-карта, адрес 221Ж/221И |
| `/sunnyside` | написан вручную (7 блоков) — самый «чистый» пример | шапка и обложка на другом шрифте (TildaSans) | кнопка прайса, форма |
| `/spitomcem` | vibe-блоки | почти нет проблем | — |
| `/happynewyear2027` | 9 vibe-блоков, CSS и JS из конструктора, переписанный в TS | заставка 3,7 с; сложные анимации; Esc пропускает | форма с API, sessionStorage |
| `/booking` | один блок | зависит от внешнего iframe, высота | Bnovo |
