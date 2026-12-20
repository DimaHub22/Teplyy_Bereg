/**
 * Достоверные сведения о комплексе, взятые с оригинального сайта teplyy-bereg.ru.
 * Используются в разметке Schema.org, контактах и мета-тегах.
 * Если данные меняются — правьте только здесь.
 */
export const SITE = {
  name: 'Комплекс отдыха «Тёплый берег»',
  shortName: 'Тёплый берег',
  city: 'Воронеж',
  address: {
    streetAddress: 'ул. Изыскателей, 221И',
    addressLocality: 'Воронеж',
    addressRegion: 'Воронежская область',
    addressCountry: 'RU',
    full: 'Воронеж, ул. Изыскателей, 221И',
  },
  geo: { latitude: 51.7874378, longitude: 39.2815089 },
  phones: {
    hotel: { label: 'Отель и домики', display: '+7 (980) 556-11-12', tel: '+79805561112' },
    restaurant: { label: 'Ресторан и банкеты', display: '+7 (980) 556-11-13', tel: '+79805561113' },
    yacht: { label: 'Яхт-клуб', display: '+7 (910) 245-53-53', tel: '+79102455353' },
    cafe: { label: 'Семейное кафе «Вкусно как дома»', display: '+7 (910) 245-53-35', tel: '+79102455335' },
  },
  emails: { yacht: 'ysunnyside@yandex.ru' },
  social: {
    vk: 'https://vk.ru/teplyberegvrn',
    max: 'https://max.ru/u/f9LHodD0cOKkpUQYn1mCEbLtkBpM0-t6TFXrMBzAhnkC4LuYVq2ZdH1kz0g',
  },
  external: {
    restaurant: 'https://teply-restoran.ru/',
    hotel: 'https://teplybereg-hotel.ru/',
    tour3d: 'https://vrn360studio.ru/vr-tours/tbereg/1/',
    yandexMap: 'https://yandex.ru/maps/-/CXUHQHJY',
  },
  logo: '/assets/logos/logo.png',
} as const;
