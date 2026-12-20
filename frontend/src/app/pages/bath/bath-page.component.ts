import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PAGES } from '../../core/config/pages.config';
import { SITE } from '../../core/config/site.config';
import { UiService } from '../../core/services/ui.service';
import { SeoService } from '../../core/services/seo.service';
import { SiteFooterComponent } from '../../layout/footer/site-footer.component';
import { SiteHeaderComponent } from '../../layout/header/site-header.component';
import { PageSubnavComponent, SubnavItem } from '../../layout/subnav/page-subnav.component';

const IMG = '/assets/images/bath/';

/** Банный комплекс «Тепло и пар»: свёрстан вручную по дизайн-системе (тема «баня»). */
@Component({
  selector: 'tb-bath-page',
  standalone: true,
  imports: [RouterLink, SiteHeaderComponent, SiteFooterComponent, PageSubnavComponent],
  templateUrl: './bath-page.component.html',
  styleUrl: './bath-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'ds-theme-bath' },
})
export class BathPageComponent {
  protected readonly ui = inject(UiService);
  protected readonly phone = SITE.phones.hotel;
  protected readonly social = SITE.social;
  protected readonly subnav: SubnavItem[] = [
    { label: 'О бане', fragment: 'about' }, { label: 'Цены', fragment: 'price' },
    { label: 'Акция', fragment: 'promotion' }, { label: 'Контакты', fragment: 'contacts' },
  ];
  protected readonly features = [
    { title: 'Панорамная парная', text: 'Настоящий русский пар и панорамное окно: парьтесь и наслаждайтесь видом', img: IMG + 'bath-hero-1.webp', alt: 'Парная с панорамным окном на реку' },
    { title: 'Открытая терраса с мангалом', text: 'Собственная территория у воды и свежий воздух, чтобы остыть прямо из парной', img: IMG + 'bath-hero-4.webp', alt: 'Открытая терраса банного комплекса на закате' },
    { title: 'Зона отдыха', text: 'Комната для отдыха и посиделок с большим столом и мини-кухней', img: IMG + 'bath-hero-3.webp', alt: 'Комната отдыха с большим столом' },
    { title: 'Чан', text: 'Горячий чан под открытым небом, видом на реку и закат', img: IMG + 'bath-hero-2.webp', alt: 'Горячий чан под открытым небом' },
  ];
  protected readonly included = ['Панорамная парная', 'Просторная зона отдыха с большим столом', 'Открытая терраса', 'Чан под открытым небом'];
  protected readonly rentIncludes = ['Банный набор', 'Студёная купель', 'Мангальный набор', 'Чайный набор', 'Веер'];
  protected readonly extras = [
    ['Чан (1 топка) 3 часа', '5 000 ₽'], ['Доп. растопка чана', '1 500 ₽'], ['Запарка для чана', '1 500 ₽'],
    ['Чайный стол', '1 490 ₽'], ['Уголь 2,5 кг', '500 ₽'], ['Розжиг', '350 ₽'],
  ];
  protected readonly img = IMG;

  constructor() {
    inject(SeoService).apply(PAGES['bath']);
  }
}
