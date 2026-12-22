import { expect, test } from '@playwright/test';

test.use({ reducedMotion: 'reduce' });

test.beforeEach(async ({ page }) => {
  await page.route('**/*', (route) =>
    new URL(route.request().url()).hostname === '127.0.0.1' ? route.continue() : route.abort()
  );
});

test('disables control transitions and theme animations for reduced motion', async ({
  page,
  browserName,
}) => {
  await page.goto('/');
  const logo = page.locator('header a').first();
  await expect(logo).toHaveCSS('transition-duration', '0s');
  // Safari moves to links with Option+Tab; plain Tab only visits form controls.
  await page.keyboard.press(browserName === 'webkit' ? 'Alt+Tab' : 'Tab');
  await expect(logo).toBeFocused();
  await expect(logo).toHaveCSS('outline-style', 'solid');
  await page
    .getByRole('button', { name: /Theme menu/i })
    .last()
    .click();
  await expect(page.getByRole('button', { name: 'Light', exact: true })).toBeVisible();
  const animations = await page
    .locator('header')
    .first()
    .evaluate(
      (header) =>
        header
          .getAnimations({ subtree: true })
          .filter((animation) => animation.playState === 'running').length
    );
  expect(animations).toBe(0);
});

test('uses immediate scrolling for a table of contents with reduced motion', async ({ page }) => {
  const response = await page.request.get('/api/search.json');
  const posts: { id: string }[] = await response.json();
  const links = page.locator('nav a[href^="#"]:not([href="#"])');
  for (const post of posts) {
    await page.goto(`/posts/${post.id}`);
    if (await links.count()) break;
  }
  const link = links.first();
  await expect(link).toBeVisible();
  await expect(page.locator('astro-island[component-url*="TableOfContents"]')).not.toHaveAttribute(
    'ssr'
  );
  await page.evaluate(() => {
    window.scrollTo = (options?: ScrollToOptions | number) => {
      (window as Window & { scrollBehavior?: ScrollBehavior }).scrollBehavior =
        typeof options === 'object' ? options.behavior : undefined;
    };
  });
  await link.click();
  await expect
    .poll(() =>
      page.evaluate(() => (window as Window & { scrollBehavior?: ScrollBehavior }).scrollBehavior)
    )
    .toBe('auto');
});
