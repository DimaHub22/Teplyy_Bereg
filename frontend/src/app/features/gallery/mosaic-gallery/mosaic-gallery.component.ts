import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { GalleryImage } from '../gallery.model';
import { LightboxService } from '../lightbox/lightbox.service';

export type MosaicTile = GalleryImage & { desktopRow: string; desktopCol: string; mobileRow: string; mobileCol: string };

/** Галерея-мозаика (T1236 оригинала): сетка 4×N на ПК и 2×N на телефоне, просмотр по клику. */
@Component({
  selector: 'tb-mosaic-gallery',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="mosaic-wrap"><ul class="mosaic" role="list">
      @for (t of tiles(); track t.src; let i = $index) {
        <li class="mosaic__tile" [style.--d-row]="t.desktopRow" [style.--d-col]="t.desktopCol" [style.--m-row]="t.mobileRow" [style.--m-col]="t.mobileCol">
          <button type="button" class="mosaic__btn" [attr.aria-label]="'Открыть фото: ' + t.alt" (click)="open(i)">
            <img [src]="t.src" [alt]="t.alt" [width]="t.width" [height]="t.height" loading="lazy" decoding="async" />
          </button>
        </li>
      }
    </ul></div>
  `,
  styles: `
    :host { display: block; padding: 0 20px; }
    .mosaic-wrap { container-type: inline-size; }
    .mosaic { display: grid; grid-template-columns: repeat(4, 1fr); grid-auto-rows: calc((100cqw - 60px) / 4);
      gap: 20px; margin: 0; padding: 0; list-style: none; }
    .mosaic__tile { grid-row: var(--d-row); grid-column: var(--d-col); min-height: 0; }
    .mosaic__btn { display: block; width: 100%; height: 100%; padding: 0; border: 0; background: #e9dfd2; cursor: zoom-in; overflow: hidden; }
    .mosaic__btn img { display: block; width: 100%; height: 100%; object-fit: cover; transition: transform .6s cubic-bezier(.23,1,.32,1); }
    .mosaic__btn:hover img { transform: scale(1.04); }
    @media (max-width: 640px) {
      :host { padding: 0 10px; }
      .mosaic { grid-template-columns: repeat(2, 1fr); grid-auto-rows: calc((100cqw - 10px) / 2); gap: 10px; }
      .mosaic__tile { grid-row: var(--m-row); grid-column: var(--m-col); }
    }
  `,
})
export class MosaicGalleryComponent {
  readonly tiles = input.required<MosaicTile[]>();
  private readonly lightbox = inject(LightboxService);
  open(i: number): void { this.lightbox.show(this.tiles(), i); }
}
