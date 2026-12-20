import { ChangeDetectionStrategy, Component } from '@angular/core';
import { SITE } from '../../../../core/config/site.config';

/** Контакты комплекса: телефоны по направлениям, адрес и фото въезда. */
@Component({
  selector: 'tb-home-contacts',
  standalone: true,
  templateUrl: './contacts.component.html',
  styleUrl: './contacts.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { id: 'contacts' },
})
export class HomeContactsComponent {
  protected readonly phones = [SITE.phones.hotel, SITE.phones.restaurant, SITE.phones.yacht];
  protected readonly address = 'Воронеж, ул. Изыскателей, 221И';
  protected readonly mapLink = SITE.external.yandexMap;
}
