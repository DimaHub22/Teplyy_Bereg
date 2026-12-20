import { PageMeta } from '../models/page-meta.model';
import { SITE } from './site.config';

const home = { name: 'Главная', path: '/' };

const place = (siteUrl: string, type: string, name: string, path: string, extra: Record<string, unknown> = {}) => ({
  '@context': 'https://schema.org',
  '@type': type,
  '@id': `${siteUrl}${path}#place`,
  name,
  url: `${siteUrl}${path}`,
  address: {
    '@type': 'PostalAddress',
    streetAddress: SITE.address.streetAddress,
    addressLocality: SITE.address.addressLocality,
    addressRegion: SITE.address.addressRegion,
    addressCountry: SITE.address.addressCountry,
  },
  geo: { '@type': 'GeoCoordinates', latitude: SITE.geo.latitude, longitude: SITE.geo.longitude },
  containedInPlace: { '@id': `${siteUrl}/#organization` },
  ...extra,
});

/**
 * SEO-метаданные публичных страниц. Тексты основаны на оригинальных title/description,
 * исправлены орфография и дефекты (пустые описания, шаблонный английский текст).
 * Каждая страница отвечает за свою поисковую тему.
 */
export const PAGES: Record<string, PageMeta> = {
  home: {
    path: '/',
    title: 'Комплекс отдыха «Тёплый берег» в Воронеже — отдых на берегу реки',
    description:
      'Отдых на первой линии реки Воронеж для всей семьи: уютные номера и домики у воды, панорамный ресторан, баня, бассейн, пляж, сцена, семейное кафе и яхт-клуб — всё в одном месте.',
    ogImage: '/assets/og/home.jpg',
    sitemap: true, changefreq: 'weekly', priority: 1,
  },
  cottages: {
    path: '/domikivroshe',
    title: 'Домики в берёзовой роще у реки Воронеж — аренда домиков | Тёплый берег',
    description:
      'Уютные домики в 50 шагах от реки Воронеж в комплексе отдыха «Тёплый берег». Домики на 2, 3, 4 и 6 гостей с террасой, кухонным уголком и видом на берёзовую рощу. Онлайн-бронирование.',
    ogImage: '/assets/og/cottages.jpg',
    breadcrumbs: [home, { name: 'Домики в берёзовой роще', path: '/domikivroshe' }],
    schema: (u) => [place(u, 'LodgingBusiness', 'Домики в берёзовой роще — Тёплый берег', '/domikivroshe', {
      telephone: SITE.phones.hotel.tel, image: `${u}/assets/og/cottages.jpg`, petsAllowed: true,
    })],
    sitemap: true, changefreq: 'weekly', priority: 0.9,
  },
  bath: {
    path: '/teploipar',
    title: 'Баня с видом на реку в Воронеже — банный комплекс «Тепло и пар»',
    description:
      'Панорамная парная, терраса, зона отдыха и чан под открытым небом. Банный комплекс «Тепло и пар» в комплексе отдыха «Тёплый берег». Ежедневно с 8:00 до 00:00. Воронеж, ул. Изыскателей, 221И.',
    ogImage: '/assets/og/bath.jpg',
    breadcrumbs: [home, { name: 'Банный комплекс «Тепло и пар»', path: '/teploipar' }],
    schema: (u) => [place(u, 'HealthAndBeautyBusiness', 'Банный комплекс «Тепло и пар»', '/teploipar', {
      telephone: SITE.phones.hotel.tel, image: `${u}/assets/og/bath.jpg`,
      openingHoursSpecification: [{
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
        opens: '08:00', closes: '23:59',
      }],
    })],
    sitemap: true, changefreq: 'monthly', priority: 0.8,
  },
  pool: {
    path: '/poolbeach',
    title: 'Открытый бассейн и пляж в Воронеже — Тёплый берег',
    description:
      'Подогреваемый открытый бассейн 375 м² с водой 24–26 °C, песчаный пляж на первой линии реки Воронеж, кабаны, лежаки и прокат сап-бордов. Цены на посещение и прокат.',
    ogImage: '/assets/og/pool.jpg',
    breadcrumbs: [home, { name: 'Бассейн и пляж', path: '/poolbeach' }],
    schema: (u) => [place(u, 'TouristAttraction', 'Открытый бассейн и пляж — Тёплый берег', '/poolbeach', {
      image: `${u}/assets/og/pool.jpg`,
    })],
    sitemap: true, changefreq: 'monthly', priority: 0.8,
  },
  cafe: {
    path: '/vkusnokakdoma',
    title: 'Семейное кафе «Вкусно как дома» на трассе М4 «Дон», Воронеж, 502 км',
    description:
      'Семейное кафе с блюдами домашней кухни на трассе М4 «Дон», 502 км. Горячие завтраки, супы, салаты, мясные блюда, десерты, фастфуд, холодные и горячие напитки. Работаем 24 часа. +7 (910) 245-53-35.',
    ogImage: '/assets/og/cafe.jpg',
    breadcrumbs: [home, { name: 'Семейное кафе «Вкусно как дома»', path: '/vkusnokakdoma' }],
    schema: (u) => [place(u, 'Restaurant', 'Семейное кафе «Вкусно как дома»', '/vkusnokakdoma', {
      telephone: SITE.phones.cafe.tel, servesCuisine: 'Домашняя кухня', image: `${u}/assets/og/cafe.jpg`,
      openingHoursSpecification: [{
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
        opens: '00:00', closes: '23:59',
      }],
    })],
    sitemap: true, changefreq: 'monthly', priority: 0.7,
  },
  yacht: {
    path: '/sunnyside',
    title: 'Яхт-клуб Sunny Side в Воронеже — стоянка катеров и гидроциклов',
    description:
      'Стоянка для катеров, гидроциклов и маломерных судов на реке Воронеж. Более 80 мест, охрана 24/7, вода и электричество на причалах, удобный подъезд и гостевое причаливание.',
    ogImage: '/assets/og/yacht.jpg',
    breadcrumbs: [home, { name: 'Яхт-клуб Sunny Side', path: '/sunnyside' }],
    schema: (u) => [place(u, 'LocalBusiness', 'Яхт-клуб Sunny Side', '/sunnyside', {
      telephone: SITE.phones.yacht.tel, email: SITE.emails.yacht, image: `${u}/assets/og/yacht.jpg`,
    })],
    sitemap: true, changefreq: 'monthly', priority: 0.7,
  },
  pets: {
    path: '/spitomcem',
    title: 'Отдых с собакой и другими питомцами в Воронеже — Тёплый берег',
    description:
      'В комплексе отдыха «Тёплый берег» можно отдыхать вместе с питомцем. Условия размещения с животными в домиках и отеле, прогулки в берёзовой роще у реки Воронеж.',
    ogImage: '/assets/og/pets.jpg',
    breadcrumbs: [home, { name: 'Отдых с питомцем', path: '/spitomcem' }],
    sitemap: true, changefreq: 'monthly', priority: 0.6,
  },
  newyear: {
    path: '/happynewyear2027',
    title: 'Новый год 2027 на «Тёплом берегу» в Воронеже — программа и пакеты',
    description:
      'Новогодняя ночь на «Тёплом берегу»: праздничная программа в панорамном ресторане, пакеты с проживанием в домиках и отеле, банкеты и аренда зала. Бронирование новогодних дат.',
    ogImage: '/assets/og/newyear.jpg',
    breadcrumbs: [home, { name: 'Новый год 2027', path: '/happynewyear2027' }],
    schema: (u) => [{
      '@context': 'https://schema.org', '@type': 'Event',
      name: 'Новогодняя ночь на «Тёплом берегу»',
      startDate: '2026-12-31', endDate: '2027-01-02',
      eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
      eventStatus: 'https://schema.org/EventScheduled',
      location: { '@id': `${u}/#organization` },
      organizer: { '@id': `${u}/#organization` },
      image: `${u}/assets/og/newyear.jpg`,
      url: `${u}/happynewyear2027`,
    }],
    sitemap: true, changefreq: 'weekly', priority: 0.8,
  },
  booking: {
    path: '/booking',
    title: 'Онлайн-бронирование домиков и номеров — Тёплый берег, Воронеж',
    description:
      'Забронируйте номер в отеле или домик в берёзовой роще онлайн: выберите даты, количество гостей и подходящий вариант размещения. Комплекс отдыха «Тёплый берег», Воронеж.',
    ogImage: '/assets/og/home.jpg',
    breadcrumbs: [home, { name: 'Онлайн-бронирование', path: '/booking' }],
    sitemap: true, changefreq: 'monthly', priority: 0.6,
  },
  privacy: {
    path: '/privacy',
    title: 'Политика обработки персональных данных — Тёплый берег',
    description: 'Политика обработки персональных данных посетителей сайта комплекса отдыха «Тёплый берег».',
    ogImage: '/assets/og/home.jpg',
    robots: 'noindex, follow',
    sitemap: false,
  },
  notFound: {
    path: '/404',
    title: 'Страница не найдена — Тёплый берег',
    description: 'Такой страницы нет. Перейдите на главную страницу комплекса отдыха «Тёплый берег».',
    ogImage: '/assets/og/home.jpg',
    robots: 'noindex, nofollow',
    sitemap: false,
  },
};
