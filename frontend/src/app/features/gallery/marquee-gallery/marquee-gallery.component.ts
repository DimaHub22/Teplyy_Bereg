import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { GalleryImage } from '../gallery.model';
import { LightboxService } from '../lightbox/lightbox.service';

/**
 * Бегущая лента фотографий (T552 + мод NLM095 оригинала): бесконечная прокрутка,
 * пауза при наведении, увеличение по клику. Реализована на CSS-анимации
 * с дублированием ленты, без JavaScript-таймеров.
 */
@Component({
  selector: 'tb-marquee-gallery',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="mq" [style.--mq-duration]="duration() + 's'" [style.--mq-duration-mobile]="durationMobile() + 's'">
      <ul class="mq__track" role="list">
        @for (img of loop(); track $index) {
          <li class="mq__tile" [attr.aria-hidden]="$index >= images().length ? 'true' : null">
            <button type="button" class="mq__btn" [attr.tabindex]="$index >= images().length ? -1 : null"
                    [attr.aria-label]="'Открыть фото: ' + img.alt" (click)="open($index)">
              <img [src]="img.src" [alt]="$index >= images().length ? '' : img.alt" [width]="img.width" [height]="img.height" loading="lazy" decoding="async" />
            </button>
          </li>
        }
      </ul>
    </div>
  `,
  styleUrl: './marquee-gallery.component.scss',
})
export class MarqueeGalleryComponent {
  readonly images = input.required<GalleryImage[]>();
  readonly duration = input(90);
  readonly durationMobile = input(50);
  private readonly lightbox = inject(LightboxService);
  protected readonly loop = computed(() => [...this.images(), ...this.images()]);

  open(i: number): void {
    this.lightbox.show(this.images(), i % this.images().length);
  }
}
