import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PAGES } from '../../core/config/pages.config';
import { SITE } from '../../core/config/site.config';
import { SeoService } from '../../core/services/seo.service';
import { BnovoSearchComponent } from '../../features/booking/bnovo-search/bnovo-search.component';
import { DragGalleryComponent } from '../../features/gallery/drag-gallery/drag-gallery.component';
import { GalleryImage } from '../../features/gallery/gallery.model';
import { LeadFormComponent } from '../../features/forms/lead-form/lead-form.component';
import { LeadFormConfig } from '../../features/forms/lead-form/lead-form.model';
import { SiteFooterComponent } from '../../layout/footer/site-footer.component';
import { SiteHeaderComponent } from '../../layout/header/site-header.component';
import { PageSubnavComponent, SubnavItem } from '../../layout/subnav/page-subnav.component';
import { QuotesPipe } from '../../shared/pipes/quotes.pipe';
import { ALL_ROOMS, CHOOSE, COTTAGES, EQUIPMENT } from './cottages.data';
import * as galleries from './cottages.galleries';

const IMG = '/assets/images/cottages/';

/** Домики в берёзовой роще: свёрстано вручную по дизайн-системе. Фото, тексты и ссылки на подбор дат — из оригинала. */
@Component({
  selector: 'tb-cottages-page',
  standalone: true,
  imports: [RouterLink, SiteHeaderComponent, SiteFooterComponent, PageSubnavComponent, BnovoSearchComponent, DragGalleryComponent, LeadFormComponent, QuotesPipe],
  templateUrl: './cottages-page.component.html',
  styleUrl: './cottages-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CottagesPageComponent {
  protected readonly img = IMG;
  protected readonly phone = SITE.phones.hotel;
  protected readonly restaurant = SITE.external.restaurant;
  protected readonly allRooms = ALL_ROOMS;
  protected readonly cottages = COTTAGES;
  protected readonly choose = CHOOSE;
  protected readonly equipment = EQUIPMENT;
  protected readonly subnav: SubnavItem[] = [
    { label: 'Домики', fragment: 'rooms' }, { label: 'Условия', fragment: 'terms' }, { label: 'Где поесть', fragment: 'gastronomy' },
    { label: 'Карта', fragment: 'map' }, { label: 'Вопросы', fragment: 'faq' }, { label: 'Заявка', fragment: 'form' },
  ];
  protected readonly opened = signal<ReadonlySet<number>>(new Set());
  private readonly all = galleries as unknown as Record<string, GalleryImage[]>;

  protected readonly form: LeadFormConfig = {
    fields: [
      { type: 'nm', name: 'name', title: 'Ваше имя', placeholder: 'Как к вам обращаться', required: true },
      { type: 'ph', name: 'Phone', title: 'Ваш телефон', placeholder: 'Phone', required: true },
      { type: 'cb', name: 'Checkbox', label: 'Я даю согласие на обработку персональных данных в соответствии с Политикой конфиденциальности.', required: true },
    ],
    theme: {
      inputcolor: '#3a2719', inputbordercolor: '#b9aa94', inputbgcolor: '#ffffff', inputtitlecolor: '#3a2719', togglelabelcolor: '#3a2719',
      inputfontsize: '16', inputheight: '48', inputradius: '12', inputbordersize: '1.5', inputtitlefontsize: '15', inputelsfontsize: '15', inputmargbottom: '20',
      buttontitle: 'Отправить заявку', buttoncolor: '#ffffff', buttonbgcolor: '#455722', buttonhoverbgcolor: '#38461c',
      buttonradius: '12', buttonheight: '52', buttonfontsize: '16', buttonfontweight: '600',
    },
  };

  constructor() {
    inject(SeoService).apply(PAGES['cottages']);
  }

  protected gallery(i: number): GalleryImage[] { return this.all['GALLERY' + i] ?? []; }
  protected cover(i: number): GalleryImage { return this.gallery(i)[0]; }
  protected toggle(n: number): void {
    const s = new Set(this.opened());
    if (s.has(n)) s.delete(n); else s.add(n);
    this.opened.set(s);
  }
}
