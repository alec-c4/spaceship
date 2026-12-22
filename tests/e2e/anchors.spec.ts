import { expect, test, type Page } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.route('**/*', (route) =>
    new URL(route.request().url()).hostname === '127.0.0.1' ? route.continue() : route.abort()
  );
});

async function openPostWithHeadings(page: Page) {
  const response = await page.request.get('/api/search.json');
  const posts: { id: string }[] = await response.json();
  for (const post of posts) {
    await page.goto(`/posts/${post.id}/`);
    if ((await page.locator('a.heading-link').count()) > 0) return `/posts/${post.id}/`;
  }
  throw new Error('No post with headings in the site content');
}

test('keeps a heading link on the current post', async ({ page }) => {
  const path = await openPostWithHeadings(page);
  const link = page.locator('a.heading-link').first();
  const hash = await link.getAttribute('href');

  await link.click();

  await expect(page).toHaveURL(new RegExp(`${path}${hash}$`));
});

test('keeps a table of contents link on the current post', async ({ page }) => {
  const path = await openPostWithHeadings(page);
  const link = page.locator('nav a[href^="#"]:not([href="#"])').first();
  const hash = await link.getAttribute('href');

  await link.click();

  await expect(page).toHaveURL(new RegExp(`${path}${hash}$`));
});
