import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SeoService } from '../../core/services/seo.service';
import { PAGES } from '../../core/config/pages.config';
import { RESPONSE } from '../../core/tokens/response.token';
import { SiteFooterComponent } from '../../layout/footer/site-footer.component';
import { SiteHeaderComponent } from '../../layout/header/site-header.component';
import { MAIN_NAV } from '../../layout/nav.config';

@Component({
  selector: 'tb-not-found-page',
  standalone: true,
  imports: [RouterLink, SiteHeaderComponent, SiteFooterComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <tb-site-header [solid]="true" />
    <main id="main" class="nf">
      <p class="nf__code" aria-hidden="true">404</p>
      <h1 class="nf__title ds-h2 ds-upper">Страница не найдена</h1>
      <p class="nf__text">Возможно, адрес изменился или в нём опечатка. Вот куда можно перейти:</p>
      <ul class="nf__links" role="list">
        <li><a routerLink="/">Главная</a></li>
        @for (item of internal; track item.label) {
          <li><a [routerLink]="item.link" [fragment]="item.fragment">{{ item.label }}</a></li>
        }
        <li><a routerLink="/booking">Бронирование</a></li>
      </ul>
    </main>
    <tb-site-footer />
  `,
  styles: `
    :host { display: block; --header-bg: var(--ds-forest-900); }
    .nf { display: grid; justify-items: center; gap: var(--ds-space-4); min-height: 60vh; align-content: center; padding: var(--ds-space-9) var(--ds-gutter); background: var(--ds-bg); color: var(--ds-text); text-align: center; }
    .nf__code { margin: 0; font: 400 clamp(5rem, 3rem + 10vw, 9rem) / 1 var(--ds-font-display); color: var(--ds-forest-700); opacity: .18; }
    .nf__title { margin: 0; }
    .nf__text { margin: 0; max-width: 32rem; font-size: var(--ds-fs-lead); color: var(--ds-text-muted); }
    .nf__links { display: flex; flex-wrap: wrap; justify-content: center; gap: var(--ds-space-3); margin: var(--ds-space-3) 0 0; padding: 0; list-style: none; }
    .nf__links a { display: inline-block; padding: 0.75rem 1.375rem; border: 1.5px solid var(--ds-forest-700); border-radius: var(--ds-radius-pill); color: var(--ds-forest-800); text-decoration: none; font: 600 var(--ds-fs-small) / 1 var(--ds-font-body); }
    .nf__links a:hover { background: var(--ds-forest-700); color: var(--ds-white); }
  `,
})
export class NotFoundPageComponent {
  protected readonly internal = MAIN_NAV.filter((i) => !i.external);

  constructor() {
    inject(SeoService).apply(PAGES['notFound']);
    inject(RESPONSE, { optional: true })?.status(404);
  }
}
