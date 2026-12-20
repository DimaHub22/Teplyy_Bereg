import { expect, test } from './fixtures';

test.describe('Форма заявки на главной', () => {
  test('проверка полей, отправка и повторная защита', async ({ page }) => {
    let posted = 0;
    // Перехват API: тест не создаёт реальных заявок
    await page.route('**/api/leads', async (route) => {
      posted++;
      await new Promise((r) => setTimeout(r, 300));
      await route.fulfill({ status: 201, contentType: 'application/json', body: JSON.stringify({ ok: true, id: 'test' }) });
    });
    await page.goto('/#zayavka', { waitUntil: 'load' });
    const form = page.locator('tb-lead-form form').first();
    await form.scrollIntoViewIfNeeded();
    await form.locator('button[type="submit"]').click();
    await expect(form.locator('[aria-invalid="true"]').first()).toBeVisible();
    expect(posted).toBe(0);
    await form.locator('input.lf__input[type="text"]').first().fill('Тест');
    await form.locator('input[type="tel"]').first().fill('9801234567');
    await expect(form.locator('input[type="tel"]').first()).toHaveValue('+7 (980) 123-45-67');
    const radio = form.locator('input[type="radio"]');
    if (await radio.count()) await radio.first().check({ force: true });
    const consent = form.locator('input[type="checkbox"]');
    if (await consent.count()) await consent.first().check({ force: true });
    await page.waitForTimeout(2600); // защита от ботов: слишком быстрая отправка отбрасывается
    const submit = form.locator('button[type="submit"]');
    await submit.click();
    await submit.click({ force: true }).catch(() => undefined); // двойной клик не даёт второй заявки
    await expect(page.getByText(/спасибо|заявка отправлена|получили/i).first()).toBeVisible();
    expect(posted).toBe(1);
  });

  test('форма «Новый год»: проверка и отправка', async ({ page }) => {
    let body: Record<string, unknown> | null = null;
    await page.route('**/api/leads', async (route) => {
      body = route.request().postDataJSON();
      await route.fulfill({ status: 201, contentType: 'application/json', body: '{"ok":true,"id":"t"}' });
    });
    await page.goto('/happynewyear2027#vb-bkk', { waitUntil: 'load' });
    await page.keyboard.press('Escape'); // пропустить заставку
    const form = page.locator('#vb-bkk-form');
    await expect(form.locator('[name="website"]')).toHaveCount(1); // обработчик формы подключён после гидратации
    await form.scrollIntoViewIfNeeded();
    await form.locator('[type="submit"]').click();
    await expect(form.locator('[aria-invalid="true"]').first()).toBeVisible();
    await form.locator('[name="Name"]').fill('Анна');
    await form.locator('[name="Phone"]').fill('9801112233');
    await page.waitForTimeout(2600);
    await form.locator('[type="submit"]').click();
    await expect(form.locator('.js-successbox')).toBeVisible();
    expect(body).toMatchObject({ name: 'Анна', phone: '+7 (980) 111-22-33', source: 'newyear/booking' });
  });

  test('окно «Заказать банкет» открывается и закрывается по Esc', async ({ page }) => {
    await page.goto('/', { waitUntil: 'load' });
    await page.getByRole('button', { name: /заказать банкет/i }).first().click();
    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
  });
});
