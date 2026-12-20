import { ChangeDetectionStrategy, Component, ElementRef, PLATFORM_ID, afterNextRender, computed, inject, input, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';

/**
 * Карта Яндекса (T117 оригинала). Встраивается официальным виджетом
 * yandex.ru/map-widget — без API-ключа и тяжёлого JS API. Подключается
 * только при приближении к блоку; до этого показывается заглушка со ссылкой.
 */
@Component({
  selector: 'tb-yandex-map',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (load()) {
      @for (e of [epoch()]; track e) {
        <iframe class="ym__frame" [src]="src()" [title]="title()" allowfullscreen referrerpolicy="no-referrer-when-downgrade" (load)="check()"></iframe>
      }
    } @else {
      <a class="ym__stub" [href]="link()" target="_blank" rel="noopener">Открыть карту: {{ title() }}</a>
    }
  `,
  styles: `
    :host { display: block; position: relative; height: var(--ym-h, 60vh); min-height: 360px; background: rgb(229, 227, 223); overflow: hidden; }
    .ym__frame { position: absolute; inset: 0; width: 100%; height: 100%; border: 0; display: block; }
    .ym__stub { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; color: #3c291b; font: 500 16px/1.4 var(--t-text-font); }
  `,
})
export class YandexMapComponent {
  readonly lat = input.required<number>();
  readonly lng = input.required<number>();
  readonly zoom = input(15);
  readonly title = input('Комплекс отдыха «Тёплый берег» на карте');
  readonly link = input('https://yandex.ru/maps/-/CXUHQHJY');
  protected readonly load = signal(false);
  /** Виджет Яндекса не перерисовывается при смене размера окна, поэтому при заметном изменении ширины iframe создаётся заново */
  protected readonly epoch = signal(0);
  private readonly sanitizer = inject(DomSanitizer);
  protected readonly src = computed<SafeResourceUrl>(() => {
    const ll = `${this.lng()},${this.lat()}`;
    return this.sanitizer.bypassSecurityTrustResourceUrl(`https://yandex.ru/map-widget/v1/?ll=${ll}&z=${this.zoom()}&pt=${ll},pm2rdm&lang=ru_RU`);
  });

  private readonly hostEl = inject(ElementRef<HTMLElement>);
  private size = '';
  private timer: ReturnType<typeof setTimeout> | undefined;

  private measure(): string {
    const el = this.hostEl.nativeElement as HTMLElement;
    return `${el.clientWidth}x${el.clientHeight}`;
  }

  /** Размер, с которым создан iframe, запоминается; если после загрузки или смены окна он другой, iframe создаётся заново */
  protected check(): void { this.schedule(); }

  private schedule(): void {
    clearTimeout(this.timer);
    this.timer = setTimeout(() => {
      if (!this.load()) return;
      const now = this.measure();
      if (this.size && now !== this.size) this.epoch.update((v) => v + 1);
      this.size = now;
    }, 300);
  }

  constructor() {
    const host = this.hostEl;
    const isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
    afterNextRender(() => {
      if (!isBrowser) return;
      const io = new IntersectionObserver((entries) => {
        if (entries.some((e) => e.isIntersecting)) { this.size = this.measure(); this.load.set(true); io.disconnect(); }
      }, { rootMargin: '700px 0px' });
      io.observe(host.nativeElement);
      new ResizeObserver(() => this.schedule()).observe(host.nativeElement);
      window.addEventListener('resize', () => this.schedule());
    });
  }
}
