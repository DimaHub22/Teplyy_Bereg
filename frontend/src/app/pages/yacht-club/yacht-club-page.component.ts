import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { PAGES } from '../../core/config/pages.config';
import { SITE } from '../../core/config/site.config';
import { SeoService } from '../../core/services/seo.service';
import { SiteFooterComponent } from '../../layout/footer/site-footer.component';
import { SiteHeaderComponent } from '../../layout/header/site-header.component';
import { PageSubnavComponent, SubnavItem } from '../../layout/subnav/page-subnav.component';
import { YandexMapComponent } from '../../shared/components/yandex-map/yandex-map.component';
import { YACHT } from './blocks/yacht.data';

const IMG = '/assets/images/yacht-club/';

/** Яхт-клуб Sunny Side: свёрстан вручную по дизайн-системе (водная тема). Тексты и контакты — из оригинала. */
@Component({
  selector: 'tb-yacht-club-page',
  standalone: true,
  imports: [SiteHeaderComponent, SiteFooterComponent, PageSubnavComponent, YandexMapComponent],
  templateUrl: './yacht-club-page.component.html',
  styleUrl: './yacht-club-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'ds-theme-water' },
})
export class YachtClubPageComponent {
  protected readonly y = YACHT;
  protected readonly img = IMG;
  protected readonly geo = SITE.geo;
  protected readonly priceUrl = 'https://disk.yandex.ru/i/p1TXf_inp8Fuag';
  protected readonly subnav: SubnavItem[] = [
    { label: 'О клубе', fragment: 'about' }, { label: 'Преимущества', fragment: 'benefits' }, { label: 'Услуги', fragment: 'services' },
    { label: 'Безопасность', fragment: 'safety' }, { label: 'Прайс', fragment: 'price' }, { label: 'Контакты', fragment: 'contacts' },
  ];
  protected readonly benefits = [
    { icon: 'parking', title: 'Более 80 мест для парковки' },
    { icon: 'security', title: 'Охрана и наблюдение 24/7' },
    { icon: 'power', title: 'Вода и электричество на причалах' },
    { icon: 'mooring', title: 'Удобный подъезд и гостевое причаливание' },
  ];
  protected readonly services = [
    { title: 'Стоянка', items: ['Стоянка маломерных судов длиной до 15 метров', 'Отдельные места для гидроциклов', 'Гостевое причаливание'] },
    { title: 'Причалы с подачей воды и электричества', items: [] as string[] },
    { title: 'Слип для спуска и подъёма судов', items: [] as string[] },
    { title: 'Парковка автомобилей и прицепов', items: ['Охраняемый въезд и выезд', 'Удобный подъезд к территории клуба'] },
  ];

  constructor() {
    inject(SeoService).apply(PAGES['yacht']);
  }
}
