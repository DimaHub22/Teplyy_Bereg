import { ChangeDetectionStrategy, Component, input, signal } from '@angular/core';
import { GalleryImage } from '../gallery.model';

export interface CoverSlide {
  image: GalleryImage;
  title: string;
  text: string;
  href: string;
  button: string;
}

/**
 * Полноэкранный слайдер с текстом и кнопкой (T734 оригинала):
 * затемнение 50 %, стрелки, точки, бесконечная прокрутка, свайп на телефоне.
 * Первый слайд — обычное изображение (LCP-кандидат), остальные грузятся лениво.
 */
@Component({
  selector: 'tb-cover-slider',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './cover-slider.component.html',
  styleUrl: './cover-slider.component.scss',
})
export class CoverSliderComponent {
  readonly slides = input.required<CoverSlide[]>();
  readonly label = input('Слайдер');
  /** Уровень заголовка слайдов (h2 по умолчанию — слайдер не первый экран страницы). */
  protected readonly index = signal(0);
  private x0 = 0;

  go(i: number): void {
    const n = this.slides().length;
    this.index.set(((i % n) + n) % n);
  }

  touchStart(e: TouchEvent): void { this.x0 = e.changedTouches[0].clientX; }
  touchEnd(e: TouchEvent): void {
    const dx = e.changedTouches[0].clientX - this.x0;
    if (Math.abs(dx) > 40) this.go(this.index() + (dx < 0 ? 1 : -1));
  }
}
