import {expect, test} from './scenarioTest';

const unknownAddresses = [
  '/no-such-page',
  '/no-such-page/deeper',
  '/no-such-file.js',
  '/assets/no-such-script.js',
  '/assets/no-such-style.css'
];

const toolsPageAddresses = ['/', '/load-save', '/merge'];

const savePageAddresses = ['/overview', '/configuration', '/power', '/terraformation', '/players'];

test.describe('Addresses of the site', () => {
  for (const address of unknownAddresses) {
    test.describe(`When ${address}, which the site does not serve, is opened`, () => {
      test('should show the Not Found page, answered as not found and never kept', async ({page}) => {
        // Act
        const response = await page.goto(address);

        // Assert
        expect(response?.status()).toBe(404);
        expect(await response?.headerValue('Cache-Control')).toBe('no-store');
        await expect(page.getByTestId('not-found-title')).toHaveText('Not Found');
      });
    });
  }

  for (const address of toolsPageAddresses) {
    test.describe(`When ${address}, a page that needs no save, is opened`, () => {
      test('should answer with the page', async ({request}) => {
        // Act
        const response = await request.get(address, {maxRedirects: 0});

        // Assert
        expect(response.status()).toBe(200);
      });
    });
  }

  for (const address of savePageAddresses) {
    test.describe(`When ${address}, a page of a save, is opened with no save loaded`, () => {
      test('should redirect to the Load save page', async ({request}) => {
        // Act
        const response = await request.get(address, {maxRedirects: 0});

        // Assert
        expect(response.status()).toBe(302);
        expect(response.headers()['location']).toBe('/load-save');
      });
    });
  }

  test.describe('When a page loads a script of the build', () => {
    test('should let the browser keep the script for a year', async ({page}) => {
      // Arrange
      const scriptAnswered = page.waitForResponse(/\/assets\/[^/]+\.js$/);

      // Act
      await page.goto('/');

      // Assert
      const response = await scriptAnswered;
      expect(response.status()).toBe(200);
      expect(await response.headerValue('Cache-Control')).toBe('public, max-age=31536000, immutable');
    });
  });
});
