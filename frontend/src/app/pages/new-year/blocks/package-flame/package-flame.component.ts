// Сгенерировано tools/tilda-import/convert-vibe.mjs из блока rec6107449901.
import { ChangeDetectionStrategy, Component, ElementRef, Injector, ViewEncapsulation, afterNextRender, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { UiService } from '../../../../core/services/ui.service';
import { runVibeBehavior } from '../../../../features/vibe/vibe-behaviors';

@Component({
  selector: 'tb-new-year-package-flame-block',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './package-flame.component.html',
  styleUrl: './package-flame.component.scss',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'tb-section tb-vibe vb-rec-6107449901', id: 'rec6107449901' },
})
export class NewYearPackageFlameBlockComponent {
  protected readonly ui = inject(UiService);

  constructor() {
    const host = inject(ElementRef<HTMLElement>);
    const injector = inject(Injector);
    afterNextRender(() => runVibeBehavior('selectCards', host.nativeElement, injector));
  }
}
