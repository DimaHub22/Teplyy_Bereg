import { ChangeDetectionStrategy, Component } from '@angular/core';
import { LeadFormComponent } from '../../../../features/forms/lead-form/lead-form.component';
import { LeadFormConfig } from '../../../../features/forms/lead-form/lead-form.model';
import { SITE } from '../../../../core/config/site.config';

/** Заявка на главной: заголовок слева, форма в карточке справа. */
@Component({
  selector: 'tb-home-lead',
  standalone: true,
  imports: [LeadFormComponent],
  templateUrl: './lead.component.html',
  styleUrl: './lead.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { id: 'zayavka' },
})
export class HomeLeadComponent {
  protected readonly phone = SITE.phones.hotel;
  protected readonly form: LeadFormConfig = {
    fields: [
      { type: 'nm', name: 'Name', title: 'Ваше имя', placeholder: 'Как к вам обращаться', required: true },
      { type: 'ph', name: 'Phone', title: 'Ваш телефон', placeholder: 'Phone', required: true },
      { type: 'rd', name: 'Что вас интересует?', title: 'Что вас интересует?', required: true,
        variants: ['Проживание', 'Банкет/корпоратив', 'Заказать столик в ресторан', 'Банный комплекс', 'Яхт-клуб', 'Другое'] },
      { type: 'cb', name: 'Checkbox', label: 'Я даю согласие на обработку персональных данных в соответствии с Политикой конфиденциальности.', required: true },
    ],
    theme: {
      inputcolor: '#3a2719', inputbordercolor: '#b9aa94', inputbgcolor: '#ffffff', inputtitlecolor: '#3a2719', togglelabelcolor: '#3a2719',
      inputfontsize: '16', inputheight: '48', inputradius: '12', inputbordersize: '1.5', inputtitlefontsize: '15', inputelsfontsize: '15', inputmargbottom: '20',
      buttontitle: 'Отправить заявку', buttoncolor: '#ffffff', buttonbgcolor: '#455722', buttonhoverbgcolor: '#38461c',
      buttonradius: '12', buttonheight: '52', buttonfontsize: '16', buttonfontweight: '600',
    },
  };
}
