export interface Breadcrumb { name: string; path: string }

export interface PageMeta {
  /** Путь без домена, начинается с «/» */
  path: string;
  title: string;
  description: string;
  /** Абсолютный или корневой путь к картинке превью 1200×630 */
  ogImage: string;
  ogType?: 'website' | 'article';
  robots?: string;
  breadcrumbs?: Breadcrumb[];
  /** Дополнительная разметка JSON-LD для страницы */
  schema?: (siteUrl: string) => Record<string, unknown>[];
  /** Показывать в sitemap.xml */
  sitemap?: boolean;
  changefreq?: 'daily' | 'weekly' | 'monthly' | 'yearly';
  priority?: number;
}
