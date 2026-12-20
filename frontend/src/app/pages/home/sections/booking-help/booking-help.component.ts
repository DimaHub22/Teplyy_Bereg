import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SITE } from '../../../../core/config/site.config';

/** Тёмная полоса «Поможем с бронированием»: заявка на подбор дат или сообщение в MAX. */
@Component({
  selector: 'tb-home-booking-help',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './booking-help.component.html',
  styleUrl: './booking-help.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { id: 'booking-help' },
})
export class HomeBookingHelpComponent {
  protected readonly maxLink = SITE.social.max;
}
