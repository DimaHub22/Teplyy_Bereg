// Сгенерировано tools/tilda-import/build-pages.mjs — блоки в порядке оригинала teplyy-bereg.ru/happynewyear2027.
// Ручные данные страницы (меню и т. п.) — в new-year-page.extra.ts.
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { SeoService } from '../../core/services/seo.service';
import { PAGES } from '../../core/config/pages.config';
import { NewYearHeroBlockComponent } from './blocks/hero/hero.component';
import { NewYearNightBlockComponent } from './blocks/night/night.component';
import { NewYearSolyankaBlockComponent } from './blocks/solyanka/solyanka.component';
import { NewYearPackagesBlockComponent } from './blocks/packages/packages.component';
import { NewYearPackageFlameBlockComponent } from './blocks/package-flame/package-flame.component';
import { NewYearPackageWarmBlockComponent } from './blocks/package-warm/package-warm.component';
import { NewYearBanquetBlockComponent } from './blocks/banquet/banquet.component';
import { NewYearBookingBlockComponent } from './blocks/booking/booking.component';
import { NewYearFooterBlockComponent } from './blocks/footer/footer.component';

@Component({
  selector: 'tb-new-year-page',
  standalone: true,
  imports: [NewYearHeroBlockComponent, NewYearNightBlockComponent, NewYearSolyankaBlockComponent, NewYearPackagesBlockComponent, NewYearPackageFlameBlockComponent, NewYearPackageWarmBlockComponent, NewYearBanquetBlockComponent, NewYearBookingBlockComponent, NewYearFooterBlockComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'tb-page tb-page_new-year' },
  template: `
    <main id="main">
      <tb-new-year-hero-block />
      <tb-new-year-night-block />
      <tb-new-year-solyanka-block />
      <tb-new-year-packages-block />
      <tb-new-year-package-flame-block />
      <tb-new-year-package-warm-block />
      <tb-new-year-banquet-block />
      <tb-new-year-booking-block />
      <tb-new-year-footer-block />
    </main>
  `,
})
export class NewYearPageComponent {
  constructor() {
    inject(SeoService).apply(PAGES['newyear']);
  }
}
