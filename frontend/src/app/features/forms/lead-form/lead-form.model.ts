/** Поле формы в формате, перенесённом из форм Zero-блоков оригинала. */
export interface LeadField {
  /** nm — имя, ph — телефон, em — email, rd — переключатели, sb — список, cb — согласие, ta — текст */
  type: 'nm' | 'ph' | 'em' | 'rd' | 'sb' | 'cb' | 'ta' | string;
  name: string;
  title?: string;
  placeholder?: string;
  label?: string;
  required?: boolean;
  variants?: string[];
  checked?: boolean;
}

export interface LeadFormConfig {
  fields: LeadField[];
  /** Оформление (цвета, размеры) — из настроек формы оригинала */
  theme?: Record<string, string>;
}

export interface LeadPayload {
  name: string;
  phone: string;
  email?: string;
  interest?: string;
  guests?: string;
  message?: string;
  consent: boolean;
  source: string;
  page: string;
  /** honeypot — должен остаться пустым */
  website: string;
  /** мс от показа формы до отправки (защита от ботов) */
  elapsed: number;
}
