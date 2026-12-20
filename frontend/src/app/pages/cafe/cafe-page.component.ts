import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { PAGES } from '../../core/config/pages.config';
import { SITE } from '../../core/config/site.config';
import { SeoService } from '../../core/services/seo.service';
import { DragGalleryComponent } from '../../features/gallery/drag-gallery/drag-gallery.component';
import { SiteFooterComponent } from '../../layout/footer/site-footer.component';
import { SiteHeaderComponent } from '../../layout/header/site-header.component';
import { PageSubnavComponent, SubnavItem } from '../../layout/subnav/page-subnav.component';
import { YandexMapComponent } from '../../shared/components/yandex-map/yandex-map.component';
import * as galleries from './cafe.galleries';

const IMG = '/assets/images/cafe/';

/** Семейное кафе «Вкусно как дома»: свёрстано вручную по дизайн-системе (тема «еда», тёплая терракота). */
@Component({
  selector: 'tb-cafe-page',
  standalone: true,
  imports: [SiteHeaderComponent, SiteFooterComponent, PageSubnavComponent, DragGalleryComponent, YandexMapComponent],
  templateUrl: './cafe-page.component.html',
  styleUrl: './cafe-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CafePageComponent {
  protected readonly g = galleries;
  protected readonly img = IMG;
  protected readonly phone = SITE.phones.cafe;
  protected readonly geo = SITE.geo;
  protected readonly tour = SITE.external.tour3d;
  protected readonly orgUrl = 'https://yandex.ru/maps/org/vkusno_kak_doma/30200246049/';
  protected readonly shortMap = 'https://yandex.ru/maps/-/CXUHQHJY';
  protected readonly reviews = 'https://yandex.ru/maps/org/vkusno_kak_doma/30200246049/reviews';
  protected readonly subnav: SubnavItem[] = [
    { label: 'О кафе', fragment: 'about' }, { label: 'Галерея', fragment: 'gallery' }, { label: 'Контакты', fragment: 'contacts' },
  ];
  protected readonly features = [
    { title: 'Домашняя кухня', text: 'Готовим знакомые блюда каждый день из свежих продуктов', img: IMG + 'cafe-features-1.webp', w: 1532, h: 719, alt: 'Повар готовит блюдо на кухне' },
    { title: 'Свежие продукты', text: 'Мы сотрудничаем с местным рынком. Поставки продуктов идут напрямую от местных производителей Воронежа и области', img: IMG + 'cafe-features-2.webp', w: 1536, h: 1024, alt: 'Свежие овощи, рыба и мясо' },
    { title: 'Комфортно с детьми', text: 'Стульчики для кормления, игровая зона, микроволновка для разогрева детского питания и пеленальная комната. А благодаря домашней кухне в меню всегда найдутся блюда, которые понравятся детям', img: IMG + 'cafe-features-3.webp', w: 1382, h: 815, alt: 'Малыш в детском стульчике в кафе' },
  ];

  constructor() {
    inject(SeoService).apply(PAGES['cafe']);
  }
}
