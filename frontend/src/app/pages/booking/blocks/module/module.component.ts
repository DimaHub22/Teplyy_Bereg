import { ChangeDetectionStrategy, Component } from '@angular/core';
import { BnovoModuleComponent } from '../../../../features/booking/bnovo-module/bnovo-module.component';

/** Модуль онлайн-бронирования Bnovo (T131 оригинала): номера, даты, цены и оплата — на стороне Bnovo. */
@Component({
  selector: 'tb-booking-module',
  standalone: true,
  imports: [BnovoModuleComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="bm" aria-labelledby="booking-title">
      <h1 id="booking-title" class="visually-hidden">Онлайн-бронирование номеров и домиков «Тёплый берег»</h1>
      <tb-bnovo-module />
    </section>
  `,
  styles: `
    :host { display: block; padding: 150px 20px 60px; min-height: 70vh; }
    .bm { max-width: 1160px; margin: 0 auto; }
    .bm__fallback { font: 16px/1.5 var(--t-text-font); }
    @media (max-width: 960px) { :host { padding-top: 100px; } }
  `,
})
export class BookingModuleComponent {}
