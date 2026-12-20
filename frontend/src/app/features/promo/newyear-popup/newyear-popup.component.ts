import { ChangeDetectionStrategy, Component, DestroyRef, ElementRef, HostListener, PLATFORM_ID, afterNextRender, inject, input, signal, viewChild } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { RouterLink } from '@angular/router';

const STORAGE_KEY = 'vb-pop-ny-dismissed';

/**
 * Поп-ап «Новогодняя ночь на тёплом берегу».
 * Отличия от оригинала: показывается не раньше чем через `delay` мс после загрузки
 * и только когда пользователь начал взаимодействовать со страницей (прокрутка),
 * не перекрывает первый экран при входе; закрытие запоминается на сессию;
 * автоматически скрывается после даты окончания акции.
 */
@Component({
  selector: 'tb-newyear-popup',
  standalone: true,
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './newyear-popup.component.scss',
  template: `
    @if (render()) {
      <section class="vb-pop-ny" aria-label="Новогоднее предложение">
        <div class="vb-pop-ny__backdrop" [class.vb-pop-ny__backdrop--visible]="visible()" aria-hidden="true" (click)="hide()"></div>
        <div #dialog class="vb-pop-ny__dialog" [class.vb-pop-ny__dialog--visible]="visible()" role="dialog" aria-modal="true"
             aria-labelledby="vb-pop-ny-title" [attr.aria-hidden]="visible() ? 'false' : 'true'" [attr.inert]="visible() ? null : ''">
          <button type="button" class="vb-pop-ny__close" aria-label="Закрыть предложение" (click)="hide()">
            <span class="vb-pop-ny__close-icon" aria-hidden="true"></span>
          </button>
          <div class="vb-pop-ny__media">
            <div class="vb-pop-ny__media-item">
              <img class="vb-pop-ny__image" src="/assets/images/home/home-newyear-promo-1.webp" alt="Новогодняя ночь на «Тёплом берегу»" width="1536" height="1024" loading="lazy" />
              <div class="vb-pop-ny__media-overlay" aria-hidden="true"></div>
              <span class="vb-pop-ny__media-tag">Новый год 2027</span>
            </div>
          </div>
          <div class="vb-pop-ny__body">
            <p class="vb-pop-ny__eyebrow">Эксклюзивное предложение</p>
            <h2 class="vb-pop-ny__title" id="vb-pop-ny-title">Новогодняя ночь на тёплом берегу</h2>
            <ul class="vb-pop-ny__features" aria-label="Что включено">
              @for (f of features; track f) {
                <li class="vb-pop-ny__feature"><span class="vb-pop-ny__feature-dot" aria-hidden="true"></span>{{ f }}</li>
              }
            </ul>
            <a routerLink="/happynewyear2027" class="vb-pop-ny__cta" (click)="hide()">
              Узнать больше <span class="vb-pop-ny__cta-arrow" aria-hidden="true"></span>
            </a>
          </div>
        </div>
      </section>
    }
  `,
})
export class NewyearPopupComponent {
  /** Задержка показа после первой прокрутки, мс. */
  readonly delay = input(5000);
  /** Последний день показа (включительно). */
  readonly until = input('2027-01-01');

  protected readonly features = ['Панорамный ресторан', 'Новогодняя программа', 'Праздничное меню', 'Розыгрыши и подарки', 'Дед Мороз и Снегурочка', 'DJ'];
  protected readonly render = signal(false);
  protected readonly visible = signal(false);
  private readonly dialog = viewChild<ElementRef<HTMLElement>>('dialog');
  private lastFocused: HTMLElement | null = null;

  constructor() {
    const isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      if (!isBrowser || this.dismissed() || new Date() > new Date(this.until() + 'T23:59:59')) return;
      let timer = 0;
      const arm = () => {
        window.removeEventListener('scroll', arm);
        this.render.set(true);
        timer = window.setTimeout(() => this.show(), this.delay());
      };
      window.addEventListener('scroll', arm, { passive: true, once: true });
      destroyRef.onDestroy(() => { window.removeEventListener('scroll', arm); clearTimeout(timer); this.unlock(); });
    });
  }

  private dismissed(): boolean {
    try { return sessionStorage.getItem(STORAGE_KEY) === '1'; } catch { return false; }
  }

  private show(): void {
    if (this.dismissed()) return;
    this.lastFocused = document.activeElement as HTMLElement | null;
    this.visible.set(true);
    document.body.style.overflow = 'hidden';
    setTimeout(() => this.dialog()?.nativeElement.querySelector<HTMLElement>('.vb-pop-ny__close')?.focus({ preventScroll: true }), 60);
  }

  hide(): void {
    if (!this.visible()) return;
    this.visible.set(false);
    this.unlock();
    try { sessionStorage.setItem(STORAGE_KEY, '1'); } catch { /* приватный режим */ }
    this.lastFocused?.focus?.({ preventScroll: true });
  }

  private unlock(): void {
    if (typeof document !== 'undefined') document.body.style.overflow = '';
  }

  @HostListener('document:keydown', ['$event'])
  onKey(e: KeyboardEvent): void {
    if (!this.visible()) return;
    if (e.key === 'Escape') { this.hide(); return; }
    if (e.key !== 'Tab') return;
    const nodes = this.dialog()?.nativeElement.querySelectorAll<HTMLElement>('a[href], button:not([disabled])');
    if (!nodes?.length) return;
    const first = nodes[0], last = nodes[nodes.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  }
}
