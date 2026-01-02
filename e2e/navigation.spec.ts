import { test, expect } from '@playwright/test';

test('has title and navigates to dashboard', async ({ page }) => {
  await page.goto('/');

  // Expect a title "to contain" a substring.
  await expect(page).toHaveTitle(/Portfolio Manager/);

  // Check for Sidebar
  await expect(page.getByRole('link', { name: 'Dashboard' })).toBeVisible();

  // Check for KPI Card
  await expect(page.getByText('Total Net Worth')).toBeVisible();
});

test('can navigate to transactions', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('link', { name: 'Transactions' }).click();
  await expect(page.getByRole('heading', { name: 'Transactions' })).toBeVisible();
});
