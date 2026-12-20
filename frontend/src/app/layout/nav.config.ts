import { SITE } from '../core/config/site.config';

export interface NavItem { label: string; link?: string; href?: string; fragment?: string; external?: boolean }

/**
 * Главное меню. В оригинале «Ресторан» и «Отель» ведут на отдельные сайты
 * комплекса, «Контакты» — к блоку контактов главной. Пункт «Пикник-парк»
 * в оригинале не вёл никуда (страницы нет) и убран до появления страницы.
 */
export const MAIN_NAV: NavItem[] = [
  { label: 'Ресторан', href: SITE.external.restaurant, external: true },
  { label: 'Отель', href: SITE.external.hotel, external: true },
  { label: 'Домики', link: '/domikivroshe' },
  { label: 'Баня', link: '/teploipar' },
  { label: 'Яхт-клуб', link: '/sunnyside' },
  { label: 'Бассейн и пляж', link: '/poolbeach' },
  { label: 'Семейное кафе', link: '/vkusnokakdoma' },
  { label: '3D-тур', href: SITE.external.tour3d, external: true },
  { label: 'Контакты', link: '/', fragment: 'contacts' },
];
