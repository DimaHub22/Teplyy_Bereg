import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/** Полноширинное фото-разделитель с эффектом параллакса (T148 оригинала). На сенсорных экранах — без параллакса. */
@Component({
  selector: 'tb-cover-image',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<div class="ci" role="img" [attr.aria-label]="alt()" [style.background-image]="'url(' + src() + ')'" [style.height]="height()"></div>`,
  styles: `
    :host { display: block; }
    .ci { width: 100%; background-size: cover; background-position: center; background-attachment: fixed; }
    @media (hover: none), (max-width: 1024px) { .ci { background-attachment: scroll; } }
  `,
})
export class CoverImageComponent {
  readonly src = input.required<string>();
  readonly alt = input('');
  readonly height = input('70vh');
}
