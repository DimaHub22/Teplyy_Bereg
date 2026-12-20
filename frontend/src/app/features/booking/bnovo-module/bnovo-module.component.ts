import { ChangeDetectionStrategy, Component, afterNextRender, inject, signal } from '@angular/core';
import { ScriptLoader } from '../../../core/utils/script-loader';
import { environment } from '../../../../environments/environment';

declare global {
  interface Window { BookingIframe?: new (opts: Record<string, unknown>) => { init: () => void } }
}

/**
 * Модуль онлайн-бронирования Bnovo (iframe) — как на странице /booking оригинала.
 * Параметры поиска (даты, гости, onlyrooms) Bnovo читает из адресной строки.
 */
@Component({
  selector: 'tb-bnovo-module',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div id="booking_iframe" class="bnovo-module">
      @if (state() === 'loading') { <p class="bnovo-module__state" role="status">Загружаем модуль бронирования…</p> }
      @if (state() === 'error') {
        <p class="bnovo-module__state" role="alert">
          Не удалось загрузить модуль бронирования. Позвоните нам:
          <a href="tel:+79805561112">+7 (980) 556-11-12</a>
        </p>
      }
      <div class="bnovo-module__copy">
        <a href="https://bnovo.ru/bnovo-mb/?utm_source=client_modul_br" target="_blank" rel="noopener">Система управления отелем Биново ©</a>
      </div>
    </div>
  `,
  styles: `
    :host { display: block; }
    .bnovo-module { position: relative; padding-bottom: 30px; min-height: 60vh; }
    @media (min-width: 768px) { .bnovo-module { min-height: 850px; } }
    .bnovo-module__state { font: 400 18px/1.5 var(--t-text-font); color: var(--tb-brown); text-align: center; padding: 40px 0; }
    .bnovo-module__copy { position: absolute; right: 0; bottom: 0; font-size: 12px; opacity: .5; }
    .bnovo-module__copy a { color: #808080; text-decoration: none; }
  `,
})
export class BnovoModuleComponent {
  protected readonly state = signal<'loading' | 'ready' | 'error'>('loading');
  private readonly loader = inject(ScriptLoader);

  constructor() {
    afterNextRender(() => {
      this.loader.load('https://widget.reservationsteps.ru/iframe/library/dist/booking_iframe.js')
        .then(() => {
          const frame = new window.BookingIframe!({
            html_id: 'booking_iframe', uid: environment.bnovoUid, lang: 'ru', width: 'auto', height: 'auto',
            rooms: '', IsMobile: '0', scroll_to_rooms: '0', fixed_header_selector: '',
            fixed_mobile_header_width: 800, fixed_mobile_header_selector: '', fixed_footer_selector: '',
            fixed_mobile_footer_width: 800, fixed_mobile_footer_selector: '',
          });
          frame.init();
          this.state.set('ready');
        })
        .catch(() => this.state.set('error'));
    });
  }
}
