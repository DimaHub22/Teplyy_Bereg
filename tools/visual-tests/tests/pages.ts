export const PAGES = [
  { path: '/', name: 'home' },
  { path: '/domikivroshe', name: 'cottages' },
  { path: '/teploipar', name: 'bath' },
  { path: '/poolbeach', name: 'pool' },
  { path: '/vkusnokakdoma', name: 'cafe' },
  { path: '/sunnyside', name: 'yacht' },
  { path: '/spitomcem', name: 'pets' },
  { path: '/happynewyear2027', name: 'newyear' },
  { path: '/booking', name: 'booking' },
  { path: '/privacy', name: 'privacy' },
];
export const WIDTHS = [320, 360, 375, 390, 414, 430, 768, 1024, 1280, 1440, 1920];
// Ошибки сторонних виджетов (Bnovo, Яндекс), не зависящие от сайта
export const IGNORED_CONSOLE = [/Permissions policy violation: unload/i, /reservationsteps|bnovo|yandex|mc\.yandex/i];
