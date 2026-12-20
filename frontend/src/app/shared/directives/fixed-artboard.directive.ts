import { DestroyRef, Directive, ElementRef, afterNextRender, inject } from '@angular/core';

/**
 * Закреплённая панель (data-artboard-pos="fixed"): после прокрутки на
 * data-artboard-fixed-trigger пикселей блок фиксируется сверху и выезжает
 * (appear-anim="fixslide"), при возврате наверх — скрывается.
 */
@Directive({ selector: '[tbFixedArtboard]', standalone: true, host: { class: 'tb-fixed-artboard' } })
export class FixedArtboardDirective {
  private readonly el = inject(ElementRef<HTMLElement>);

  constructor() {
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      const board = this.el.nativeElement as HTMLElement;
      const trigger = () => {
        const w = window.innerWidth;
        const small = w < 480 ? board.dataset['artboardFixedTriggerRes-320'] ?? board.getAttribute('data-artboard-fixed-trigger-res-320') : null;
        return Number(small ?? board.dataset['artboardFixedTrigger'] ?? 0);
      };
      const onScroll = () => board.classList.toggle('tb-fixed-artboard_active', window.scrollY > trigger());
      window.addEventListener('scroll', onScroll, { passive: true });
      onScroll();
      destroyRef.onDestroy(() => window.removeEventListener('scroll', onScroll));
    });
  }
}
