import { Injectable, signal } from '@angular/core';

export type StayTab = 'hotel' | 'cottages';

/** Переключатель «Номера / Домики» на главной (мод NLM113 в оригинале). */
@Injectable({ providedIn: 'root' })
export class StayTabService {
  readonly tab = signal<StayTab>('hotel');
}
