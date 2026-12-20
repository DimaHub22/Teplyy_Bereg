import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { SeoService } from '../../core/services/seo.service';
import { PAGES } from '../../core/config/pages.config';
import { SITE } from '../../core/config/site.config';
import { SiteHeaderComponent } from '../../layout/header/site-header.component';
import { MarqueeGalleryComponent } from '../../features/gallery/marquee-gallery/marquee-gallery.component';
import { MosaicGalleryComponent } from '../../features/gallery/mosaic-gallery/mosaic-gallery.component';
import { CoverSliderComponent } from '../../features/gallery/cover-slider/cover-slider.component';
import { NewyearPopupComponent } from '../../features/promo/newyear-popup/newyear-popup.component';
import { YandexMapComponent } from '../../shared/components/yandex-map/yandex-map.component';
import { MOMENTS, WEDDING_SLIDES, WEDDING_TILES } from './data/home.data';
import { HomeHeroComponent } from './sections/hero/hero.component';
import { HomeAdvantagesComponent } from './sections/advantages/advantages.component';
import { HomeWelcomeComponent } from './sections/welcome/welcome.component';
import { HomeStayComponent } from './sections/stay/stay.component';
import { HomeBookingHelpComponent } from './sections/booking-help/booking-help.component';
import { HomeWeddingGiftComponent } from './sections/wedding-gift/wedding-gift.component';
import { HomeBanquetsLinkComponent } from './sections/banquets-link/banquets-link.component';
import { HomeLocationsComponent } from './sections/locations/locations.component';
import { HomeLeadComponent } from './sections/lead/lead.component';
import { HomeContactsComponent } from './sections/contacts/contacts.component';
import { SiteFooterComponent } from '../../layout/footer/site-footer.component';

/** Главная страница. Порядок блоков повторяет оригинал teplyy-bereg.ru. */
@Component({
  selector: 'tb-home-page',
  standalone: true,
  imports: [
    SiteHeaderComponent, MarqueeGalleryComponent, MosaicGalleryComponent, CoverSliderComponent, NewyearPopupComponent, YandexMapComponent,
    HomeHeroComponent, HomeAdvantagesComponent, HomeWelcomeComponent, HomeStayComponent,
    HomeBookingHelpComponent, HomeWeddingGiftComponent, HomeBanquetsLinkComponent,
    HomeLocationsComponent, HomeLeadComponent, HomeContactsComponent, SiteFooterComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './home-page.component.html',
  styleUrl: './home-page.component.scss',
})
export class HomePageComponent {
  protected readonly moments = MOMENTS;
  protected readonly weddingSlides = WEDDING_SLIDES;
  protected readonly weddingTiles = WEDDING_TILES;
  protected readonly geo = SITE.geo;
  protected readonly mapLink = SITE.external.yandexMap;

  constructor() {
    inject(SeoService).apply(PAGES['home']);
  }
}
