import { ChangeDetectionStrategy, Component } from '@angular/core';
import { SITE } from '../../../../core/config/site.config';

/** Переход на сайт ресторана после блока о свадьбах. */
@Component({
  selector: 'tb-home-banquets-link',
  standalone: true,
  templateUrl: './banquets-link.component.html',
  styleUrl: './banquets-link.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { id: 'banquets' },
})
export class HomeBanquetsLinkComponent {
  protected readonly restaurant = SITE.external.restaurant;
}
