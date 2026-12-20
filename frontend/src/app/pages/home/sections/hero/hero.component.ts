import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { BackgroundVideoComponent, VideoSource } from '../../../../shared/components/background-video/background-video.component';
import { BnovoSearchComponent } from '../../../../features/booking/bnovo-search/bnovo-search.component';
import { SITE } from '../../../../core/config/site.config';
import { UiService } from '../../../../core/services/ui.service';

/** Первый экран главной: видео комплекса, заголовок, адрес, кнопки и поиск дат Bnovo. */
@Component({
  selector: 'tb-home-hero',
  standalone: true,
  imports: [RouterLink, BackgroundVideoComponent, BnovoSearchComponent],
  templateUrl: './hero.component.html',
  styleUrl: './hero.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { id: 'top' },
})
export class HomeHeroComponent {
  protected readonly ui = inject(UiService);
  protected readonly mapLink = SITE.external.yandexMap;
  /** Видео первого экрана: лёгкая версия для телефонов, Full HD — для остальных. */
  protected readonly videoSources: VideoSource[] = [
    { src: '/assets/videos/home-hero-540.mp4', media: '(max-width: 767px)' },
    { src: '/assets/videos/home-hero-1080.mp4' },
  ];
}
