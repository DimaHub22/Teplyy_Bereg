import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { SITE } from '../../../core/config/site.config';

/** Ссылки на соцсети комплекса (ВКонтакте и мессенджер MAX), как в шапке оригинала. */
@Component({
  selector: 'tb-social-links',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ul class="social" role="list" aria-label="Соцсети">
      <li><a [href]="vk" target="_blank" rel="noopener nofollow" aria-label="ВКонтакте" [style.width.px]="size()" [style.height.px]="size()">
        <svg viewBox="0 0 100 100" aria-hidden="true"><path fill-rule="evenodd" clip-rule="evenodd" [attr.fill]="color()" d="M50 100c27.614 0 50-22.386 50-50S77.614 0 50 0 0 22.386 0 50s22.386 50 50 50ZM25 34c.406 19.488 10.15 31.2 27.233 31.2h.968V54.05c6.278.625 11.024 5.216 12.93 11.15H75c-2.436-8.87-8.838-13.773-12.836-15.647C66.162 47.242 71.783 41.62 73.126 34h-8.058c-1.749 6.184-6.932 11.805-11.867 12.336V34h-8.057v21.611C40.147 54.362 33.838 48.304 33.556 34H25Z"/></svg>
      </a></li>
      <li><a [href]="max" target="_blank" rel="noopener nofollow" aria-label="Написать в MAX" [style.width.px]="size()" [style.height.px]="size()">
        <svg viewBox="0 0 48 48" aria-hidden="true"><path fill-rule="evenodd" clip-rule="evenodd" [attr.fill]="color()" d="M24 0C37.2548 0 48 10.7452 48 24C48 37.2548 37.2548 48 24 48C10.7452 48 0 37.2548 0 24C0 10.7452 10.7452 0 24 0ZM24.2314 12.5C17.8663 12.5 12.4942 17.4255 12.4941 23.9727C12.4941 26.714 13.0015 28.6059 13.4482 30.3047C13.8233 31.6836 14.1543 32.9467 14.1543 34.4414C14.3143 36.4326 17.9823 35.2685 19.1406 33.7793C20.9718 35.1031 22.0251 35.4346 24.292 35.4346C30.5586 35.4011 35.6151 30.2999 35.5938 24.0332C35.5937 17.6682 30.602 12.5 24.2314 12.5ZM24.3857 18.1592V18.165C27.5981 18.349 30.0709 21.0719 29.9453 24.2871C29.7296 27.4955 26.9854 29.9406 23.7734 29.7861C22.768 29.7055 21.8016 29.3614 20.9717 28.7881C20.4699 29.2899 19.6648 29.9402 19.3447 29.8633C18.6774 29.6868 17.8938 26.2951 18.335 23.5098C18.87 20.1452 21.2859 17.9993 24.3857 18.1592Z"/></svg>
      </a></li>
    </ul>
  `,
  styles: `
    .social { display: flex; gap: 12px; list-style: none; margin: 0; padding: 0; }
    a { display: block; position: relative; transition: opacity .2s ease; }
    a::after { content: ''; position: absolute; inset: -7px; } /* зона нажатия ≥ 44px без изменения макета */
    a:hover { opacity: .75; }
    svg { display: block; width: 100%; height: 100%; }
  `,
})
export class SocialLinksComponent {
  readonly size = input(30);
  readonly color = input('#ffffff');
  protected readonly vk = SITE.social.vk;
  protected readonly max = SITE.social.max;
}
