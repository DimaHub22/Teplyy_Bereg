import { ChangeDetectionStrategy, Component, HostListener, computed, inject } from '@angular/core';
import { LightboxService } from './lightbox.service';
import { GalleryImage } from '../gallery.model';

@Component({
  selector: 'tb-lightbox',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (lb.open()) {
      <div class="lb" role="dialog" aria-modal="true" aria-label="Просмотр фотографий" (click)="onBackdrop($event)"
           (touchstart)="touchStart($event)" (touchend)="touchEnd($event)">
        <img class="lb__img" [src]="current()?.src" [alt]="current()?.alt" />
        <p class="lb__count" aria-live="polite">{{ lb.index() + 1 }} / {{ lb.images().length }}</p>
        <button type="button" class="lb__btn lb__close" aria-label="Закрыть" (click)="lb.close()">×</button>
        @if (lb.images().length > 1) {
          <button type="button" class="lb__btn lb__prev" aria-label="Предыдущее фото" (click)="lb.next(-1)">‹</button>
          <button type="button" class="lb__btn lb__next" aria-label="Следующее фото" (click)="lb.next(1)">›</button>
        }
      </div>
    }
  `,
  styles: `
    .lb { position: fixed; inset: 0; z-index: 2500; display: flex; align-items: center; justify-content: center;
      background: rgba(0,0,0,.92); animation: fade .2s ease; }
    .lb__img { max-width: calc(100vw - 120px); max-height: calc(100vh - 100px); object-fit: contain; user-select: none; }
    .lb__count { position: absolute; top: 20px; left: 24px; margin: 0; color: #fff; font: 400 14px/1 var(--t-text-font); opacity: .8; }
    .lb__btn { position: absolute; width: 52px; height: 52px; border: 0; border-radius: 50%; background: rgba(255,255,255,.12);
      color: #fff; font: 300 34px/1 var(--t-text-font); cursor: pointer; display: flex; align-items: center; justify-content: center; }
    .lb__btn:hover { background: rgba(255,255,255,.25); }
    .lb__close { top: 12px; right: 12px; }
    .lb__prev { left: 16px; top: 50%; transform: translateY(-50%); }
    .lb__next { right: 16px; top: 50%; transform: translateY(-50%); }
    @media (max-width: 640px) {
      .lb__img { max-width: 100vw; max-height: calc(100vh - 140px); }
      .lb__prev, .lb__next { top: auto; bottom: 20px; transform: none; }
    }
    @keyframes fade { from { opacity: 0; } }
  `,
})
export class LightboxComponent {
  protected readonly lb = inject(LightboxService);
  protected readonly current = computed<GalleryImage | undefined>(() => this.lb.images()[this.lb.index()]);
  private x0 = 0;

  @HostListener('document:keydown', ['$event'])
  onKey(e: KeyboardEvent): void {
    if (!this.lb.open()) return;
    if (e.key === 'Escape') this.lb.close();
    if (e.key === 'ArrowRight') this.lb.next(1);
    if (e.key === 'ArrowLeft') this.lb.next(-1);
  }

  onBackdrop(e: MouseEvent): void { if (e.target === e.currentTarget) this.lb.close(); }
  touchStart(e: TouchEvent): void { this.x0 = e.changedTouches[0].clientX; }
  touchEnd(e: TouchEvent): void {
    const dx = e.changedTouches[0].clientX - this.x0;
    if (Math.abs(dx) > 50) this.lb.next(dx < 0 ? 1 : -1);
  }
}
