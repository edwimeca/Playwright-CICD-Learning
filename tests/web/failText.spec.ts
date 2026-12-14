import { test, expect } from '@playwright/test';

test('Controlled failure to generate debugging artifacts', async ({ page }) => {
  await page.goto('https://playwright.dev/');

  // This assertion is intentionally incorrect.
  await expect(page).toHaveTitle('This title does not exist');
});