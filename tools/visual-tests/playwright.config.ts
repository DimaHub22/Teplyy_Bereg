import { defineConfig } from '@playwright/test';

// Тесты идут против запущенного SSR-сервера (npm run serve:ssr:frontend в frontend, порт 4000)
// и API заявок (npm run dev в backend, порт 3000). Адрес можно сменить: BASE_URL=http://localhost:4300
export default defineConfig({
  testDir: './tests',
  timeout: 90_000,
  fullyParallel: true,
  workers: 3,
  retries: 1, // сторонние виджеты (Bnovo, Яндекс) иногда отвечают медленно
  reporter: [['list'], ['html', { open: 'never', outputFolder: 'report' }]],
  use: {
    baseURL: process.env['BASE_URL'] || 'http://localhost:4000',
    channel: process.env['PW_CHANNEL'] || undefined,
    locale: 'ru-RU',
  },
  expect: { timeout: 20_000, toHaveScreenshot: { maxDiffPixelRatio: 0.03, animations: 'disabled' } },
});
