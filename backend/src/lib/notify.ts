import { appendFile, mkdir } from 'node:fs/promises';
import { dirname } from 'node:path';
import nodemailer from 'nodemailer';
import type { Config } from '../config.js';
import type { Lead } from './lead.schema.js';
import { logger } from './logger.js';

export interface StoredLead extends Omit<Lead, 'website' | 'elapsed' | 'consent'> { id: string; createdAt: string; ip?: string }

const SOURCES: Record<string, string> = {
  'home/lead': 'Главная — форма заявки',
  'home/hero/banquet': 'Главная — «Заказать банкет»',
  'newyear/booking': 'Новый год — бронирование праздника',
};

const esc = (s: string) => s.replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]!);

export function formatLead(l: StoredLead): string {
  const rows: [string, string | undefined][] = [
    ['Имя', l.name], ['Телефон', l.phone], ['E-mail', l.email], ['Интересует', l.interest], ['Гости и дата', l.guests],
    ['Комментарий', l.message], ['Форма', SOURCES[l.source] ?? l.source], ['Страница', l.page],
  ];
  return `<b>Новая заявка с сайта «Тёплый берег»</b>\n` + rows.filter(([, v]) => v).map(([k, v]) => `<b>${k}:</b> ${esc(v!)}`).join('\n');
}

export interface Notifier { deliver(lead: StoredLead): Promise<{ channels: string[] }> }

/** Доставка заявки: резервная запись в файл + Telegram и/или почта (что настроено). */
export function createNotifier(cfg: Config, fetchFn: typeof fetch = fetch): Notifier {
  const mailer = cfg.smtp.host && cfg.smtp.to
    ? nodemailer.createTransport({ host: cfg.smtp.host, port: cfg.smtp.port, secure: cfg.smtp.secure, auth: cfg.smtp.user ? { user: cfg.smtp.user, pass: cfg.smtp.pass } : undefined })
    : null;

  return {
    async deliver(lead) {
      const channels: string[] = [];
      const errors: unknown[] = [];
      if (cfg.leadsFile) {
        try {
          await mkdir(dirname(cfg.leadsFile), { recursive: true });
          await appendFile(cfg.leadsFile, JSON.stringify(lead) + '\n', 'utf8');
          channels.push('file');
        } catch (e) { errors.push(e); logger.error({ err: e }, 'lead file write failed'); }
      }
      const text = formatLead(lead);
      if (cfg.telegram.token && cfg.telegram.chatId) {
        try {
          const r = await fetchFn(`https://api.telegram.org/bot${cfg.telegram.token}/sendMessage`, {
            method: 'POST', headers: { 'content-type': 'application/json' },
            body: JSON.stringify({ chat_id: cfg.telegram.chatId, text, parse_mode: 'HTML', disable_web_page_preview: true }),
            signal: AbortSignal.timeout(10_000),
          });
          if (!r.ok) throw new Error(`telegram ${r.status}`);
          channels.push('telegram');
        } catch (e) { errors.push(e); logger.error({ err: e }, 'telegram failed'); }
      }
      if (mailer) {
        try {
          await mailer.sendMail({
            from: cfg.smtp.from || cfg.smtp.user, to: cfg.smtp.to,
            subject: `Заявка с сайта: ${lead.name}`,
            text: text.replace(/<\/?b>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&'),
            html: text.replace(/\n/g, '<br>'),
          });
          channels.push('email');
        } catch (e) { errors.push(e); logger.error({ err: e }, 'email failed'); }
      }
      // Заявка считается принятой, если сохранена хотя бы одним способом
      if (!channels.length) throw new AggregateError(errors, 'no delivery channel succeeded');
      return { channels };
    },
  };
}
