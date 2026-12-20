import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import { Injectable, PLATFORM_ID, inject, signal } from '@angular/core';

export type ModalKind = 'callback' | null;

/** Глобальное состояние интерфейса: мобильное меню, модальные окна, прокрутка. */
@Injectable({ providedIn: 'root' })
export class UiService {
  private readonly doc = inject(DOCUMENT);
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

  readonly menuOpen = signal(false);
  readonly modal = signal<ModalKind>(null);
  readonly modalSource = signal<string>('');

  openMenu(event?: Event): void {
    event?.preventDefault();
    this.menuOpen.set(true);
    this.lockScroll(true);
  }

  closeMenu(): void {
    this.menuOpen.set(false);
    if (!this.modal()) this.lockScroll(false);
  }

  toggleMenu(): void {
    this.menuOpen() ? this.closeMenu() : this.openMenu();
  }

  openModal(kind: Exclude<ModalKind, null>, source = '', event?: Event): void {
    event?.preventDefault();
    this.menuOpen.set(false);
    this.modalSource.set(source);
    this.modal.set(kind);
    this.lockScroll(true);
  }

  closeModal(): void {
    this.modal.set(null);
    this.lockScroll(false);
  }

  scrollTop(event?: Event): void {
    event?.preventDefault();
    if (this.isBrowser) this.doc.defaultView?.scrollTo({ top: 0, behavior: 'smooth' });
  }

  private lockScroll(lock: boolean): void {
    if (this.isBrowser) this.doc.body.style.overflow = lock ? 'hidden' : '';
  }
}
