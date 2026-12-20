import express, { type ErrorRequestHandler } from 'express';
import helmet from 'helmet';
import { pinoHttp } from 'pino-http';
import type { Config } from './config.js';
import { logger } from './lib/logger.js';
import { createNotifier, type Notifier } from './lib/notify.js';
import { leadsRouter } from './routes/leads.js';

export function createApp(cfg: Config, notifier: Notifier = createNotifier(cfg)) {
  const app = express();
  app.disable('x-powered-by');
  if (cfg.trustProxy) app.set('trust proxy', cfg.trustProxy);
  app.use(helmet());
  app.use(pinoHttp({ logger, autoLogging: { ignore: (req) => req.url === '/api/health' } }));

  // Только JSON и только с сайта (CORS: тот же домен; для другого — явный список SITE_ORIGIN)
  app.use('/api', (req, res, next) => {
    const origin = req.headers.origin;
    if (origin && !cfg.siteOrigin.includes(origin)) {
      res.status(403).json({ ok: false, error: 'forbidden_origin' });
      return;
    }
    if (origin) { res.setHeader('Access-Control-Allow-Origin', origin); res.setHeader('Vary', 'Origin'); }
    if (req.method === 'OPTIONS') {
      res.setHeader('Access-Control-Allow-Methods', 'POST');
      res.setHeader('Access-Control-Allow-Headers', 'content-type');
      res.status(204).end();
      return;
    }
    next();
  });
  app.use('/api', express.json({ limit: '16kb' }));

  app.get('/api/health', (_req, res) => { res.json({ ok: true }); });
  app.use('/api/leads', leadsRouter(cfg, notifier));
  app.use('/api', (_req, res) => { res.status(404).json({ ok: false, error: 'not_found' }); });

  const onError: ErrorRequestHandler = (err, req, res, _next) => {
    const status = typeof err?.status === 'number' ? err.status : 500;
    if (status >= 500) req.log?.error({ err }, 'unhandled error');
    res.status(status).json({ ok: false, error: status === 400 ? 'bad_request' : status === 413 ? 'too_large' : 'server_error' });
  };
  app.use(onError);
  return app;
}
