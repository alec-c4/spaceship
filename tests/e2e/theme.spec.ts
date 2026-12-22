import { expect, test } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.route('**/*', (route) =>
    new URL(route.request().url()).hostname === '127.0.0.1' ? route.continue() : route.abort()
  );
});

test('lets a personal theme restyle engine components through design tokens', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto('/');
  await page.addStyleTag({
    content: `:root {
      --content-width: 600px;
      --page-gutter: 13px;
      --section-gap: 11px;
      --card-padding: 7px;
      --radius-card: 3px;
      --shadow-card: rgb(0, 0, 255) 0px 0px 0px 1px;
      --shadow-raised: rgb(255, 0, 0) 1px 2px 3px 0px;
      --font-heading: monospace;
      --color-primary: rgb(1, 2, 3);
    }`,
  });
  const frame = page.locator('main').locator('..');
  await expect(frame).toHaveCSS('max-width', '600px');
  await expect(frame).toHaveCSS('padding-left', '13px');
  const sections = page.locator('main section').nth(1).locator('..');
  await expect(sections).toHaveCSS('row-gap', '11px');
  const project = page.locator('main section:has(a[href="/projects"]) article').first();
  await expect(project).toHaveCSS('padding-top', '7px');
  await expect(project).toHaveCSS('border-top-left-radius', '3px');
  await expect(project).toHaveCSS('box-shadow', 'rgb(0, 0, 255) 0px 0px 0px 1px');
  const postCard = page.locator('main article:has(a[href^="/posts/"])').first();
  await expect(postCard).toHaveCSS('border-top-left-radius', '3px');
  await expect(page.locator('main img').first().locator('..')).toHaveCSS(
    'box-shadow',
    'rgb(255, 0, 0) 1px 2px 3px 0px'
  );
  await expect(page.locator('main h2').first()).toHaveCSS('font-family', 'monospace');
  await page.locator('header a').first().hover();
  await expect(page.locator('header a').first()).toHaveCSS('color', 'rgb(1, 2, 3)');
});

async function openThemeMenu(page: import('@playwright/test').Page) {
  await page
    .getByRole('button', { name: /Theme menu/i })
    .last()
    .click();
  const light = page.getByRole('button', { name: 'Light', exact: true });
  await expect(light).toBeVisible();
  // The menu is the element around the option list; count only its own animations.
  return light.locator('xpath=../..').evaluate((menu) => menu.getAnimations().length);
}

test('animates menus for the duration a personal theme sets', async ({ page }) => {
  // Set both durations here, as the site's own theme may change the default.
  await page.goto('/');
  await page.addStyleTag({ content: ':root { --menu-duration: 200ms; }' });
  expect(await openThemeMenu(page)).toBeGreaterThan(0);

  await page.goto('/');
  await page.addStyleTag({ content: ':root { --menu-duration: 0ms; }' });
  expect(await openThemeMenu(page)).toBe(0);
});
