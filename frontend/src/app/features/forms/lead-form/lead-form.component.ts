import { ChangeDetectionStrategy, Component, computed, inject, input, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, ValidatorFn, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AnalyticsService } from '../../../core/services/analytics.service';
import { LeadField, LeadFormConfig, LeadPayload } from './lead-form.model';
import { LeadService } from './lead.service';
import { RU_PHONE_RE, formatRuPhone } from './phone';

type State = 'idle' | 'sending' | 'success' | 'error';

const mustBeTrue: ValidatorFn = (c) => (c.value === true ? null : { required: true });

/**
 * Форма заявки. Поля и оформление — как у форм оригинала; добавлены
 * валидация, маска телефона, состояния отправки, защита от повторной
 * отправки и от спама (honeypot + минимальное время заполнения).
 */
@Component({
  selector: 'tb-lead-form',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './lead-form.component.html',
  styleUrl: './lead-form.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[style]': 'themeVars()', '[class.lf-box]': "variant() === 'box'" },
})
export class LeadFormComponent {
  readonly config = input.required<LeadFormConfig>();
  readonly source = input<string>('site');
  readonly submitLabel = input<string>('');
  /** line — поля с нижней чертой (как в оригинале); box — поля в рамке (дизайн-система) */
  readonly variant = input<'line' | 'box'>('line');

  private readonly leads = inject(LeadService);
  private readonly analytics = inject(AnalyticsService);
  private readonly router = inject(Router);
  private readonly shownAt = Date.now();
  private started = false;

  protected readonly state = signal<State>('idle');
  protected readonly uid = Math.random().toString(36).slice(2, 8);
  protected readonly honeypot = new FormControl('', { nonNullable: true });

  protected readonly fields = computed(() => this.config().fields);
  protected readonly form = computed(() => {
    const group: Record<string, FormControl> = {};
    for (const f of this.fields()) group[this.key(f)] = this.control(f);
    return new FormGroup(group);
  });

  protected readonly buttonText = computed(() => this.submitLabel() || this.config().theme?.['buttontitle'] || 'Отправить');

  protected readonly themeVars = computed(() => {
    const t = this.config().theme ?? {};
    const v: Record<string, string> = {};
    const map: Record<string, string> = {
      inputcolor: '--lf-input-color', inputbordercolor: '--lf-border', inputbgcolor: '--lf-input-bg',
      inputtitlecolor: '--lf-title-color', buttoncolor: '--lf-btn-color', buttonbgcolor: '--lf-btn-bg',
      buttonhoverbgcolor: '--lf-btn-bg-hover', togglelabelcolor: '--lf-label-color', inputelscolor: '--lf-els-color',
    };
    const px: Record<string, string> = {
      inputfontsize: '--lf-input-size', inputheight: '--lf-input-h', inputtitlefontsize: '--lf-title-size',
      buttonradius: '--lf-btn-radius', buttonheight: '--lf-btn-h', buttonwidth: '--lf-btn-w', buttonfontsize: '--lf-btn-size',
      inputradius: '--lf-input-radius', inputbordersize: '--lf-border-w', inputmargbottom: '--lf-gap', inputelsfontsize: '--lf-els-size',
    };
    for (const [k, css] of Object.entries(map)) if (t[k]) v[css] = t[k];
    for (const [k, css] of Object.entries(px)) if (t[k]) v[css] = `${t[k]}px`;
    if (t['inputfontweight']) v['--lf-input-weight'] = t['inputfontweight'];
    if (t['buttonfontweight']) v['--lf-btn-weight'] = t['buttonfontweight'];
    return v;
  });

  key(f: LeadField): string {
    switch (f.type) {
      case 'nm': return 'name';
      case 'ph': return 'phone';
      case 'em': return 'email';
      case 'cb': return 'consent';
      case 'rd': return 'interest';
      case 'sb': return 'guests';
      default: return f.name.replace(/\W+/g, '_') || 'message';
    }
  }

  private control(f: LeadField): FormControl {
    const v: ValidatorFn[] = [];
    if (f.type === 'cb') return new FormControl(!!f.checked, { nonNullable: true, validators: f.required ? [mustBeTrue] : [] });
    if (f.required) v.push(Validators.required);
    if (f.type === 'nm') v.push(Validators.minLength(2), Validators.maxLength(80));
    if (f.type === 'ph') v.push(Validators.pattern(RU_PHONE_RE));
    if (f.type === 'em') v.push(Validators.email, Validators.maxLength(120));
    return new FormControl('', { nonNullable: true, validators: v });
  }

  protected onPhoneInput(ev: Event): void {
    const el = ev.target as HTMLInputElement;
    const formatted = el.value.trim() === '' ? '' : formatRuPhone(el.value);
    this.form().get('phone')?.setValue(formatted, { emitEvent: false });
    el.value = formatted;
  }

  protected onPhoneFocus(ev: Event): void {
    const el = ev.target as HTMLInputElement;
    if (!el.value) { el.value = '+7 ('; this.form().get('phone')?.setValue('+7 ('); }
  }

  protected markStarted(): void {
    if (this.started) return;
    this.started = true;
    this.analytics.goal('lead_start', { source: this.source() });
  }

  protected invalid(name: string): boolean {
    const c = this.form().get(name);
    return !!c && c.invalid && (c.touched || c.dirty);
  }

  protected error(f: LeadField): string {
    const c = this.form().get(this.key(f));
    if (!c?.errors) return '';
    if (c.errors['required']) return f.type === 'cb' ? 'Нужно ваше согласие' : 'Обязательное поле';
    if (c.errors['pattern']) return 'Введите номер полностью: +7 (900) 000-00-00';
    if (c.errors['email']) return 'Проверьте адрес почты';
    if (c.errors['minlength']) return 'Слишком коротко';
    return 'Проверьте поле';
  }

  protected submit(): void {
    const form = this.form();
    if (this.state() === 'sending') return;
    form.markAllAsTouched();
    if (form.invalid) return;
    const v = form.getRawValue() as Record<string, string | boolean>;
    const payload: LeadPayload = {
      name: String(v['name'] ?? '').trim(),
      phone: String(v['phone'] ?? ''),
      email: v['email'] ? String(v['email']) : undefined,
      interest: v['interest'] ? String(v['interest']) : undefined,
      guests: v['guests'] ? String(v['guests']) : undefined,
      message: v['message'] ? String(v['message']) : undefined,
      consent: v['consent'] !== false,
      source: this.source(),
      page: this.router.url,
      website: this.honeypot.value,
      elapsed: Date.now() - this.shownAt,
    };
    this.state.set('sending');
    form.disable();
    this.leads.send(payload).subscribe({
      next: () => {
        this.state.set('success');
        this.analytics.goal('lead_submit', { source: this.source(), interest: payload.interest });
      },
      error: () => {
        this.state.set('error');
        form.enable();
      },
    });
  }

  protected again(): void {
    this.form().reset();
    this.form().enable();
    this.state.set('idle');
  }
}
