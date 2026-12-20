import { ChangeDetectionStrategy, Component, HostListener, inject, input } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { SITE } from '../../core/config/site.config';
import { UiService } from '../../core/services/ui.service';
import { MAIN_NAV } from '../nav.config';
import { SocialLinksComponent } from '../../shared/components/social-links/social-links.component';

/**
 * Шапка главной и страницы бронирования (блоки T1272/T1362 оригинала).
 * Исправлено: перенос пунктов меню в несколько строк на ноутбуках,
 * невидимый тёмный текст в мобильном меню, кнопка меню без подписи,
 * шаблонные соцсети (YouTube/Telegram/Behance/Instagram) в мобильном меню.
 */
@Component({
  selector: 'tb-site-header',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, SocialLinksComponent],
  templateUrl: './site-header.component.html',
  styleUrl: './site-header.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[class.header_solid]': 'solid()' },
})
export class SiteHeaderComponent {
  /** true — непрозрачный фон (страницы без первого экрана с фото) */
  readonly solid = input(false);
  protected readonly ui = inject(UiService);
  protected readonly nav = MAIN_NAV;
  protected readonly site = SITE;

  @HostListener('document:keydown.escape')
  onEsc(): void {
    if (this.ui.menuOpen()) this.ui.closeMenu();
  }
}
