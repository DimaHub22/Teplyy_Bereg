// Сгенерировано tools/tilda-import/build-pages.mjs — блоки в порядке оригинала teplyy-bereg.ru/spitomcem.
// Ручные данные страницы (меню и т. п.) — в pets-page.extra.ts.
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { SeoService } from '../../core/services/seo.service';
import { PAGES } from '../../core/config/pages.config';
import { PetsHeroBlockComponent } from './blocks/hero/hero.component';
import { PetsInfoBlockComponent } from './blocks/info/info.component';
import { PetsBookBlockComponent } from './blocks/book/book.component';
import { SiteFooterComponent } from '../../layout/footer/site-footer.component';

@Component({
  selector: 'tb-pets-page',
  standalone: true,
  imports: [PetsHeroBlockComponent, PetsInfoBlockComponent, PetsBookBlockComponent, SiteFooterComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'tb-page tb-page_pets' },
  template: `
    <main id="main">
      <tb-pets-hero-block />
      <tb-pets-info-block />
      <tb-pets-book-block />
    </main>
    <tb-site-footer />
  `,
})
export class PetsPageComponent {
  constructor() {
    inject(SeoService).apply(PAGES['pets']);
  }
}
