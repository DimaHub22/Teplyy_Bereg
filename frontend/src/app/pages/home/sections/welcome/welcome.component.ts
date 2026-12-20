import { ChangeDetectionStrategy, Component } from '@angular/core';

/** «Добро пожаловать»: короткий рассказ о комплексе, четыре особенности и фото фасада отеля. */
@Component({
  selector: 'tb-home-welcome',
  standalone: true,
  templateUrl: './welcome.component.html',
  styleUrl: './welcome.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { id: 'about' },
})
export class HomeWelcomeComponent {
  protected readonly features = [
    { title: 'Тёплые локации', text: 'На территории комплекса — 10 «тёплых» локаций для вашего отдыха в любое время года' },
    { title: 'Уютные интерьеры', text: 'Номера и домики с современным интерьером оборудованы всеми необходимыми удобствами для комфортного отдыха' },
    { title: 'Вкусная еда', text: 'У нас можно позавтракать, пообедать и поужинать, устроить праздничный или романтический вечер' },
    { title: 'Рады питомцам', text: 'Наш комплекс дружелюбен к животным, и мы рады приветствовать вас с питомцем любого размера и веса' },
  ];
}
