import { test as base } from '@playwright/test';

/** Страница без всплывающих окон: новогоднее предложение, заставка и баннер cookie уже закрыты. */
export const test = base.extend({
  page: async ({ page }, use) => {
    await page.addInitScript(() => {
      try {
        sessionStorage.setItem('vb-pop-ny-dismissed', '1');
        sessionStorage.setItem('tb-ny-intro', '1');
        localStorage.setItem('tb-cookie-consent', 'necessary');
      } catch { /* приватный режим */ }
    });
    await use(page);
  },
});
export { expect } from '@playwright/test';
