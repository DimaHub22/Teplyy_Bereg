import { DestroyRef, Directive, ElementRef, afterNextRender, inject } from '@angular/core';

/**
 * Режим «масштабировать по ширине окна» (data-artboard-upscale="window"):
 * композиция блока пропорционально увеличивается/уменьшается вместе с окном.
 * Коэффициент = ширина окна / ширина макета текущего брейкпоинта.
 * Элементы масштабируются CSS-свойством zoom через переменную --zoom.
 */
@Directive({ selector: '[tbArtboardScale]', standalone: true })
export class ArtboardScaleDirective {
  private readonly el = inject(ElementRef<HTMLElement>);

  constructor() {
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      const board = this.el.nativeElement as HTMLElement;
      const apply = () => {
        const screens = (board.dataset['artboardScreens'] || '320,480,640,960,1200').split(',').map(Number).sort((a, b) => a - b);
        const w = board.clientWidth || window.innerWidth;
        const design = [...screens].reverse().find((bp) => w >= bp) ?? screens[0];
        const zoom = w / design;
        board.style.removeProperty('height');
        board.style.setProperty('--zoom', '1');
        const h = parseFloat(getComputedStyle(board).height);
        board.style.setProperty('--zoom', String(zoom));
        board.classList.add('canvas__board--scaled');
        if (h) {
          const scaled = `${Math.round(h * zoom)}px`;
          board.style.height = scaled;
          board.querySelectorAll<HTMLElement>(':scope > .canvas__backdrop, :scope > .canvas__tint').forEach((c) => (c.style.height = scaled));
        }
      };
      apply();
      const ro = new ResizeObserver(() => apply());
      ro.observe(document.documentElement);
      destroyRef.onDestroy(() => ro.disconnect());
    });
  }
}
