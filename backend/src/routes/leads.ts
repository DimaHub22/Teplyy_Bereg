import { randomUUID } from 'node:crypto';
import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';
import type { Config } from '../config.js';
import { leadSchema } from '../lib/lead.schema.js';
import type { Notifier } from '../lib/notify.js';
import { logger } from '../lib/logger.js';

export function leadsRouter(cfg: Config, notifier: Notifier): Router {
  const router = Router();
  const recent = new Map<string, number>(); // телефон → время последней заявки (защита от повторной отправки)

  router.post('/', rateLimit({
    windowMs: cfg.rateLimit.windowMs, limit: cfg.rateLimit.max, standardHeaders: 'draft-7', legacyHeaders: false,
    message: { ok: false, error: 'too_many_requests', message: 'Слишком много заявок. Попробуйте позже или позвоните нам.' },
  }), async (req, res) => {
    const parsed = leadSchema.safeParse(req.body);
    if (!parsed.success) {
      const fields = Object.fromEntries(parsed.error.issues.map((i) => [i.path.join('.') || '_', i.message]));
      res.status(422).json({ ok: false, error: 'validation', fields });
      return;
    }
    const lead = parsed.data;
    const id = randomUUID();
    // Ботам отвечаем «успехом», чтобы не подсказывать, как обойти защиту, но заявку не сохраняем
    if (lead.website || lead.elapsed < cfg.minFillMs) {
      logger.warn({ id, reason: lead.website ? 'honeypot' : 'too_fast', source: lead.source }, 'spam lead dropped');
      res.status(201).json({ ok: true, id });
      return;
    }
    const now = Date.now();
    for (const [k, t] of recent) if (now - t > 60_000) recent.delete(k);
    const key = `${lead.phone}|${lead.source}`;
    if (recent.has(key)) {
      res.status(201).json({ ok: true, id, duplicate: true });
      return;
    }
    recent.set(key, now);
    const { website: _w, elapsed: _e, consent: _c, ...data } = lead;
    try {
      const { channels } = await notifier.deliver({ ...data, id, createdAt: new Date().toISOString(), ip: req.ip });
      logger.info({ id, source: lead.source, channels }, 'lead accepted');
      res.status(201).json({ ok: true, id });
    } catch (err) {
      recent.delete(key);
      logger.error({ id, err }, 'lead delivery failed');
      res.status(502).json({ ok: false, error: 'delivery_failed', message: 'Не удалось отправить заявку. Позвоните нам: +7 (980) 556-11-13' });
    }
  });
  return router;
}
