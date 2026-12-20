import { ChangeDetectionStrategy, Component } from '@angular/core';

/** Три главных преимущества комплекса под первым экраном. */
@Component({
  selector: 'tb-home-advantages',
  standalone: true,
  templateUrl: './advantages.component.html',
  styleUrl: './advantages.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { id: 'advantages' },
})
export class HomeAdvantagesComponent {
  protected readonly items = [
    { icon: '/assets/images/home/home-advantages-3.webp', title: 'Близость к природе', text: 'Первая линия реки Воронеж, живописный вид на город на горизонте, неповторимо тёплые и яркие закаты' },
    { icon: '/assets/images/home/home-advantages-1.webp', title: 'Комфортное проживание', text: 'Уютные номера в отеле или домики в берёзовой роще с атмосферой домашнего уюта' },
    { icon: '/assets/images/home/home-advantages-2.webp', title: 'Самые тёплые моменты', text: 'Панорамный ресторан 240 м² и лаунж-беседки. Свадьбы, юбилеи, корпоративы и дни рождения — для любого праздника' },
  ];
}
