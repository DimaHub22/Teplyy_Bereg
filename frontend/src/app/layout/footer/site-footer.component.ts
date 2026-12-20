import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SITE } from '../../core/config/site.config';
import { UiService } from '../../core/services/ui.service';

/** Общий подвал сайта: логотип, разделы комплекса, телефоны и служебные ссылки. */
@Component({
  selector: 'tb-site-footer',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './site-footer.component.html',
  styleUrl: './site-footer.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { id: 'footer' },
})
export class SiteFooterComponent {
  protected readonly ui = inject(UiService);
  protected readonly restaurant = SITE.external.restaurant;
  protected readonly phones = [SITE.phones.hotel, SITE.phones.restaurant, SITE.phones.yacht];
}
