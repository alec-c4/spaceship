import { expect, test } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  page.on('pageerror', (error) => {
    throw error;
  });
  await page.route('**/*', (route) =>
    new URL(route.request().url()).hostname === '127.0.0.1' ? route.continue() : route.abort()
  );
});

test('opens a named modal search with initial focus and restores focus on Escape', async ({
  page,
}) => {
  await page.goto('/');
  const trigger = page.getByRole('button', { name: 'Search', exact: true }).last();
  await trigger.click();
  const dialog = page.getByRole('dialog', { name: 'Search', exact: true });
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole('searchbox')).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(dialog).not.toBeVisible();
  await expect(trigger).toBeFocused();
});

test('moves through results with arrow keys and follows the focused result with Enter', async ({
  page,
}) => {
  await page.route('**/api/search.json', (route) =>
    route.fulfill({
      json: [
        { id: 'first', data: { title: 'Astro first', description: 'One' } },
        { id: 'second', data: { title: 'Astro second', description: 'Two' } },
      ],
    })
  );
  await page.route('**/posts/second', (route) =>
    route.fulfill({ body: '<h1>Selected post</h1>', contentType: 'text/html' })
  );
  await page.goto('/');
  await page.getByRole('button', { name: 'Search', exact: true }).last().click();
  await page.getByRole('searchbox').fill('astro');
  await expect(page.getByRole('link', { name: 'Astro first One' })).toBeVisible();
  await page.keyboard.press('ArrowDown');
  await expect(page.getByRole('link', { name: 'Astro first One' })).toBeFocused();
  await page.keyboard.press('ArrowDown');
  await expect(page.getByRole('link', { name: 'Astro second Two' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/\/posts\/second\/?$/);
});
