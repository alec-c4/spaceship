import { expect, test } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.route('**/*', (route) =>
    new URL(route.request().url()).hostname === '127.0.0.1' ? route.continue() : route.abort()
  );
});

test('folds older project posts behind a button that shows and hides them', async ({ page }) => {
  await page.goto('/projects/mission-control');
  const posts = page.getByRole('complementary', { name: 'Posts about this project' });
  const older = posts.getByRole('link', { name: /Spaceship guide, part 1/ });
  const toggle = posts.getByRole('button');

  await expect(posts.getByRole('link')).toHaveCount(3);
  await expect(older).toBeHidden();
  await expect(toggle).toHaveText('Show all (5)');
  await expect(toggle).toHaveAttribute('aria-expanded', 'false');

  // Safari does not focus a clicked button, so the keyboard shows that focus stays on it.
  await toggle.focus();
  await page.keyboard.press('Enter');
  await expect(older).toBeVisible();
  await expect(toggle).toHaveAttribute('aria-expanded', 'true');
  await expect(toggle).toHaveText('Show fewer');
  await expect(toggle).toBeFocused();

  await toggle.click();
  await expect(older).toBeHidden();
  await expect(toggle).toHaveText('Show all (5)');
  await expect(toggle).toHaveAttribute('aria-expanded', 'false');
});
