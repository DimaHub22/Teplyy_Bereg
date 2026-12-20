import { test, expect } from '@playwright/test';

// Раскрытая галерея домика не должна раздвигать страницу (раньше на телефоне страница становилась шире экрана).
for (const w of [360, 390, 768, 1024]) {
  test(`/domikivroshe — «Смотреть фото» не ломает ширину на ${w}px`, async ({ page }) => {
    await page.setViewportSize({ width: w, height: 844 });
    await page.goto('/domikivroshe');
    const btn = page.locator('#cottage-1 button[aria-controls]');
    await btn.scrollIntoViewIfNeeded();
    await btn.click();
    await expect(page.locator('#gal-1 tb-drag-gallery')).toBeVisible();
    await page.waitForTimeout(800);
    const over = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(over).toBeLessThanOrEqual(0);
  });
}
