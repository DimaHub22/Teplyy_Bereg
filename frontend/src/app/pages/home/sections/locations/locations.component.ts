import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { QuotesPipe } from '../../../../shared/pipes/quotes.pipe';
import { SITE } from '../../../../core/config/site.config';

interface Place {
  title: string;
  text: string;
  image: { src: string; width: number; height: number; alt: string };
  /** внутренний маршрут или внешняя ссылка */
  link?: string;
  href?: string;
}

/** «Тёплый берег — это»: семь локаций комплекса одной сеткой (раньше — два отдельных блока). */
@Component({
  selector: 'tb-home-locations',
  standalone: true,
  imports: [RouterLink, QuotesPipe],
  templateUrl: './locations.component.html',
  styleUrl: './locations.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { id: 'locations' },
})
export class HomeLocationsComponent {
  protected readonly places: Place[] = [
    { title: 'Ресторан «Тёплый»', href: SITE.external.restaurant,
      text: 'Панорамный ресторан с живописным видом и европейской кухней: банкеты, юбилеи, корпоративы и просто вечера в уютной атмосфере у реки',
      image: { src: '/assets/images/cottages/cottages-food-note-1.webp', width: 1680, height: 1115, alt: 'Зал ресторана «Тёплый»' } },
    { title: 'Уютные номера в отеле «Тёплый берег»', href: SITE.external.hotel,
      text: '11 уютных номеров: от классического Стандарта до просторного Супериора и номеров с собственным балконом. Мы с радостью принимаем гостей с животными',
      image: { src: '/assets/images/home/home-locations-1.webp', width: 704, height: 944, alt: 'Номер в отеле «Тёплый берег»' } },
    { title: 'Банный комплекс «Тепло и пар»', link: '/teploipar',
      text: 'Просторная парная для компании до 6 гостей с панорамным видом на воду, уютная зона для застолья, открытая терраса с живописными пейзажами и чан под открытым небом',
      image: { src: '/assets/images/home/home-locations-2.webp', width: 562, height: 754, alt: 'Парная банного комплекса' } },
    { title: 'Домики в берёзовой роще', link: '/domikivroshe',
      text: '8 уютных домиков в берёзовой роще, в 50 шагах от реки Воронеж',
      image: { src: '/assets/images/cottages/cottages-gallery-4-1.webp', width: 675, height: 925, alt: 'Домик в берёзовой роще' } },
    { title: 'Бассейн и пляж', link: '/poolbeach',
      text: 'Подогреваемый бассейн 375 м² под открытым небом с водой 24–26°C. Фудкорт с летней кухней и баром. Рядом — песчаный пляж с прямым выходом к реке: прокат сап-бордов, катамаранов, яхте на электромоторе',
      image: { src: '/assets/images/pool/pool-gallery-1.webp', width: 1680, height: 2240, alt: 'Открытый бассейн' } },
    { title: 'Причалы и парковка для катеров и яхт', link: '/sunnyside',
      text: 'Яхт-клуб Sunny Side — комфортная и безопасная стоянка для катеров, лодок и гидроциклов. Сервисные колонки на каждом причале. 80+ мест · охрана 24/7 · вода и электричество · удобный подъезд и гостевое причаливание',
      image: { src: '/assets/images/yacht-club/yacht-club-features-2.webp', width: 1680, height: 1120, alt: 'Причалы яхт-клуба Sunny Side' } },
    { title: 'Семейное кафе', link: '/vkusnokakdoma',
      text: 'Семейное кафе «Вкусно как дома» — домашняя кухня 24/7: завтраки, обеды и ужины. Для гостей с детьми: стульчики для кормления, пеленальная комната, микроволновка, Wi-Fi и «Бери заряд!»',
      image: { src: '/assets/images/cafe/cafe-gallery-6.webp', width: 690, height: 927, alt: 'Зал семейного кафе «Вкусно как дома»' } },
  ];
}
