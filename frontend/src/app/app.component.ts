import { ViewportScroller } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { AnalyticsService } from './core/services/analytics.service';
import { UiService } from './core/services/ui.service';
import { CallbackModalComponent } from './features/modals/callback-modal/callback-modal.component';
import { CookieBannerComponent } from './shared/components/cookie-banner/cookie-banner.component';
import { LightboxComponent } from './features/gallery/lightbox/lightbox.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, CallbackModalComponent, CookieBannerComponent, LightboxComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <a class="skip-link" href="#main">Перейти к содержимому</a>
    <router-outlet />
    @if (ui.modal() === 'callback') {
      <tb-callback-modal />
    }
    <tb-lightbox />
    <tb-cookie-banner />
  `,
  styles: `
    .skip-link { position: absolute; left: 8px; top: -60px; z-index: 3000; padding: 10px 16px; border-radius: 8px;
      background: #3c291b; color: #fff; font: 600 14px/1 var(--t-text-font); text-decoration: none; }
    .skip-link:focus { top: 8px; }
  `,
})
export class AppComponent {
  protected readonly ui = inject(UiService);
  constructor() {
    inject(AnalyticsService).init();
    // Якорные переходы Angular считает сам и не учитывает scroll-margin: добавляем высоту липкой подполосы страницы направления
    inject(ViewportScroller).setOffset(() => {
      const bar = typeof document === 'undefined' ? null : document.querySelector('tb-page-subnav');
      const sticky = bar && getComputedStyle(bar).position === 'sticky';
      return [0, sticky ? Math.round(bar.getBoundingClientRect().height) + 8 : 0];
    });
  }
}
