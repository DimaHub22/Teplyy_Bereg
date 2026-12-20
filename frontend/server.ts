import { existsSync } from 'node:fs';
import { APP_BASE_HREF } from '@angular/common';
import { CommonEngine } from '@angular/ssr';
import express from 'express';
import compression from 'compression';
import { fileURLToPath } from 'node:url';
import { dirname, join, resolve } from 'node:path';
import bootstrap from './src/main.server';
import { RESPONSE } from './src/app/core/tokens/response.token';
import { REDIRECTS } from './src/server/redirects';

/**
 * SSR-сервер сайта. Отдаёт пререндеренные страницы и статику,
 * остальные адреса рендерит Angular. API заявок — отдельный сервис (../backend),
 * в production проксируется на /api веб-сервером (см. README).
 */
export function app(): express.Express {
  const server = express();
  const serverDistFolder = dirname(fileURLToPath(import.meta.url));
  const browserDistFolder = resolve(serverDistFolder, '../browser');
  const indexHtml = join(serverDistFolder, 'index.server.html');
  const commonEngine = new CommonEngine();

  server.disable('x-powered-by');
  server.set('view engine', 'html');
  server.set('views', browserDistFolder);

  // Базовые заголовки безопасности (CSP настраивается на веб-сервере, т. к. зависит от виджетов Bnovo/Яндекса)
  server.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('X-Frame-Options', 'SAMEORIGIN');
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
    next();
  });

  // 301 со старых адресов и со «слэша на конце»
  server.use((req, res, next) => {
    const path = req.path;
    const target = REDIRECTS[path] ?? (path.length > 1 && path.endsWith('/') ? path.replace(/\/+$/, '') : null);
    if (target) {
      const qs = req.originalUrl.slice(req.path.length);
      res.redirect(301, target + qs);
      return;
    }
    next();
  });

  // gzip/brotli-совместимое сжатие ответов (HTML zero-блоков хорошо сжимается: ~1,6 МБ → ~0,15 МБ)
  server.use(compression());

  // /api → сервис заявок (backend). В production это обычно делает nginx; здесь — для единого запуска.
  const apiTarget = process.env['API_URL'] || 'http://127.0.0.1:3000';
  server.use('/api', express.raw({ type: '*/*', limit: '16kb' }), async (req, res) => {
    try {
      const r = await fetch(apiTarget + req.originalUrl, {
        method: req.method,
        headers: {
          'content-type': req.headers['content-type'] || 'application/json',
          ...(req.headers.origin ? { origin: req.headers.origin } : {}),
          'x-forwarded-for': req.ip || '',
        },
        body: ['GET', 'HEAD'].includes(req.method) ? undefined : (req.body as Buffer),
        signal: AbortSignal.timeout(15000),
      });
      res.status(r.status).type(r.headers.get('content-type') || 'application/json').send(Buffer.from(await r.arrayBuffer()));
    } catch {
      res.status(502).json({ ok: false, error: 'api_unavailable' });
    }
  });

  // Пререндеренные страницы (dist/browser/<path>/index.html) отдаются по адресу без слэша
  server.get('**', (req, res, next) => {
    if (req.method !== 'GET' || /\.[a-z0-9]+$/i.test(req.path)) return next();
    const file = join(browserDistFolder, req.path === '/' ? '' : req.path, 'index.html');
    if (!file.startsWith(browserDistFolder) || !existsSync(file)) return next();
    res.setHeader('Cache-Control', 'public, max-age=0, must-revalidate');
    res.sendFile(file);
  });

  // Статика: файлы с хэшем — кэш на год, медиа — на месяц, HTML — без долгого кэша
  server.get('**', express.static(browserDistFolder, {
    index: false,
    redirect: false,
    setHeaders(res, filePath) {
      if (/\.[0-9a-z]{8,}\.(js|css)$/i.test(filePath) || filePath.includes('/media/')) {
        res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
      } else if (/\.(webp|jpe?g|png|svg|mp4|woff2)$/i.test(filePath)) {
        res.setHeader('Cache-Control', 'public, max-age=2592000');
      } else if (filePath.endsWith('.html')) {
        res.setHeader('Cache-Control', 'public, max-age=0, must-revalidate');
      }
    },
  }));

  server.get('**', (req, res, next) => {
    const { protocol, originalUrl, baseUrl, headers } = req;
    commonEngine
      .render({
        bootstrap,
        documentFilePath: indexHtml,
        url: `${protocol}://${headers.host}${originalUrl}`,
        publicPath: browserDistFolder,
        providers: [
          { provide: APP_BASE_HREF, useValue: baseUrl },
          { provide: RESPONSE, useValue: res },
        ],
      })
      .then((html) => res.send(html))
      .catch((err) => next(err));
  });

  return server;
}

function run(): void {
  const port = process.env['PORT'] || 4000;
  app().listen(port, () => console.log(`SSR-сервер «Тёплый берег»: http://localhost:${port}`));
}

run();
