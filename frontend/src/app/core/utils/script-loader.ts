import { DOCUMENT } from '@angular/common';
import { Injectable, inject } from '@angular/core';

/** Однократная загрузка сторонних скриптов (Bnovo, карты) только в браузере. */
@Injectable({ providedIn: 'root' })
export class ScriptLoader {
  private readonly doc = inject(DOCUMENT);
  private readonly cache = new Map<string, Promise<void>>();

  load(src: string): Promise<void> {
    if (!this.cache.has(src)) {
      this.cache.set(src, new Promise<void>((resolve, reject) => {
        const s = this.doc.createElement('script');
        s.src = src;
        s.async = true;
        s.onload = () => resolve();
        s.onerror = () => { this.cache.delete(src); reject(new Error(`Не удалось загрузить ${src}`)); };
        this.doc.body.appendChild(s);
      }));
    }
    return this.cache.get(src)!;
  }
}
