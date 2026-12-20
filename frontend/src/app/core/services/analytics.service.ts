import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import { Injectable, PLATFORM_ID, inject } from '@angular/core';
import { NavigationEnd, Router } from '@angular/router';
import { filter } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ConsentService } from './consent.service';

type Goal = 'phone_click' | 'email_click' | 'booking_open' | 'lead_submit' | 'lead_start' | 'messenger_click' | 'cta_click';

declare global {
  interface Window {
    ym?: (id: number, method: string, ...args: unknown[]) => void;
    gtag?: (...args: unknown[]) => void;
    dataLayer?: unknown[];
  }
}

/**
 * Яндекс Метрика и Google Analytics 4. Идентификаторы — только из environment
 * (заполняются при сборке). Счётчики загружаются после согласия на cookies.
 * Цели: звонок, email, переход к бронированию, отправка заявки, мессенджеры.
 */
@Injectable({ providedIn: 'root' })
export class AnalyticsService {
  private readonly doc = inject(DOCUMENT);
  private readonly router = inject(Router);
  private readonly consent = inject(ConsentService);
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  private loaded = false;

  init(): void {
    if (!this.isBrowser) return;
    this.doc.addEventListener('click', (e) => this.onClick(e), { capture: true, passive: true });
    if (this.consent.analyticsAllowed()) this.load();
    this.consent.changes.subscribe((ok) => ok && this.load());
    this.router.events.pipe(filter((e): e is NavigationEnd => e instanceof NavigationEnd)).subscribe((e) => this.pageView(e.urlAfterRedirects));
  }

  goal(name: Goal, params: Record<string, unknown> = {}): void {
    if (!this.isBrowser || !this.loaded) return;
    const ym = Number(environment.yandexMetrikaId);
    if (ym && window.ym) window.ym(ym, 'reachGoal', name, params);
    if (environment.ga4Id && window.gtag) window.gtag('event', name, params);
  }

  private pageView(url: string): void {
    if (!this.loaded) return;
    const ym = Number(environment.yandexMetrikaId);
    if (ym && window.ym) window.ym(ym, 'hit', url);
    if (environment.ga4Id && window.gtag) window.gtag('event', 'page_view', { page_path: url });
  }

  private onClick(e: MouseEvent): void {
    const a = (e.target as HTMLElement | null)?.closest?.('a');
    if (!a) return;
    const href = a.getAttribute('href') || '';
    if (href.startsWith('tel:')) this.goal('phone_click', { phone: href.slice(4) });
    else if (href.startsWith('mailto:')) this.goal('email_click');
    else if (href.includes('/booking') || href.includes('reservationsteps')) this.goal('booking_open');
    else if (/max\.ru|vk\.(com|ru)|t\.me|wa\.me/.test(href)) this.goal('messenger_click', { href });
  }

  private load(): void {
    if (this.loaded) return;
    this.loaded = true;
    const ym = environment.yandexMetrikaId;
    if (ym) {
      const s = this.doc.createElement('script');
      s.async = true;
      s.src = 'https://mc.yandex.ru/metrika/tag.js';
      this.doc.head.appendChild(s);
      const w = window as unknown as Record<string, unknown>;
      w['ym'] = w['ym'] || function (...args: unknown[]) { ((w['ym'] as { a?: unknown[] }).a ||= []).push(args); };
      (w['ym'] as { l?: number }).l = Date.now();
      window.ym!(Number(ym), 'init', { clickmap: true, trackLinks: true, accurateTrackBounce: true, webvisor: false, defer: true });
    }
    if (environment.ga4Id) {
      const s = this.doc.createElement('script');
      s.async = true;
      s.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(environment.ga4Id)}`;
      this.doc.head.appendChild(s);
      window.dataLayer = window.dataLayer || [];
      window.gtag = function (...args: unknown[]) { window.dataLayer!.push(args); };
      window.gtag('js', new Date());
      window.gtag('config', environment.ga4Id, { send_page_view: false, anonymize_ip: true });
    }
    this.pageView(this.router.url);
  }
}
