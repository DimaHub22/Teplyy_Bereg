import { Pipe, PipeTransform } from '@angular/core';

/** Оборачивает кавычки «» в span.q (см. _typography.scss), чтобы в заголовках на Anticva они не растягивались. Только для доверенных строк из кода. */
@Pipe({ name: 'quotes', standalone: true })
export class QuotesPipe implements PipeTransform {
  transform(text: string): string {
    return text.replace(/[«»]/g, (c) => `<span class="q">${c}</span>`);
  }
}
