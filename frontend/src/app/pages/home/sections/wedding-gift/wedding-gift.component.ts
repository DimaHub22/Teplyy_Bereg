// Блок «Подарок молодожёнам»: предложение, кнопка заказа банкета и четыре фото.
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { AppearDirective } from '../../../../shared/directives/appear.directive';
import { GalleryImage } from '../../../../features/gallery/gallery.model';

@Component({
  selector: 'tb-home-wedding-gift',
  standalone: true,
  imports: [AppearDirective],
  templateUrl: './wedding-gift.component.html',
  styleUrl: './wedding-gift.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { id: 'wedding-gift' },
})
export class HomeWeddingGiftComponent {
  /** Ссылка из оригинала: чат MAX для заказа банкета */
  protected readonly maxLink = 'https://max.ru/u/f9LHodD0cOI7ZjV6lxVa9RGOxPe8NyzrB5rQT5xnKXMdoabf_2YDRmPiziU';
  protected readonly photos: GalleryImage[] = [
    { src: '/assets/images/home/home-wedding-gift-1.webp', width: 1680, height: 1825, alt: 'Молодожёны на свадьбе в комплексе «Тёплый берег»' },
    { src: '/assets/images/home/home-wedding-gift-2.webp', width: 1680, height: 2520, alt: 'Свадебная фотосессия у реки' },
    { src: '/assets/images/home/home-wedding-gift-3.webp', width: 754, height: 924, alt: 'Номер для молодожёнов в отеле «Тёплый берег»' },
    { src: '/assets/images/home/home-wedding-gift-4.webp', width: 1104, height: 1504, alt: 'Свадебное оформление зала' },
  ];
}
