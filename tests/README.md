# Playwright Tests

This directory contains end-to-end tests for the booking application using Playwright.

## Test Files

- `search.spec.js` - Comprehensive tests for the Search functionality

## Running Tests

### Run all tests
```bash
npm test
```

### Run tests in UI mode (interactive)
```bash
npm run test:ui
```

### Run tests in headed mode (see browser)
```bash
npm run test:headed
```

### Run tests in debug mode
```bash
npm run test:debug
```

### Run specific test file
```bash
npx playwright test tests/search.spec.js
```

### Run specific test
```bash
npx playwright test tests/search.spec.js -g "should filter results by type"
```

## Test Coverage

The Search functionality tests cover:

1. **Page Rendering**
   - Page loads correctly
   - Header and filters are visible
   - Results are displayed by default

2. **Filtering**
   - Filter by type (Flights, Hotels, Packages)
   - Filter by location
   - Filter by price range (min/max)
   - Clear filters functionality

3. **Sorting**
   - Sort by price
   - Sort by rating
   - Sort by date

4. **User Interactions**
   - Book Now button navigation
   - Authentication redirects
   - Empty state handling

5. **Edge Cases**
   - Special characters in search
   - Mobile responsive behavior
   - No results scenarios

## Configuration

Tests are configured in `playwright.config.js`. The configuration:
- Automatically starts the dev server before tests
- Runs tests on Chromium, Firefox, and WebKit
- Generates HTML reports
- Takes screenshots on failure

## Viewing Test Results

After running tests, view the HTML report:
```bash
npx playwright show-report
```

## Notes

- Tests require the dev server to be running (automatically handled by Playwright)
- Some tests require authentication - they will create test users if needed
- Tests include appropriate wait times for async operations
