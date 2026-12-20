import { DOCUMENT } from '@angular/common';
import { Injectable, inject } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';
import { environment } from '../../../environments/environment';
import { SITE } from '../config/site.config';
import { PageMeta } from '../models/page-meta.model';

/**
 * Централизованное управление SEO: title, description, canonical, robots,
 * Open Graph, Twitter Card и JSON-LD. Работает и при SSR/пререндере,
 * поэтому поисковые роботы получают готовые теги в исходном HTML.
 */
@Injectable({ providedIn: 'root' })
export class SeoService {
  private readonly title = inject(Title);
  private readonly meta = inject(Meta);
  private readonly doc = inject(DOCUMENT);
  private readonly siteUrl = environment.siteUrl.replace(/\/$/, '');

  apply(page: PageMeta): void {
    const url = this.absolute(page.path === '/' ? '/' : page.path);
    const image = this.absolute(page.ogImage);
    this.title.setTitle(page.title);
    this.set('name', 'description', page.description);
    this.set('name', 'robots', page.robots ?? 'index, follow, max-image-preview:large');
    this.set('property', 'og:title', page.title);
    this.set('property', 'og:description', page.description);
    this.set('property', 'og:url', url);
    this.set('property', 'og:type', page.ogType ?? 'website');
    this.set('property', 'og:image', image);
    this.set('property', 'og:image:width', '1200');
    this.set('property', 'og:image:height', '630');
    this.set('property', 'og:locale', 'ru_RU');
    this.set('property', 'og:site_name', SITE.name);
    this.set('name', 'twitter:card', 'summary_large_image');
    this.set('name', 'twitter:title', page.title);
    this.set('name', 'twitter:description', page.description);
    this.set('name', 'twitter:image', image);
    this.canonical(url);
    this.jsonLd(this.buildSchema(page, url));
  }

  absolute(path: string): string {
    if (/^https?:\/\//.test(path)) return path;
    return `${this.siteUrl}${path.startsWith('/') ? '' : '/'}${path}`;
  }

  private set(attr: 'name' | 'property', key: string, content: string): void {
    this.meta.updateTag({ [attr]: key, content }, `${attr}="${key}"`);
  }

  private canonical(url: string): void {
    let link = this.doc.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!link) {
      link = this.doc.createElement('link');
      link.setAttribute('rel', 'canonical');
      this.doc.head.appendChild(link);
    }
    link.setAttribute('href', url);
  }

  private jsonLd(data: Record<string, unknown>[]): void {
    this.doc.head.querySelectorAll('script[data-seo="ld"]').forEach((s) => s.remove());
    const script = this.doc.createElement('script');
    script.setAttribute('type', 'application/ld+json');
    script.setAttribute('data-seo', 'ld');
    script.textContent = JSON.stringify(data.length === 1 ? data[0] : { '@context': 'https://schema.org', '@graph': data.map(({ ['@context']: _c, ...rest }) => rest) });
    this.doc.head.appendChild(script);
  }

  private buildSchema(page: PageMeta, url: string): Record<string, unknown>[] {
    const u = this.siteUrl;
    const org = {
      '@context': 'https://schema.org',
      '@type': ['Resort', 'LodgingBusiness'],
      '@id': `${u}/#organization`,
      name: SITE.name,
      alternateName: SITE.shortName,
      url: `${u}/`,
      logo: `${u}${SITE.logo}`,
      image: `${u}/assets/og/home.jpg`,
      telephone: SITE.phones.hotel.tel,
      address: {
        '@type': 'PostalAddress',
        streetAddress: SITE.address.streetAddress,
        addressLocality: SITE.address.addressLocality,
        addressRegion: SITE.address.addressRegion,
        addressCountry: SITE.address.addressCountry,
      },
      geo: { '@type': 'GeoCoordinates', latitude: SITE.geo.latitude, longitude: SITE.geo.longitude },
      hasMap: SITE.external.yandexMap,
      sameAs: [SITE.social.vk],
      petsAllowed: true,
      contactPoint: Object.values(SITE.phones).map((p) => ({
        '@type': 'ContactPoint', telephone: p.tel, contactType: 'reservations', name: p.label, availableLanguage: 'ru',
      })),
    };
    const website = {
      '@context': 'https://schema.org', '@type': 'WebSite', '@id': `${u}/#website`,
      url: `${u}/`, name: SITE.name, inLanguage: 'ru-RU', publisher: { '@id': `${u}/#organization` },
    };
    const webpage = {
      '@context': 'https://schema.org', '@type': 'WebPage', '@id': `${url}#webpage`,
      url, name: page.title, description: page.description, inLanguage: 'ru-RU',
      isPartOf: { '@id': `${u}/#website` }, about: { '@id': `${u}/#organization` },
      primaryImageOfPage: { '@type': 'ImageObject', url: this.absolute(page.ogImage) },
    };
    const list: Record<string, unknown>[] = [org, website, webpage];
    if (page.breadcrumbs?.length) {
      list.push({
        '@context': 'https://schema.org', '@type': 'BreadcrumbList',
        itemListElement: page.breadcrumbs.map((b, i) => ({
          '@type': 'ListItem', position: i + 1, name: b.name, item: this.absolute(b.path),
        })),
      });
    }
    if (page.schema) list.push(...page.schema(u));
    return list;
  }
}
