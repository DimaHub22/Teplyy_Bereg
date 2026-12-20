// Данные галерей и слайдера главной страницы (из оригинала teplyy-bereg.ru).
import { GalleryImage } from '../../../features/gallery/gallery.model';
import { MosaicTile } from '../../../features/gallery/mosaic-gallery/mosaic-gallery.component';
import { CoverSlide } from '../../../features/gallery/cover-slider/cover-slider.component';

/** Лента «Самые тёплые моменты» (бегущая строка фото, блок T552 + мод NLM095) */
export const MOMENTS: GalleryImage[] = [
  { src: '/assets/images/home/home-moments-1.webp', width: 1230, height: 1623, alt: 'Отдых на «Тёплом берегу» — фото 1' },
  { src: '/assets/images/home/home-moments-2.webp', width: 1024, height: 1280, alt: 'Отдых на «Тёплом берегу» — фото 2' },
  { src: '/assets/images/home/home-moments-3.webp', width: 1680, height: 2519, alt: 'Отдых на «Тёплом берегу» — фото 3' },
  { src: '/assets/images/home/home-moments-4.webp', width: 1680, height: 2240, alt: 'Отдых на «Тёплом берегу» — фото 4' },
  { src: '/assets/images/home/home-moments-5.webp', width: 1680, height: 2519, alt: 'Отдых на «Тёплом берегу» — фото 5' },
  { src: '/assets/images/home/home-moments-6.webp', width: 1680, height: 2240, alt: 'Отдых на «Тёплом берегу» — фото 6' },
  { src: '/assets/images/home/home-moments-7.webp', width: 1680, height: 2240, alt: 'Отдых на «Тёплом берегу» — фото 7' },
  { src: '/assets/images/home/home-moments-8.webp', width: 1043, height: 1280, alt: 'Отдых на «Тёплом берегу» — фото 8' },
  { src: '/assets/images/home/home-moments-9.webp', width: 1680, height: 1120, alt: 'Отдых на «Тёплом берегу» — фото 9' },
  { src: '/assets/images/home/home-moments-10.webp', width: 1680, height: 2240, alt: 'Отдых на «Тёплом берегу» — фото 10' },
  { src: '/assets/images/home/home-moments-11.webp', width: 1680, height: 2519, alt: 'Отдых на «Тёплом берегу» — фото 11' },
  { src: '/assets/images/home/home-moments-12.webp', width: 1680, height: 2519, alt: 'Отдых на «Тёплом берегу» — фото 12' },
  { src: '/assets/images/home/home-moments-13.webp', width: 1680, height: 2240, alt: 'Отдых на «Тёплом берегу» — фото 13' },
  { src: '/assets/images/home/home-moments-14.webp', width: 1680, height: 2519, alt: 'Отдых на «Тёплом берегу» — фото 14' },
  { src: '/assets/images/home/home-moments-15.webp', width: 1680, height: 2240, alt: 'Отдых на «Тёплом берегу» — фото 15' },
  { src: '/assets/images/home/home-moments-16.webp', width: 1680, height: 2519, alt: 'Отдых на «Тёплом берегу» — фото 16' },
  { src: '/assets/images/home/home-moments-17.webp', width: 1189, height: 1553, alt: 'Отдых на «Тёплом берегу» — фото 17' },
  { src: '/assets/images/home/home-moments-18.webp', width: 967, height: 1280, alt: 'Отдых на «Тёплом берегу» — фото 18' },
  { src: '/assets/images/home/home-moments-19.webp', width: 1680, height: 2240, alt: 'Отдых на «Тёплом берегу» — фото 19' },
  { src: '/assets/images/home/home-moments-20.webp', width: 1680, height: 2240, alt: 'Отдых на «Тёплом берегу» — фото 20' },
  { src: '/assets/images/home/home-moments-21.webp', width: 1680, height: 2519, alt: 'Отдых на «Тёплом берегу» — фото 21' },
  { src: '/assets/images/home/home-moments-22.webp', width: 1680, height: 1120, alt: 'Отдых на «Тёплом берегу» — фото 22' },
];

/** Свадебная галерея-мозаика (блок T1236) */
export const WEDDING_TILES: MosaicTile[] = [
  { ...{ src: '/assets/images/home/home-wedding-gallery-1.webp', width: 1680, height: 2519, alt: 'Свадьба на «Тёплом берегу» — фото 1' }, desktopRow: '1 / span 2', desktopCol: '1 / span 2', mobileRow: '1 / span 2', mobileCol: '1 / span 2' },
  { ...{ src: '/assets/images/home/home-wedding-gallery-2.webp', width: 1680, height: 2519, alt: 'Свадьба на «Тёплом берегу» — фото 2' }, desktopRow: '1 / span 1', desktopCol: '3 / span 1', mobileRow: '3 / span 1', mobileCol: '1 / span 1' },
  { ...{ src: '/assets/images/home/home-moments-5.webp', width: 1680, height: 2519, alt: 'Свадьба на «Тёплом берегу» — фото 3' }, desktopRow: '1 / span 1', desktopCol: '4 / span 1', mobileRow: '3 / span 1', mobileCol: '2 / span 1' },
  { ...{ src: '/assets/images/home/home-wedding-gallery-3.webp', width: 1680, height: 2519, alt: 'Свадьба на «Тёплом берегу» — фото 4' }, desktopRow: '2 / span 1', desktopCol: '3 / span 1', mobileRow: '4 / span 1', mobileCol: '1 / span 1' },
  { ...{ src: '/assets/images/home/home-wedding-gallery-4.webp', width: 1680, height: 2519, alt: 'Свадьба на «Тёплом берегу» — фото 5' }, desktopRow: '2 / span 1', desktopCol: '4 / span 1', mobileRow: '4 / span 1', mobileCol: '2 / span 1' },
  { ...{ src: '/assets/images/home/home-wedding-gallery-5.webp', width: 1680, height: 1120, alt: 'Свадьба на «Тёплом берегу» — фото 6' }, desktopRow: '3 / span 1', desktopCol: '1 / span 1', mobileRow: '5 / span 1', mobileCol: '1 / span 1' },
  { ...{ src: '/assets/images/home/home-wedding-gallery-6.webp', width: 1680, height: 2519, alt: 'Свадьба на «Тёплом берегу» — фото 7' }, desktopRow: '3 / span 1', desktopCol: '2 / span 1', mobileRow: '5 / span 1', mobileCol: '2 / span 1' },
  { ...{ src: '/assets/images/home/home-wedding-gallery-7.webp', width: 1680, height: 2519, alt: 'Свадьба на «Тёплом берегу» — фото 8' }, desktopRow: '4 / span 1', desktopCol: '1 / span 1', mobileRow: '6 / span 1', mobileCol: '1 / span 1' },
  { ...{ src: '/assets/images/home/home-moments-11.webp', width: 1680, height: 2519, alt: 'Свадьба на «Тёплом берегу» — фото 9' }, desktopRow: '4 / span 1', desktopCol: '2 / span 1', mobileRow: '6 / span 1', mobileCol: '2 / span 1' },
  { ...{ src: '/assets/images/home/home-wedding-gallery-8.webp', width: 1680, height: 1120, alt: 'Свадьба на «Тёплом берегу» — фото 10' }, desktopRow: '3 / span 2', desktopCol: '3 / span 2', mobileRow: '7 / span 2', mobileCol: '1 / span 2' },
];

/** Слайдер «Свадьба на Тёплом берегу» (блок T734) */
export const WEDDING_SLIDES: CoverSlide[] = [
  { image: { src: '/assets/images/home/home-moments-22.webp', width: 1680, height: 1120, alt: 'Свадьба на тёплом берегу' }, title: 'СВАДЬБА НА ТЕПЛОМ БЕРЕГУ', text: 'Праздник у воды, который точно запомнится', href: 'https://max.ru/u/f9LHodD0cOI7ZjV6lxVa9RGOxPe8NyzrB5rQT5xnKXMdoabf_2YDRmPiziU', button: 'Забронировать дату' },
  { image: { src: '/assets/images/home/home-wedding-slider-1.webp', width: 1680, height: 1120, alt: 'Панорамный ресторан «теплый»' }, title: 'ПАНОРАМНЫЙ РЕСТОРАН «ТЕПЛЫЙ»', text: '240 м² пространства и до 100 гостей. Рассадка на выбор — за круглыми или прямоугольными столами. Панорамный вид на реку и атмосфера, в которой хочется праздновать', href: 'https://max.ru/u/f9LHodD0cOI7ZjV6lxVa9RGOxPe8NyzrB5rQT5xnKXMdoabf_2YDRmPiziU', button: 'Забронировать дату' },
  { image: { src: '/assets/images/home/home-wedding-slider-2.webp', width: 1680, height: 1120, alt: 'Скажите ему «да» у реки' }, title: 'СКАЖИТЕ ЕМУ «ДА» У РЕКИ', text: 'Выездная регистрация у воды, открытая терраса для фуршета и welcome-зоны, профессиональный свет и звук', href: 'https://max.ru/u/f9LHodD0cOI7ZjV6lxVa9RGOxPe8NyzrB5rQT5xnKXMdoabf_2YDRmPiziU', button: 'Забронировать дату' },
];
