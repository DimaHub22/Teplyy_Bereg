import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';

export interface SubnavItem { label: string; fragment: string }

/** Липкая полоса якорных ссылок внутри страницы направления: название и разделы. Цвета берутся из темы страницы. */
@Component({
  selector: 'tb-page-subnav',
  standalone: true,
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <nav class="subnav" [attr.aria-label]="'Разделы страницы: ' + title()">
      <div class="ds-container subnav__inner">
        <span class="subnav__title">{{ title() }}</span>
        <ul class="subnav__list" role="list">
          @for (i of items(); track i.fragment) {
            <li><a class="subnav__link" [routerLink]="[]" [fragment]="i.fragment">{{ i.label }}</a></li>
          }
        </ul>
      </div>
    </nav>
  `,
  styles: `
    :host { display: block; position: sticky; top: 0; z-index: 900; }
    /* На телефонах полоса не липнет: iOS Safari красит свои верхнюю и нижнюю панели в цвет липкого элемента (получался чужой зелёный) */
    @media (max-width: 767px) { :host { position: static; } }
    .subnav { background: var(--ds-primary); color: var(--ds-white); border-bottom: 1px solid rgb(255 255 255 / 14%); }
    .subnav__inner { display: flex; align-items: center; justify-content: space-between; gap: var(--ds-space-5); min-height: 3.25rem; }
    .subnav__title { font: 600 var(--ds-fs-caption) / 1.2 var(--ds-font-body); letter-spacing: 0.14em; text-transform: uppercase; white-space: nowrap; }
    .subnav__list { display: flex; gap: var(--ds-space-5); margin: 0; padding: 0; list-style: none; overflow-x: auto; scrollbar-width: none; }
    .subnav__link { display: inline-block; padding: 0.875rem 0; color: inherit; font: 500 var(--ds-fs-small) / 1 var(--ds-font-body); text-decoration: none; white-space: nowrap; }
    .subnav__link:hover { text-decoration: underline; text-underline-offset: 0.35em; }
    .subnav__link:focus-visible { outline: 3px solid var(--ds-white); outline-offset: 2px; }
    @media (max-width: 719px) { .subnav__title { display: none; } .subnav__list { gap: var(--ds-space-4); } }
  `,
})
export class PageSubnavComponent {
  readonly title = input.required<string>();
  readonly items = input.required<SubnavItem[]>();
}
