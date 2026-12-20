import { ChangeDetectionStrategy, Component, DestroyRef, ElementRef, afterNextRender, inject, input, signal, viewChild } from '@angular/core';
import { GalleryImage } from '../gallery.model';
import { LightboxService } from '../lightbox/lightbox.service';

/**
 * Горизонтальная галерея с перетаскиванием (блоки «glx» оригинала у домиков,
 * бассейна и кафе). В оригинале на странице было 8 галерей с одинаковыми id,
 * поэтому кнопки и прогресс работали только у первой — здесь каждая галерея
 * независима. Сохранены «пружинящий» наклон карточек при прокрутке,
 * кнопки назад/вперёд и индикатор прогресса.
 */
@Component({
  selector: 'tb-drag-gallery',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './drag-gallery.component.html',
  styleUrl: './drag-gallery.component.scss',
  host: { '[style.--c-bg]': 'background()' },
})
export class DragGalleryComponent {
  readonly images = input.required<GalleryImage[]>();
  readonly background = input('#F5F0E7');
  readonly label = input('Фотогалерея');
  protected readonly progress = signal(0);
  private readonly track = viewChild.required<ElementRef<HTMLElement>>('track');
  private readonly lightbox = inject(LightboxService);
  private dragged = false;

  constructor() {
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      const el = this.track().nativeElement;
      let down = false, x0 = 0, s0 = 0, lastLeft = el.scrollLeft, vel = 0, skew = 0, raf = 0;
      const cards = () => Array.from(el.querySelectorAll<HTMLElement>('.glx__card'));
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const step = () => {
        const target = Math.max(-16, Math.min(16, vel * -0.45));
        skew += (target - skew) * 0.11;
        vel *= 0.81;
        const sy = Math.max(0.94, 1 - Math.abs(vel) * 0.002);
        for (const c of cards()) c.style.transform = Math.abs(skew) < 0.04 ? '' : `skewX(${skew.toFixed(2)}deg) scaleY(${sy.toFixed(3)})`;
        raf = Math.abs(skew) < 0.04 && Math.abs(vel) < 0.08 ? 0 : requestAnimationFrame(step);
      };
      const onScroll = () => {
        const max = el.scrollWidth - el.clientWidth;
        this.progress.set(max > 0 ? (el.scrollLeft / max) * 100 : 0);
        vel = el.scrollLeft - lastLeft;
        lastLeft = el.scrollLeft;
        if (!reduced && !raf) raf = requestAnimationFrame(step);
      };
      const onDown = (e: PointerEvent) => {
        if (e.pointerType !== 'mouse') return; // на сенсорных экранах — нативная прокрутка
        down = true; this.dragged = false; x0 = e.clientX; s0 = el.scrollLeft;
        el.style.scrollBehavior = 'auto';
      };
      const onMove = (e: PointerEvent) => {
        if (!down) return;
        const dx = e.clientX - x0;
        if (Math.abs(dx) > 4) this.dragged = true;
        el.scrollLeft = s0 - dx;
      };
      const onUp = () => { down = false; el.style.scrollBehavior = ''; };
      el.addEventListener('scroll', onScroll, { passive: true });
      el.addEventListener('pointerdown', onDown);
      window.addEventListener('pointermove', onMove);
      window.addEventListener('pointerup', onUp);
      onScroll();
      destroyRef.onDestroy(() => {
        cancelAnimationFrame(raf);
        window.removeEventListener('pointermove', onMove);
        window.removeEventListener('pointerup', onUp);
      });
    });
  }

  protected round = Math.round;

  protected scrollBy(dir: 1 | -1): void {
    const el = this.track().nativeElement;
    el.scrollBy({ left: dir * Math.max(240, el.clientWidth * 0.6), behavior: 'smooth' });
  }

  protected open(i: number, e: MouseEvent): void {
    if (this.dragged) { e.preventDefault(); this.dragged = false; return; }
    this.lightbox.show(this.images(), i);
  }
}
