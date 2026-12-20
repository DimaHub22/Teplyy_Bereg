import { ChangeDetectionStrategy, Component, ElementRef, afterNextRender, inject, input, signal } from '@angular/core';
import { ScriptLoader } from '../../../core/utils/script-loader';
import { BNOVO_WIDGETS } from '../bnovo.config';

declare global {
  interface Window {
    Bnovo_Widget?: { init: (cb: () => void) => void; open: (id: string, opts: Record<string, string>) => void };
  }
}

let counter = 0;

/**
 * Поисковая форма бронирования Bnovo (выбор дат и гостей) — сохранённая
 * интеграция оригинала. После поиска Bnovo переводит гостя на /booking,
 * где открывается модуль бронирования с выбранными параметрами.
 */
@Component({
  selector: 'tb-bnovo-search',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="bnovo-search" [id]="wrapId">
      <div [id]="widgetId"></div>
      @if (failed()) {
        <a class="bnovo-search__fallback" href="/booking">Выбрать даты и забронировать</a>
      }
    </div>
  `,
  styles: `
    :host { display: block; width: 100%; min-height: 64px; }
    /* Виджет Bnovo на узких экранах выстраивает поля в столбик (≈244px): место резервируется заранее, чтобы страница не прыгала */
    @media (max-width: 975px) { :host { min-height: 244px; } }
    .bnovo-search { position: relative; width: 100%; }
    .bnovo-search__fallback {
      display: inline-flex; align-items: center; justify-content: center; min-height: 52px; padding: 0 32px;
      border-radius: 30px; background: var(--tb-caramel); color: #4a3319; font: 600 16px/1 var(--t-text-font);
      text-decoration: none;
    }
  `,
})
export class BnovoSearchComponent {
  readonly variant = input<string>('index');
  protected readonly widgetId = `_bn_widget_${++counter}`;
  protected readonly wrapId = `bn_wrap_${counter}`;
  protected readonly failed = signal(false);
  private readonly loader = inject(ScriptLoader);
  private readonly host = inject(ElementRef<HTMLElement>);

  constructor() {
    afterNextRender(() => {
      // Подгружаем виджет, когда блок рядом с экраном — не тормозим первую отрисовку
      const io = new IntersectionObserver((entries) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        io.disconnect();
        this.loader.load('https://widget.reservationsteps.ru/js/bnovo.js')
          .then(() => window.Bnovo_Widget!.init(() => window.Bnovo_Widget!.open(this.widgetId, BNOVO_WIDGETS[this.variant()] ?? BNOVO_WIDGETS['index'])))
          .catch(() => this.failed.set(true));
      }, { rootMargin: '400px' });
      io.observe(this.host.nativeElement);
    });
  }
}
