import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PAGES } from '../../core/config/pages.config';
import { SITE } from '../../core/config/site.config';
import { SeoService } from '../../core/services/seo.service';
import { DragGalleryComponent } from '../../features/gallery/drag-gallery/drag-gallery.component';
import { SiteFooterComponent } from '../../layout/footer/site-footer.component';
import { SiteHeaderComponent } from '../../layout/header/site-header.component';
import { PageSubnavComponent, SubnavItem } from '../../layout/subnav/page-subnav.component';
import * as galleries from './pool.galleries';

const IMG = '/assets/images/pool/';

/** Бассейн и пляж: свёрстан вручную по дизайн-системе (водная тема). Фото и тексты оригинала сохранены. */
@Component({
  selector: 'tb-pool-page',
  standalone: true,
  imports: [RouterLink, SiteHeaderComponent, SiteFooterComponent, PageSubnavComponent, DragGalleryComponent],
  templateUrl: './pool-page.component.html',
  styleUrl: './pool-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'ds-theme-water' },
})
export class PoolPageComponent {
  protected readonly g = galleries;
  protected readonly img = IMG;
  protected readonly phone = SITE.phones.hotel;
  protected readonly tour = SITE.external.tour3d;
  protected readonly subnav: SubnavItem[] = [
    { label: 'Бассейн', fragment: 'pool' }, { label: 'Цены', fragment: 'price' },
    { label: 'Пляж', fragment: 'beach' }, { label: 'Прокат', fragment: 'prokat' },
  ];
  protected readonly stats = [
    { value: '375 м²', text: 'самый большой бассейн в Воронеже' },
    { value: '24–26°', text: 'температура воды в бассейне' },
    { value: '1,4 м', text: 'глубина бассейна' },
  ];
  protected readonly tariffs = [
    { day: 'Будние дни', rows: [['Взрослый', '1 500 ₽'], ['Дети 6–14 лет', '700 ₽'], ['Дети до 5 лет', '0 ₽']] },
    { day: 'Выходные дни', rows: [['Взрослый', '1 700 ₽'], ['Дети 6–14 лет', '900 ₽'], ['Дети до 5 лет', '0 ₽']] },
  ];
  protected readonly cabanas = [
    { n: '01', title: 'Кабаны у бассейна', text: 'Уютная беседка-шатёр с мягкими матрасами на двоих гостей. Разрешено размещение с ребёнком до 5 лет' },
    { n: '02', title: 'Лаунж-кровати', text: 'Круглые кровати с мягкими матрасами на двоих гостей, рядом — большие зонты, создающие тень' },
    { n: '03', title: 'VIP-шезлонги для загара', text: 'Для тех, кто хочет позагорать в отдельной зоне' },
  ];
  protected readonly rental = [
    { title: 'Сап-борды', img: IMG + 'pool-rental-1.webp', w: 1040, h: 1280, alt: 'Сап-борды на пляже', text: 'Аренда сапбордов стандарт и с сиденьем от 30 мин до 2 часов. Оплата — на ресепшене открытого бассейна' },
    { title: 'Катамараны', img: IMG + 'pool-rental-3.webp', w: 1536, h: 1024, alt: 'Катамаран на реке', text: 'Прокат катамаранов до 2 пассажиров. Отправление — с пляжа. Оплата — на ресепшене открытого бассейна' },
    { title: 'Яхта на электромоторе', img: IMG + 'pool-rental-4.webp', w: 608, h: 1104, alt: 'Яхта на электромоторе', text: 'Прокат яхты на электромоторе без капитана, до 5 человек. Подробности — на ресепшене открытого бассейна' },
  ];

  constructor() {
    inject(SeoService).apply(PAGES['pool']);
  }
}
