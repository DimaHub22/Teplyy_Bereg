// Сгенерировано tools/tilda-import/convert-vibe.mjs из блока rec5807140901.
import { ChangeDetectionStrategy, Component, ElementRef, Injector, ViewEncapsulation, afterNextRender, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { UiService } from '../../../../core/services/ui.service';
import { runVibeBehavior } from '../../../../features/vibe/vibe-behaviors';

@Component({
  selector: 'tb-new-year-packages-block',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './packages.component.html',
  styleUrl: './packages.component.scss',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'tb-section tb-vibe vb-rec-5807140901', id: 'rec5807140901' },
})
export class NewYearPackagesBlockComponent {
  protected readonly ui = inject(UiService);

  constructor() {
    const host = inject(ElementRef<HTMLElement>);
    const injector = inject(Injector);
    afterNextRender(() => runVibeBehavior('none', host.nativeElement, injector));
  }
}
