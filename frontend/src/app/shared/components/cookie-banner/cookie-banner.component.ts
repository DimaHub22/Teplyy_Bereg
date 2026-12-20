import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ConsentService } from '../../../core/services/consent.service';
import { environment } from '../../../../environments/environment';

/** Уведомление о cookies. Показывается, только если подключены счётчики аналитики. */
@Component({
  selector: 'tb-cookie-banner',
  standalone: true,
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (enabled && !consent.decided()) {
      <div class="cookie" role="region" aria-label="Использование cookies">
        <p>Мы используем cookies для работы сайта и статистики посещений. Подробнее — в <a routerLink="/privacy">политике конфиденциальности</a>.</p>
        <div class="cookie__actions">
          <button type="button" class="cookie__btn" (click)="consent.set(true)">Принять</button>
          <button type="button" class="cookie__btn cookie__btn_ghost" (click)="consent.set(false)">Только необходимые</button>
        </div>
      </div>
    }
  `,
  styles: `
    .cookie { position: fixed; left: 16px; right: 16px; bottom: 16px; z-index: 1500; max-width: 560px; margin: 0 auto;
      display: flex; flex-direction: column; gap: 12px; padding: 16px 20px; border-radius: 12px;
      background: var(--tb-brown); color: var(--tb-cream); font: 400 14px/1.45 var(--t-text-font); box-shadow: 0 8px 30px rgba(0,0,0,.25); }
    .cookie p { margin: 0; } .cookie a { color: var(--tb-caramel); }
    .cookie__actions { display: flex; flex-wrap: wrap; gap: 10px; }
    .cookie__btn { min-height: 40px; padding: 0 20px; border-radius: 30px; border: 1px solid var(--tb-caramel);
      background: var(--tb-caramel); color: var(--tb-brown); font: 600 14px/1 var(--t-text-font); cursor: pointer; }
    .cookie__btn_ghost { background: transparent; color: var(--tb-cream); }
  `,
})
export class CookieBannerComponent {
  protected readonly consent = inject(ConsentService);
  protected readonly enabled = !!(environment.yandexMetrikaId || environment.ga4Id);
}
