import { ChangeDetectionStrategy, Component, ElementRef, HostListener, effect, inject, viewChild } from '@angular/core';
import { UiService } from '../../../core/services/ui.service';
import { LeadFormComponent } from '../../forms/lead-form/lead-form.component';
import { LeadFormConfig } from '../../forms/lead-form/lead-form.model';

/** Окно «Заказать звонок» — в оригинале кнопка в шапке не работала. */
@Component({
  selector: 'tb-callback-modal',
  standalone: true,
  imports: [LeadFormComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (ui.modal() === 'callback') {
      <div class="modal" (click)="onBackdrop($event)">
        <div class="modal__dialog" role="dialog" aria-modal="true" aria-labelledby="cb-title" #dialog tabindex="-1">
          <button type="button" class="modal__close" aria-label="Закрыть" (click)="ui.closeModal()">×</button>
          <h2 id="cb-title" class="modal__title">Заказать звонок</h2>
          <p class="modal__text">Оставьте номер — перезвоним, ответим на вопросы и подберём свободные даты.</p>
          <tb-lead-form [config]="config" [source]="'callback/' + ui.modalSource()" submitLabel="Перезвоните мне" />
        </div>
      </div>
    }
  `,
  styles: `
    .modal { position: fixed; inset: 0; z-index: 2000; display: flex; align-items: center; justify-content: center;
      padding: 20px; background: rgba(27, 10, 10, .7); animation: fade .25s ease; }
    .modal__dialog { position: relative; width: 100%; max-width: 460px; max-height: calc(100vh - 40px); overflow-y: auto;
      padding: 40px 32px 32px; background: var(--tb-cream); color: var(--tb-brown); border-radius: 16px; outline: none; }
    .modal__close { position: absolute; top: 8px; right: 8px; width: 44px; height: 44px; border: 0; background: none;
      font-size: 32px; line-height: 1; color: var(--tb-brown); cursor: pointer; }
    .modal__title { font: 600 28px/1.2 var(--t-text-font); margin: 0 0 8px; }
    .modal__text { font: 400 16px/1.5 var(--t-text-font); margin: 0 0 20px; }
    @keyframes fade { from { opacity: 0; } }
  `,
})
export class CallbackModalComponent {
  protected readonly ui = inject(UiService);
  private readonly dialog = viewChild<ElementRef<HTMLElement>>('dialog');
  protected readonly config: LeadFormConfig = {
    fields: [
      { type: 'nm', name: 'name', placeholder: 'Ваше имя', required: true },
      { type: 'ph', name: 'phone', title: 'Ваш телефон', required: true },
      { type: 'cb', name: 'consent', required: true },
    ],
    theme: { inputcolor: '#3c291b', inputbordercolor: '#3c291b', inputtitlecolor: '#3c291b', togglelabelcolor: '#3c291b',
      buttonbgcolor: '#3c291b', buttonhoverbgcolor: '#5a3f2b', buttoncolor: '#faf2e8', buttonradius: '30', buttonheight: '48', inputfontsize: '16' },
  };

  constructor() {
    effect(() => { if (this.ui.modal() === 'callback') queueMicrotask(() => this.dialog()?.nativeElement.focus()); });
  }

  @HostListener('document:keydown.escape')
  onEsc(): void { if (this.ui.modal()) this.ui.closeModal(); }

  onBackdrop(e: MouseEvent): void { if (e.target === e.currentTarget) this.ui.closeModal(); }
}
