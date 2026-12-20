import { isPlatformBrowser } from '@angular/common';
import { Injectable, PLATFORM_ID, inject, signal } from '@angular/core';
import { Subject } from 'rxjs';

const KEY = 'tb-cookie-consent';

/** Согласие на аналитические cookies (152-ФЗ / рекомендации РКН). */
@Injectable({ providedIn: 'root' })
export class ConsentService {
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  readonly decided = signal(true);
  readonly changes = new Subject<boolean>();

  constructor() {
    if (this.isBrowser) this.decided.set(localStorage.getItem(KEY) !== null);
  }

  analyticsAllowed(): boolean {
    return this.isBrowser && localStorage.getItem(KEY) === 'all';
  }

  set(all: boolean): void {
    if (!this.isBrowser) return;
    localStorage.setItem(KEY, all ? 'all' : 'necessary');
    this.decided.set(true);
    this.changes.next(all);
  }
}
