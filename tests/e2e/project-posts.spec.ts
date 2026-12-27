import { expect, test, type Page } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.route('**/*', (route) =>
    new URL(route.request().url()).hostname === '127.0.0.1' ? route.continue() : route.abort()
  );
});

// The engine tests run on every site, so find a project of this site with more than three posts.
async function findProjectWithFoldedPosts(page: Page) {
  await page.goto('/projects');
  const paths = await page
    .locator('a[href^="/projects/"]')
    .evaluateAll((links) => [...new Set(links.map((link) => link.getAttribute('href') ?? ''))]);
  for (const path of paths) {
    await page.goto(path);
    if ((await page.locator('[data-project-posts-toggle]').count()) > 0) return true;
  }
  return false;
}

test('folds older project posts behind a button that shows and hides them', async ({ page }) => {
  test.skip(!(await findProjectWithFoldedPosts(page)), 'No project here has more than three posts');
  const posts = page.getByRole('complementary', { name: 'Posts about this project' });
  const links = posts.getByRole('link');
  const toggle = posts.getByRole('button');

  await expect(links).toHaveCount(3);
  await expect(toggle).toHaveText(/^Show all \(\d+\)$/);
  await expect(toggle).toHaveAttribute('aria-expanded', 'false');
  const total = Number((await toggle.textContent())?.match(/\d+/)?.[0]);

  // Safari does not focus a clicked button, so the keyboard shows that focus stays on it.
  await toggle.focus();
  await page.keyboard.press('Enter');
  await expect(links).toHaveCount(total);
  await expect(toggle).toHaveAttribute('aria-expanded', 'true');
  await expect(toggle).toHaveText('Show fewer');
  await expect(toggle).toBeFocused();

  await toggle.click();
  await expect(links).toHaveCount(3);
  await expect(toggle).toHaveText(`Show all (${total})`);
  await expect(toggle).toHaveAttribute('aria-expanded', 'false');
});
