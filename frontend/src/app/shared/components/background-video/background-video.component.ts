import { isPlatformBrowser } from '@angular/common';
import { ChangeDetectionStrategy, Component, PLATFORM_ID, afterNextRender, inject, input, signal } from '@angular/core';

export interface VideoSource { src: string; media?: string; type?: string }

/**
 * Фоновое видео первого экрана. Исправляет дефект оригинала: iframe Kinescope
 * с фиксированными пропорциями оставлял чёрные полосы и не заполнял блок.
 * Здесь — локальный <video> с object-fit: cover, который всегда заполняет
 * контейнер целиком. Постер выводится сразу (элемент LCP), само видео
 * подключается после загрузки страницы, не мешая первой отрисовке.
 */
@Component({
  selector: 'tb-background-video',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <img class="bgv__poster" [src]="poster()" [attr.srcset]="posterSrcset() || null" sizes="100vw"
         [alt]="alt()" fetchpriority="high" decoding="async" width="1920" height="1080" />
    @if (play()) {
      <video class="bgv__video" [class.bgv__video_ready]="ready()" autoplay [muted]="true" muted loop playsinline
             preload="auto" [poster]="poster()" (canplay)="ready.set(true)" aria-hidden="true" tabindex="-1">
        @for (s of sources(); track s.src) {
          <source [src]="s.src" [attr.media]="s.media || null" [type]="s.type || 'video/mp4'" />
        }
      </video>
    }
  `,
  styles: `
    :host { position: absolute; inset: 0; display: block; overflow: hidden; background: #2a1a10; }
    .bgv__poster, .bgv__video {
      position: absolute; inset: 0; width: 100%; height: 100%;
      object-fit: cover; object-position: center; display: block; max-width: none;
    }
    .bgv__video { opacity: 0; transition: opacity .8s ease; }
    .bgv__video_ready { opacity: 1; }
  `,
})
export class BackgroundVideoComponent {
  readonly sources = input<VideoSource[]>([]);
  readonly poster = input.required<string>();
  readonly posterSrcset = input<string>('');
  readonly alt = input<string>('');
  protected readonly play = signal(false);
  protected readonly ready = signal(false);

  constructor() {
    const isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
    afterNextRender(() => {
      if (!isBrowser) return;
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
      if (reduced || saveData) return;
      const start = () => this.play.set(true);
      if (document.readyState === 'complete') setTimeout(start, 300);
      else window.addEventListener('load', () => setTimeout(start, 300), { once: true });
    });
  }
}
