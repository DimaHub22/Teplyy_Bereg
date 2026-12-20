import { InjectionToken } from '@angular/core';

/** Минимальный интерфейс ответа Express, доступный при SSR (для кода 404 и т. п.). */
export interface ServerResponseLike {
  status(code: number): unknown;
  setHeader(name: string, value: string): unknown;
}

export const RESPONSE = new InjectionToken<ServerResponseLike>('RESPONSE');
