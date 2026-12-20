import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SeoService } from '../../core/services/seo.service';
import { PAGES } from '../../core/config/pages.config';
import { SITE } from '../../core/config/site.config';
import { SiteFooterComponent } from '../../layout/footer/site-footer.component';
import { SiteHeaderComponent } from '../../layout/header/site-header.component';

/**
 * Политика обработки персональных данных (152-ФЗ).
 * В оригинале страницы не было, хотя формы ссылаются на согласие.
 * ВНИМАНИЕ ВЛАДЕЛЬЦУ: перед публикацией укажите полное наименование оператора,
 * ИНН/ОГРН и e-mail для обращений (см. OPERATOR ниже) и согласуйте текст с юристом.
 */
const OPERATOR = {
  name: '', // например: ООО «…» или ИП … — заполнить владельцу
  inn: '',
  ogrn: '',
  email: '',
};

@Component({
  selector: 'tb-privacy-page',
  standalone: true,
  imports: [RouterLink, SiteHeaderComponent, SiteFooterComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './privacy-page.component.html',
  styleUrl: './privacy-page.component.scss',
})
export class PrivacyPageComponent {
  protected readonly site = SITE;
  protected readonly operator = OPERATOR;

  constructor() {
    inject(SeoService).apply(PAGES['privacy']);
  }
}
