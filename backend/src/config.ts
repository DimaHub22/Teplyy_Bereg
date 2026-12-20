import 'dotenv/config';

const num = (v: string | undefined, d: number) => (v && !Number.isNaN(Number(v)) ? Number(v) : d);

/** Настройки из переменных окружения (см. .env.example). Секреты живут только на сервере. */
export const config = {
  port: num(process.env['PORT'], 3000),
  env: process.env['NODE_ENV'] ?? 'development',
  siteOrigin: (process.env['SITE_ORIGIN'] ?? 'https://teplyy-bereg.ru').split(',').map((s) => s.trim()).filter(Boolean),
  trustProxy: num(process.env['TRUST_PROXY'], 0),
  logLevel: process.env['LOG_LEVEL'] ?? 'info',
  telegram: { token: process.env['TELEGRAM_BOT_TOKEN'] ?? '', chatId: process.env['TELEGRAM_CHAT_ID'] ?? '' },
  smtp: {
    host: process.env['SMTP_HOST'] ?? '',
    port: num(process.env['SMTP_PORT'], 465),
    secure: (process.env['SMTP_SECURE'] ?? 'true') === 'true',
    user: process.env['SMTP_USER'] ?? '',
    pass: process.env['SMTP_PASS'] ?? '',
    from: process.env['MAIL_FROM'] ?? '',
    to: process.env['MAIL_TO'] ?? '',
  },
  leadsFile: process.env['LEADS_FILE'] ?? './data/leads.jsonl',
  rateLimit: { max: num(process.env['RATE_LIMIT_MAX'], 5), windowMs: num(process.env['RATE_LIMIT_WINDOW_MIN'], 15) * 60_000 },
  /** Заявка, отправленная быстрее, считается ботом (мс). */
  minFillMs: 2500,
};
export type Config = typeof config;
