import { expect, test } from '@playwright/test';

test.describe('Shhly Core Flows', () => {
  test('landing page loads, validates input, and has no horizontal overflow', async ({
    page,
  }) => {
    await page.goto('/');

    await expect(
      page.getByRole('heading', { name: /say less\.\s*share freely\./i })
    ).toBeVisible();

    // Check no horizontal overflow on desktop or mobile
    const hasOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth
    );
    expect(hasOverflow).toBe(false);

    // Empty submit shows error
    await page.getByRole('button', { name: /open your room/i }).click();
    await expect(page.getByRole('alert')).toContainText(
      'Enter a room name to continue.'
    );

    // Valid slug navigates
    await page.getByPlaceholder('Enter a room name...').fill('Weekend Plan');
    await page.getByRole('button', { name: /open your room/i }).click();
    await expect(page).toHaveURL(/\/weekend-plan$/);
  });

  test('invalid room slug shows InvalidRoom screen', async ({ page }) => {
    await page.goto('/ab');
    await expect(
      page.getByRole('heading', { name: /this room link isn't valid\./i })
    ).toBeVisible();
  });

  test('legal & info pages are accessible', async ({ page }) => {
    for (const path of ['/about', '/privacy', '/terms', '/contact']) {
      await page.goto(path);
      await expect(page.locator('h1')).toBeVisible();
    }
  });
});
