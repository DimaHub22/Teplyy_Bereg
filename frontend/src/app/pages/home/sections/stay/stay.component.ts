import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { QuotesPipe } from '../../../../shared/pipes/quotes.pipe';
import { StayTab, StayTabService } from '../../state/stay-tab.service';

interface StayOption {
  id: StayTab;
  tab: string;
  title: string;
  summary: string;
  paragraphs: string[];
  cta: string;
  rooms: string;
  image: { src: string; width: number; height: number; alt: string };
}

/** «Домики и номера»: переключатель с двумя вариантами проживания и переходом к бронированию. */
@Component({
  selector: 'tb-home-stay',
  standalone: true,
  imports: [RouterLink, QuotesPipe],
  templateUrl: './stay.component.html',
  styleUrl: './stay.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { id: 'rooms' },
})
export class HomeStayComponent {
  protected readonly state = inject(StayTabService);
  protected readonly options: StayOption[] = [
    {
      id: 'hotel', tab: 'Номера', title: 'Отель «Тёплый берег»',
      summary: '11 комфортных номеров категорий «Стандарт», «Супериор» и «Номер с балконом».',
      paragraphs: [
        'В каждом номере есть всё необходимое для тёплого и спокойного отдыха: душ, кондиционер, фен, мини-холодильник, спутниковое ТВ, чайник, чайно-кофейные принадлежности, шкаф, гигиенические наборы, халаты и тапочки, бесплатный Wi‑Fi.',
        'Отель удобно расположен рядом с трассой, а для гостей предусмотрена бесплатная парковка прямо у отеля.',
      ],
      cta: 'Выбрать номер', rooms: '596968,596971,596969,596972,596970,596973',
      image: { src: '/assets/images/home/home-stay-hotel-1.webp', width: 681, height: 839, alt: 'Номер в отеле «Тёплый берег»' },
    },
    {
      id: 'cottages', tab: 'Домики', title: 'Домики в берёзовой роще',
      summary: '8 уютных домиков среди берёз: 2-местные, 3-местные, 4-местные и просторный домик на 6 гостей.',
      paragraphs: [
        'Представьте утро, когда вы просыпаетесь под пение птиц, выходите на открытую террасу — а перед вами берёзовая роща и река Воронеж. Именно так начинается день в наших домиках в Березовой роще.',
        'В каждом домике есть всё необходимое для комфортного отдыха — гигиенические наборы, посуда и предметы быта.',
      ],
      cta: 'Выбрать домик', rooms: '645649,645650,645651,645652,645699,645700,645684,645685,645701,645702,645703,645704',
      image: { src: '/assets/images/home/home-stay-cottages-1.webp', width: 659, height: 815, alt: 'Интерьер домика в берёзовой роще' },
    },
  ];

  protected select(id: StayTab): void { this.state.tab.set(id); }

  /** Стрелки влево/вправо переключают вкладки, как в стандартном шаблоне WAI-ARIA. */
  protected onKey(event: KeyboardEvent): void {
    if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
    const next = this.state.tab() === 'hotel' ? 'cottages' : 'hotel';
    this.select(next);
    (event.currentTarget as HTMLElement).parentElement?.querySelector<HTMLElement>(`#stay-tab-${next}`)?.focus();
  }
}
