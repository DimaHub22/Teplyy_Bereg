import { Injectable, signal } from '@angular/core';
import { GalleryImage } from '../gallery.model';

/** Полноэкранный просмотр фотографий (аналог tilda-zoom). */
@Injectable({ providedIn: 'root' })
export class LightboxService {
  readonly images = signal<GalleryImage[]>([]);
  readonly index = signal(0);
  readonly open = signal(false);

  show(images: GalleryImage[], index = 0): void {
    this.images.set(images);
    this.index.set(index);
    this.open.set(true);
    document.body.style.overflow = 'hidden';
  }

  close(): void {
    this.open.set(false);
    document.body.style.overflow = '';
  }

  next(step = 1): void {
    const n = this.images().length;
    if (n) this.index.set((this.index() + step + n) % n);
  }
}
