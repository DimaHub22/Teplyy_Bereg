import { z } from 'zod';

const PHONE_RE = /^\+7 \(\d{3}\) \d{3}-\d{2}-\d{2}$/;
const clean = (max: number) => z.string().trim().max(max).transform((s) => s.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, ''));

/** Заявка с сайта. Совпадает с LeadPayload во frontend (features/forms/lead-form/lead-form.model.ts). */
export const leadSchema = z.object({
  name: clean(80).pipe(z.string().min(2, 'Укажите имя')),
  phone: z.string().trim().regex(PHONE_RE, 'Телефон в формате +7 (999) 999-99-99'),
  email: z.union([z.literal(''), z.email('Неверный e-mail').max(120)]).optional(),
  interest: clean(120).optional(),
  guests: clean(120).optional(),
  message: clean(2000).optional(),
  consent: z.literal(true, { message: 'Нужно согласие на обработку персональных данных' }),
  source: clean(80).pipe(z.string().min(1)),
  page: clean(200).pipe(z.string().startsWith('/')),
  /** honeypot: живой посетитель поле не видит и не заполняет */
  website: z.string().max(200).optional().default(''),
  /** время заполнения формы, мс */
  elapsed: z.number().int().nonnegative().max(86_400_000),
}).strict();

export type Lead = z.infer<typeof leadSchema>;
