// Сгенерировано tools/tilda-import/convert-vibe.mjs из блока rec5807141101.
import { ChangeDetectionStrategy, Component, ElementRef, Injector, ViewEncapsulation, afterNextRender, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { UiService } from '../../../../core/services/ui.service';
import { runVibeBehavior } from '../../../../features/vibe/vibe-behaviors';

@Component({
  selector: 'tb-new-year-booking-block',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './booking.component.html',
  styleUrl: './booking.component.scss',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'tb-section tb-vibe vb-rec-5807141101', id: 'rec5807141101' },
})
export class NewYearBookingBlockComponent {
  protected readonly ui = inject(UiService);

  constructor() {
    const host = inject(ElementRef<HTMLElement>);
    const injector = inject(Injector);
    afterNextRender(() => runVibeBehavior('nyForm', host.nativeElement, injector));
  }
}
