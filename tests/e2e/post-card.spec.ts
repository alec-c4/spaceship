import { expect, test } from '@playwright/test';

test.use({ viewport: { width: 375, height: 812 } });

test.beforeEach(async ({ page }) => {
  await page.route('**/*', (route) =>
    new URL(route.request().url()).hostname === '127.0.0.1' ? route.continue() : route.abort()
  );
});

test('keeps each post card tag on one line on a narrow screen', async ({ page }) => {
  await page.goto('/');
  const cards = page.locator('article');
  await expect(cards.first()).toBeVisible();
  const index = await cards.evaluateAll((articles) =>
    articles.findIndex(
      (article) =>
        [...article.querySelectorAll('span')].filter((span) => span.textContent?.startsWith('#'))
          .length >= 2
    )
  );
  expect(index, 'a post card with at least two tags').toBeGreaterThanOrEqual(0);
  const tags = cards.nth(index).locator('span', { hasText: /^#/ });

  // Long multi-word tags broke the layout; the demo tags are short single words.
  const lineCounts = await tags.evaluateAll((elements) => {
    elements.forEach((element) => {
      element.textContent = '#development automation';
    });
    return elements.map((element) => {
      const lineHeight = parseFloat(getComputedStyle(element).lineHeight);
      return Math.round(element.getBoundingClientRect().height / lineHeight);
    });
  });

  expect(lineCounts).toEqual(lineCounts.map(() => 1));
});
