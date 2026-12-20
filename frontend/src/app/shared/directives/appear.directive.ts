import { Directive, ElementRef, afterNextRender, inject, DestroyRef } from '@angular/core';

/**
 * Анимация появления элемента при прокрутке (fadein, fadeinup, zoomin и т.д.).
 * Параметры берутся из data-атрибутов, перенесённых из оригинала:
 * data-animate-style, -duration, -delay, -distance, -scale, -mobile.
 * Начальное скрытие задаёт CSS (styles/_zero.scss) только при наличии html.tb-anim,
 * поэтому без JavaScript и для поисковых роботов контент всегда виден.
 */
@Directive({ selector: '[data-animate-style]', standalone: true })
export class AppearDirective {
  private readonly el = inject(ElementRef<HTMLElement>);

  constructor() {
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      const node = this.el.nativeElement as HTMLElement;
      const d = node.dataset;
      if (d['animateDuration']) node.style.transitionDuration = `${d['animateDuration']}s`;
      if (d['animateDelay']) node.style.transitionDelay = `${d['animateDelay']}s`;
      if (d['animateDistance']) node.style.setProperty('--anim-distance', `${d['animateDistance']}px`);
      if (d['animateScale']) node.style.setProperty('--anim-scale', d['animateScale']);

      const mobileOff = window.innerWidth < 980 && d['animateMobile'] !== 'y';
      if (mobileOff || !('IntersectionObserver' in window)) {
        node.classList.add('is-animated');
        return;
      }
      const io = new IntersectionObserver(
        (entries) => {
          for (const e of entries) {
            if (e.isIntersecting) {
              node.classList.add('is-animated');
              io.disconnect();
            }
          }
        },
        { rootMargin: '0px 0px -8% 0px', threshold: 0 },
      );
      io.observe(node);
      destroyRef.onDestroy(() => io.disconnect());
    });
  }
}
