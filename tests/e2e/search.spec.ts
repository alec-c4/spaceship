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

test('closes the search with Escape while the field holds text', async ({ page }) => {
  await page.goto('/');
  const trigger = page.getByRole('button', { name: 'Search', exact: true }).last();
  await trigger.click();
  const dialog = page.getByRole('dialog', { name: 'Search', exact: true });
  const input = dialog.getByRole('searchbox');
  await input.fill('spaceship');
  // Chrome spends Escape in a non-empty search field on clearing it, so the dialog never gets
  // its cancel event. A key event the browser does not handle stands in for that case.
  await input.dispatchEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true });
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

test('reports a failed search index request and allows retrying', async ({ page }) => {
  let requests = 0;
  await page.route('**/api/search.json', (route) => {
    requests += 1;
    return requests === 1
      ? route.fulfill({ status: 503, body: 'Unavailable' })
      : route.fulfill({
          json: [
            { id: 'recovered', data: { title: 'Recovered post', description: 'Online again' } },
          ],
        });
  });
  await page.goto('/');
  await page.getByRole('button', { name: 'Search', exact: true }).last().click();
  await expect(page.getByRole('alert')).toHaveText('Search is unavailable. Please try again.');
  await page.getByRole('button', { name: 'Try again' }).click();
  await page.getByRole('searchbox').fill('Recovered');
  await expect(page.getByRole('link', { name: 'Recovered post Online again' })).toBeVisible();
});

test('contains keyboard focus and supports pointer dismissal', async ({ page }) => {
  await page.goto('/');
  const trigger = page.getByRole('button', { name: 'Search', exact: true }).last();
  await trigger.click();
  const dialog = page.getByRole('dialog', { name: 'Search', exact: true });
  const cancel = dialog.getByRole('button', { name: 'Cancel' });
  await expect(cancel).toBeVisible();
  await page.keyboard.press('Shift+Tab');
  await expect(cancel).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(dialog.getByRole('searchbox')).toBeFocused();
  await cancel.click();
  await expect(dialog).not.toBeVisible();
  await expect(trigger).toBeFocused();
  await trigger.click();
  await page.mouse.click(1, 1);
  await expect(dialog).not.toBeVisible();
  await expect(trigger).toBeFocused();
});

test('ignores surrounding whitespace and matches titles without case sensitivity', async ({
  page,
}) => {
  await page.route('**/api/search.json', (route) =>
    route.fulfill({
      json: [{ id: 'match', data: { title: 'Astro post', description: 'A description' } }],
    })
  );
  await page.goto('/');
  await page.getByRole('button', { name: 'Search', exact: true }).last().click();
  const input = page.getByRole('searchbox');
  await input.fill('   ');
  await expect(page.getByText(/Start typing to search/)).toBeVisible();
  await input.fill(' ASTRO ');
  await expect(page.getByRole('link', { name: 'Astro post A description' })).toBeVisible();
});

test('selects the first matching result with Enter from the search field', async ({ page }) => {
  await page.route('**/api/search.json', (route) =>
    route.fulfill({ json: [{ id: 'selected', data: { title: 'Selected', description: 'Post' } }] })
  );
  await page.route('**/posts/selected', (route) =>
    route.fulfill({ body: '<h1>Selected</h1>', contentType: 'text/html' })
  );
  await page.goto('/');
  await page.getByRole('button', { name: 'Search', exact: true }).last().click();
  await page.getByRole('searchbox').fill('selected');
  await expect(page.getByRole('link', { name: 'Selected Post' })).toBeVisible();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/\/posts\/selected\/?$/);
});

for (const body of ['{broken json', '{"wrong":"shape"}']) {
  test(`reports an invalid search index: ${body}`, async ({ page }) => {
    await page.route('**/api/search.json', (route) =>
      route.fulfill({ body, contentType: 'application/json' })
    );
    await page.goto('/');
    await page.getByRole('button', { name: 'Search', exact: true }).last().click();
    await expect(page.getByRole('alert')).toHaveText('Search is unavailable. Please try again.');
  });
}

test('keeps composition keystrokes in the search field', async ({ page }) => {
  await page.route('**/api/search.json', (route) =>
    route.fulfill({
      json: [{ id: 'composition', data: { title: 'Composition', description: 'Post' } }],
    })
  );
  await page.goto('/');
  await page.getByRole('button', { name: 'Search', exact: true }).last().click();
  const input = page.getByRole('searchbox');
  await input.fill('composition');
  await expect(page.getByRole('link', { name: 'Composition Post' })).toBeVisible();
  await input.dispatchEvent('keydown', { key: 'Enter', isComposing: true });
  await expect(input).toBeFocused();
  await expect(page).toHaveURL('/');
});

test('fits the search controls on a narrow screen', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto('/');
  await page.getByRole('button', { name: 'Search', exact: true }).last().click();
  const dialog = page.getByRole('dialog', { name: 'Search', exact: true });
  const size = await dialog.evaluate((element) => ({
    width: element.clientWidth,
    content: element.scrollWidth,
  }));
  expect(size.content).toBeLessThanOrEqual(size.width);
  await expect(dialog.getByRole('button', { name: 'Cancel' })).toBeVisible();
});

test('fits the search controls on a narrow screen with larger text', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto('/');
  // A larger system text size, or a wider fallback font, makes the field want more room.
  await page.addStyleTag({ content: 'html { font-size: 20px; }' });
  await page.getByRole('button', { name: 'Search', exact: true }).last().click();
  const dialog = page.getByRole('dialog', { name: 'Search', exact: true });
  const size = await dialog.evaluate((element) => ({
    width: element.clientWidth,
    content: element.scrollWidth,
  }));
  expect(size.content).toBeLessThanOrEqual(size.width);
  await expect(dialog.getByRole('button', { name: 'Cancel' })).toBeInViewport({ ratio: 1 });
});
