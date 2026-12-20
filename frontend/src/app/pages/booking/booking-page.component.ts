// Сгенерировано tools/tilda-import/build-pages.mjs — блоки в порядке оригинала teplyy-bereg.ru/booking.
// Ручные данные страницы (меню и т. п.) — в booking-page.extra.ts.
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { SeoService } from '../../core/services/seo.service';
import { PAGES } from '../../core/config/pages.config';
import { SiteFooterComponent } from '../../layout/footer/site-footer.component';
import { SiteHeaderComponent } from '../../layout/header/site-header.component';
import { BookingModuleComponent } from './blocks/module/module.component';

@Component({
  selector: 'tb-booking-page',
  standalone: true,
  imports: [SiteHeaderComponent, SiteFooterComponent, BookingModuleComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'tb-page tb-page_booking' },
  template: `
    <main id="main">
      <tb-site-header [solid]="true" />
      <tb-booking-module />
    </main>
    <tb-site-footer />
  `,
})
export class BookingPageComponent {
  constructor() {
    inject(SeoService).apply(PAGES['booking']);
  }
}
