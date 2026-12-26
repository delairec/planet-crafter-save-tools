import {type Page} from '@playwright/test';
import {failEveryCallOf} from './helpers/failEveryCallOf';
import {expect, test} from './scenarioTest';
import {locateTheFixture, openThePageOfTheMenu, visualizeTheSave} from './scenarioSteps';

const saveFixturePath = locateTheFixture('baseline_valid.json');

declare global {
  interface Window {
    loggedErrors: string[];
  }
}

async function recordLoggedErrors(page: Page): Promise<void> {
  await page.addInitScript(() => {
    window.loggedErrors = [];
    const logError = console.error;
    console.error = (...details: unknown[]) => {
      window.loggedErrors.push(details.map(String).join(' '));
      logError(...details);
    };
  });
}

async function openTheHomePageOnTheLoadedSave(page: Page): Promise<void> {
  await visualizeTheSave(page, saveFixturePath);
  await expect(page.getByTestId('overview-identity-title')).toHaveText('Merged Save');
  await page.getByTestId('application-title-link').click();
}

test.describe('Failed load of a part of the menu', () => {
  test.describe('When the save identity fails to load', () => {
    test('should say so in the place of the identity and log the cause', async ({page}) => {
      // Arrange
      await recordLoggedErrors(page);
      await failEveryCallOf(page, 'loadSaveIdentity', 'The identity is out of reach');

      // Act
      await visualizeTheSave(page, saveFixturePath);

      // Assert
      await expect(page.getByTestId('save-identity').getByTestId('save-identity-failure')).toHaveText('This section could not be displayed.');
      expect(await page.evaluate(() => window.loggedErrors)).toContain('Error: The identity is out of reach');
    });

    test('should keep the players and the pages of the save within reach', async ({page}) => {
      // Arrange
      await failEveryCallOf(page, 'loadSaveIdentity', 'The identity is out of reach');
      await visualizeTheSave(page, saveFixturePath);
      await expect(page.getByTestId('player-summary-0')).toBeVisible();

      // Act
      await openThePageOfTheMenu(page, 'Configuration');

      // Assert
      await expect(page.getByTestId('modifiers-title')).toHaveText('Modifiers');
    });

    test('should say so on the home page and still unload the save from it', async ({page}) => {
      // Arrange
      await failEveryCallOf(page, 'loadSaveIdentity', 'The identity is out of reach');
      await openTheHomePageOnTheLoadedSave(page);
      await expect(page.getByTestId('home-loaded-save-failure')).toHaveText('This section could not be displayed.');

      // Act
      await page.getByTestId('unload-save').click();

      // Assert
      await expect(page.getByTestId('home-loaded-save')).toBeHidden();
      await expect(page.getByTestId('home-load-save-page-link')).toHaveText('Load save');
    });
  });

  test.describe('When the players menu fails to load', () => {
    test('should say so in the place of the players and log the cause', async ({page}) => {
      // Arrange
      await recordLoggedErrors(page);
      await failEveryCallOf(page, 'loadPlayersMenu', 'The players are out of reach');

      // Act
      await visualizeTheSave(page, saveFixturePath);

      // Assert
      await expect(page.getByTestId('players-pages').getByTestId('players-menu-failure')).toHaveText('This section could not be displayed.');
      expect(await page.evaluate(() => window.loggedErrors)).toContain('Error: The players are out of reach');
    });

    test('should keep the identity and the pages of the save within reach', async ({page}) => {
      // Arrange
      await failEveryCallOf(page, 'loadPlayersMenu', 'The players are out of reach');
      await visualizeTheSave(page, saveFixturePath);
      await expect(page.getByTestId('save-identity-file-name')).toHaveText('baseline_valid.json');

      // Act
      await openThePageOfTheMenu(page, 'Configuration');

      // Assert
      await expect(page.getByTestId('modifiers-title')).toHaveText('Modifiers');
    });
  });
});
