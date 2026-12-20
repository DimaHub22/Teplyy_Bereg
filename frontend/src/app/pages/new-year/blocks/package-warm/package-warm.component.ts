// Сгенерировано tools/tilda-import/convert-vibe.mjs из блока rec6109865201.
import { ChangeDetectionStrategy, Component, ElementRef, Injector, ViewEncapsulation, afterNextRender, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { UiService } from '../../../../core/services/ui.service';
import { runVibeBehavior } from '../../../../features/vibe/vibe-behaviors';

@Component({
  selector: 'tb-new-year-package-warm-block',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './package-warm.component.html',
  styleUrl: './package-warm.component.scss',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'tb-section tb-vibe vb-rec-6109865201', id: 'rec6109865201' },
})
export class NewYearPackageWarmBlockComponent {
  protected readonly ui = inject(UiService);

  constructor() {
    const host = inject(ElementRef<HTMLElement>);
    const injector = inject(Injector);
    afterNextRender(() => runVibeBehavior('dots', host.nativeElement, injector));
  }
}
