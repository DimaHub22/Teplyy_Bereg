import { ChangeDetectionStrategy, Component, HostListener, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { UiService } from '../../core/services/ui.service';
import { SocialLinksComponent } from '../../shared/components/social-links/social-links.component';

export interface SideMenuItem { label: string; link?: string; fragment?: string; href?: string }
export interface SideMenuTheme { bg: string; color: string; hover?: string; btnBg?: string; btnColor?: string; font?: string }

/**
 * Боковое меню страниц «Бассейн и пляж» и «Семейное кафе» (T450 оригинала).
 * Открывается кнопкой меню в шапке страницы (ui.openMenu), закрывается
 * крестиком, кликом по фону, клавишей Esc и при выборе пункта.
 */
@Component({
  selector: 'tb-side-menu',
  standalone: true,
  imports: [RouterLink, SocialLinksComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="sm__overlay" [class.sm__overlay_open]="ui.menuOpen()" (click)="ui.closeMenu()" aria-hidden="true"></div>
    <nav class="sm" [class.sm_open]="ui.menuOpen()" [attr.aria-hidden]="!ui.menuOpen()" [attr.inert]="ui.menuOpen() ? null : ''"
         aria-label="Меню страницы" [style.--sm-bg]="theme().bg" [style.--sm-color]="theme().color"
         [style.--sm-hover]="theme().hover || theme().color" [style.--sm-btn-bg]="theme().btnBg || theme().color"
         [style.--sm-btn-color]="theme().btnColor || theme().bg" [style.--sm-font]="theme().font || 'var(--t-text-font)'">
      <button type="button" class="sm__close" aria-label="Закрыть меню" (click)="ui.closeMenu()">
        <svg width="23" height="23" viewBox="0 0 23 23" aria-hidden="true"><path d="M1 1l21 21M22 1L1 22" stroke="currentColor" stroke-width="2"/></svg>
      </button>
      @if (title()) {
        <a class="sm__logo" routerLink="/" (click)="ui.closeMenu()">{{ title() }}</a>
      }
      <ul class="sm__list" role="list">
        @for (item of items(); track item.label) {
          <li>
            @if (item.href) {
              <a class="sm__link" [href]="item.href" target="_blank" rel="noopener" (click)="ui.closeMenu()">{{ item.label }}</a>
            } @else {
              <a class="sm__link" [routerLink]="item.link ?? []" [fragment]="item.fragment" (click)="ui.closeMenu()">{{ item.label }}</a>
            }
          </li>
        }
      </ul>
      @if (social()) {
        <tb-social-links class="sm__social" [color]="theme().color" [size]="30" />
      }
      @if (button(); as b) {
        <a class="sm__btn" [href]="b.href">{{ b.label }}</a>
      }
    </nav>
  `,
  styles: `
    .sm__overlay { position: fixed; inset: 0; z-index: 1999; background: rgba(0,0,0,.4); opacity: 0; visibility: hidden; transition: opacity .3s, visibility .3s; }
    .sm__overlay_open { opacity: 1; visibility: visible; }
    .sm {
      position: fixed; top: 0; right: 0; bottom: 0; z-index: 2000; width: 300px; max-width: 100vw; overflow-y: auto;
      display: flex; flex-direction: column; gap: 28px; padding: 90px 40px 40px; background: var(--sm-bg); color: var(--sm-color);
      transform: translateX(100%); transition: transform .3s ease-out; font-family: var(--sm-font);
    }
    .sm_open { transform: none; box-shadow: -10px 0 40px rgba(0,0,0,.2); }
    .sm__close { position: absolute; top: 24px; right: 24px; width: 40px; height: 40px; padding: 8px; border: 0; background: none; color: inherit; cursor: pointer; }
    .sm__logo { font: 400 18px/1.3 Arial, sans-serif; text-transform: uppercase; color: inherit; text-decoration: none; }
    .sm__list { display: flex; flex-direction: column; gap: 18px; margin: 0; padding: 0; list-style: none; }
    .sm__link { font: 700 18px/1.35 var(--sm-font); color: inherit; text-decoration: none; transition: color .3s; }
    .sm__link:hover, .sm__link:focus-visible { color: var(--sm-hover); }
    .sm__btn { display: inline-flex; align-items: center; justify-content: center; height: 50px; padding: 0 24px; border-radius: 6px;
      background: var(--sm-btn-bg); color: var(--sm-btn-color); font: 600 16px/1 var(--t-text-font); text-decoration: none; align-self: flex-start; }
  `,
})
export class SideMenuComponent {
  readonly items = input.required<SideMenuItem[]>();
  readonly theme = input.required<SideMenuTheme>();
  readonly title = input('');
  readonly social = input(true);
  readonly button = input<{ label: string; href: string } | null>(null);
  protected readonly ui = inject(UiService);

  @HostListener('document:keydown.escape')
  onEsc(): void { if (this.ui.menuOpen()) this.ui.closeMenu(); }
}
