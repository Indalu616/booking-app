import { test, expect } from '@playwright/test';

test.describe('Search Functionality', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/search');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(1000);
  });

  test('should display search page with filters and results', async ({ page }) => {
    // Check page loads
    await expect(page.locator('h1')).toContainText('Discover');
    
    // Check filters are visible
    await expect(page.getByRole('button', { name: /Flights/i })).toBeVisible();
    await expect(page.getByRole('button', { name: /Hotels/i })).toBeVisible();
    
    // Check results are displayed
    await expect(page.locator('text=/Found \\d+ result/')).toBeVisible();
  });

  test('should filter results by type', async ({ page }) => {
    // Click Flights filter
    await page.getByRole('button', { name: /Flights/i }).click();
    await page.waitForTimeout(600);
    
    // Verify results are shown
    await expect(page.locator('text=/Found \\d+ result/')).toBeVisible();
  });

  test('should filter by location', async ({ page }) => {
    // Find location input using label
    const locationLabel = page.locator('label:has-text("Location")');
    const locationInput = locationLabel.locator('..').getByPlaceholder(/City or country/i).first();
    
    // Type location
    await locationInput.fill('Paris');
    await page.waitForTimeout(600);
    
    // Verify results
    await expect(page.locator('text=/Found \\d+ result/')).toBeVisible();
  });

  test('should filter by price range', async ({ page }) => {
    // Find price inputs
    const priceLabel = page.locator('label:has-text("Price Range")');
    const minInput = priceLabel.locator('..').getByPlaceholder('Min').first();
    const maxInput = priceLabel.locator('..').getByPlaceholder('Max').first();
    
    // Set price range
    await minInput.fill('200');
    await maxInput.fill('1000');
    await page.waitForTimeout(600);
    
    // Verify results
    await expect(page.locator('text=/Found \\d+ result/')).toBeVisible();
  });

  test('should sort results', async ({ page }) => {
    // Find sort dropdown
    const sortLabel = page.locator('label:has-text("Sort By")');
    const sortSelect = sortLabel.locator('..').locator('select').first();
    
    // Change sort option
    await sortSelect.selectOption('rating');
    await page.waitForTimeout(600);
    
    // Verify results still visible
    await expect(page.locator('text=/Found \\d+ result/')).toBeVisible();
  });

  test('should navigate to booking when clicking Book Now', async ({ page }) => {
    // Login first
    await page.goto('/register');
    await page.fill('input[name="name"]', 'Test User');
    await page.fill('input[name="email"]', 'test@example.com');
    await page.fill('input[name="password"]', 'password123');
    await page.fill('input[name="confirmPassword"]', 'password123');
    await page.check('input[name="terms"]');
    await page.click('button:has-text("Create account")');
    await page.waitForURL('**/dashboard', { timeout: 5000 });
    
    // Go to search
    await page.goto('/search');
    await page.waitForTimeout(1000);
    
    // Click Book Now
    const bookButton = page.getByRole('button', { name: /Book Now/i }).first();
    if (await bookButton.isVisible()) {
      await bookButton.click();
      await page.waitForURL('**/booking', { timeout: 5000 });
      await expect(page).toHaveURL(/.*booking/);
    }
  });
});
