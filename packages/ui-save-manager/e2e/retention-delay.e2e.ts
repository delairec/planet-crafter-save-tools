import {type Page} from '@playwright/test';
import {refuseEveryStorageWriteOfThePagesOpenedNext} from './helpers/controlTheStorage';
import {expect, test} from './scenarioTest';
import {
  findTheKeptSaveFileNames,
  locateTheFixture,
  openTheClearHistoryConfirmation,
  openTheLoadSavePageRememberingSaves,
  openThePageOfTheMenu,
  openTheRememberSavesWarning,
  visualizeAndComeBackToTheLoadSavePage
} from './scenarioSteps';

const baselineSaveFixturePath = locateTheFixture('baseline_valid.json');
const otherPlayerSaveFixturePath = locateTheFixture('other-player_valid.json');

const sevenDaysDelay = 'retention-delay-0';
const thirtyDaysDelay = 'retention-delay-1';

const firstLoad = '2026-12-01T14:00:00Z';
const oneHourLater = '2026-12-01T15:00:00Z';
const fiveDaysLater = '2026-12-06T14:00:00Z';
const eightDaysLater = '2026-12-09T14:00:00Z';
const elevenDaysLater = '2026-12-12T14:00:00Z';
const thirtyOneDaysLater = '2027-01-01T14:00:00Z';

const eightDaysInMilliseconds = 691_200_000;

const pagesWithTheMenu = ['/load-save', '/merge', '/no-such-page'];

async function rememberTheSavesForThirtyDays(page: Page): Promise<void> {
  await openTheRememberSavesWarning(page);
  await page.getByTestId(thirtyDaysDelay).check();
  await page.getByTestId('confirm-remember-saves').click();
  await expect(page.getByTestId('kept-saves-title')).toBeVisible();
}

async function keepTheBaselineSave(page: Page): Promise<void> {
  await visualizeAndComeBackToTheLoadSavePage(page, baselineSaveFixturePath);
  await expect(findTheKeptSaveFileNames(page)).toHaveText(['baseline_valid.json']);
}

async function keepTheBaselineSaveForSevenDays(page: Page): Promise<void> {
  await page.clock.setFixedTime(firstLoad);
  await openTheLoadSavePageRememberingSaves(page);
  await keepTheBaselineSave(page);
}

async function keepTheBaselineSaveForThirtyDays(page: Page): Promise<void> {
  await page.clock.setFixedTime(firstLoad);
  await rememberTheSavesForThirtyDays(page);
  await keepTheBaselineSave(page);
}

async function expectNoSaveToBeListed(page: Page): Promise<void> {
  await expect(page.getByTestId('kept-saves-empty')).toBeVisible();
  await expect(findTheKeptSaveFileNames(page)).toHaveCount(0);
}

test.use({timezoneId: 'UTC'});

test.describe('Retention delay of the kept saves', () => {
  test.describe('When the Remember saves button is pressed', () => {
    test('should offer 7 days, already chosen, or 30 days', async ({page}) => {
      // Act
      await openTheRememberSavesWarning(page);

      // Assert
      await expect(page.getByTestId(/^retention-delay-label-\d+$/)).toHaveText(['7 days', '30 days']);
      await expect(page.getByTestId(sevenDaysDelay)).toBeChecked();
      await expect(page.getByTestId(thirtyDaysDelay)).not.toBeChecked();
    });

    test('should say when a kept save is removed and that the browser may remove it sooner', async ({page}) => {
      // Act
      await openTheRememberSavesWarning(page);

      // Assert
      await expect(page.getByTestId('retention-delays-note')).toHaveText(
        'A kept save is removed once this delay has passed since you last loaded it. Your browser may remove it sooner.'
      );
    });
  });

  test.describe('When the warning is opened again after 30 days were chosen and the warning cancelled', () => {
    test('should have 7 days chosen again', async ({page}) => {
      // Arrange
      await openTheRememberSavesWarning(page);
      await page.getByTestId(thirtyDaysDelay).check();
      await page.getByTestId('cancel-remember-saves').click();

      // Act
      await page.getByTestId('remember-saves').click();

      // Assert
      await expect(page.getByTestId(sevenDaysDelay)).toBeChecked();
    });
  });

  for (const address of pagesWithTheMenu) {
    test.describe(`When ${address} is opened once the 7 days have passed`, () => {
      test('should remove the save from the browser', async ({page}) => {
        // Arrange
        await keepTheBaselineSaveForSevenDays(page);
        await page.clock.setFixedTime(eightDaysLater);
        await page.goto(address);
        await expect(page.getByTestId('clear-history')).toBeVisible();
        await page.clock.setFixedTime(firstLoad);

        // Act
        await page.goto('/load-save');

        // Assert
        await expectNoSaveToBeListed(page);
      });
    });
  }

  test.describe('When the home page is opened once the 7 days have passed', () => {
    test('should remove the save from the browser', async ({page}) => {
      // Arrange
      await keepTheBaselineSaveForSevenDays(page);
      await page.clock.setFixedTime(eightDaysLater);
      await page.goto('/');
      await page.getByTestId('home-load-save-page-link').click();
      await expect(page.getByTestId('kept-saves-title')).toBeVisible();
      await page.clock.setFixedTime(firstLoad);

      // Act
      await page.reload();

      // Assert
      await expectNoSaveToBeListed(page);
    });
  });

  test.describe('When the page is reloaded before the 7 days have passed', () => {
    test('should still list the save', async ({page}) => {
      // Arrange
      await keepTheBaselineSaveForSevenDays(page);
      await page.clock.setFixedTime(fiveDaysLater);

      // Act
      await page.reload();

      // Assert
      await expect(findTheKeptSaveFileNames(page)).toHaveText(['baseline_valid.json']);
    });
  });

  test.describe('When the 7 days pass while the Load save page stays open', () => {
    test('should no longer list the save', async ({page}) => {
      // Arrange
      await page.clock.install({time: firstLoad});
      await openTheLoadSavePageRememberingSaves(page);
      await keepTheBaselineSave(page);

      // Act
      await page.clock.fastForward(eightDaysInMilliseconds);

      // Assert
      await expectNoSaveToBeListed(page);
    });
  });

  test.describe('When a kept save is loaded again as its 7 days have just passed, before the page hides it', () => {
    test('should hide it instead of loading it', async ({page}) => {
      // Arrange
      await page.clock.install({time: firstLoad});
      await openTheLoadSavePageRememberingSaves(page);
      await keepTheBaselineSave(page);
      await page.clock.pauseAt(oneHourLater);
      await page.clock.setSystemTime(eightDaysLater);

      // Act
      await page.getByTestId('kept-save-load-again-0').click();

      // Assert
      await expectNoSaveToBeListed(page);
      await expect(page.getByTestId('kept-saves-busy-indicator')).toBeHidden();
      await expect(page).toHaveURL(/\/load-save$/);
    });
  });

  test.describe('When the browser refuses every write as the page opens, no save being past its delay', () => {
    test('should list the kept saves as usual', async ({page}) => {
      // Arrange
      await keepTheBaselineSaveForSevenDays(page);
      await refuseEveryStorageWriteOfThePagesOpenedNext(page);

      // Act
      await page.reload();

      // Assert
      await expect(findTheKeptSaveFileNames(page)).toHaveText(['baseline_valid.json']);
      await expect(page.getByTestId('clear-history')).toBeVisible();
      await expect(page.getByTestId('kept-saves-storage-failure-message')).toBeHidden();
    });
  });

  test.describe('When the browser refuses to remove a save past its delay as the page opens', () => {
    test('should say so, list the other saves and still offer to clear the history', async ({page}) => {
      // Arrange
      await keepTheBaselineSaveForSevenDays(page);
      await page.clock.setFixedTime(fiveDaysLater);
      await visualizeAndComeBackToTheLoadSavePage(page, otherPlayerSaveFixturePath);
      await expect(findTheKeptSaveFileNames(page)).toHaveText(['other-player_valid.json', 'baseline_valid.json']);
      await refuseEveryStorageWriteOfThePagesOpenedNext(page);
      await page.clock.setFixedTime(eightDaysLater);

      // Act
      await page.reload();

      // Assert
      await expect(findTheKeptSaveFileNames(page)).toHaveText(['other-player_valid.json']);
      await expect(page.getByTestId('kept-saves-storage-failure-message')).toHaveText(
        'A save kept past its delay could not be removed from this browser.'
      );
      await expect(page.getByTestId('clear-history')).toBeVisible();
    });
  });

  test.describe('When a kept save was loaded again before the 7 days had passed', () => {
    test('should count the 7 days from that load', async ({page}) => {
      // Arrange
      await keepTheBaselineSaveForSevenDays(page);
      await page.clock.setFixedTime(fiveDaysLater);
      await page.getByTestId('kept-save-load-again-0').click();
      await expect(page.getByTestId('overview-identity-title')).toBeVisible();
      await openThePageOfTheMenu(page, 'Load another save');
      await expect(page.getByTestId('kept-save-load-date-0')).toHaveText('Loaded on 6 Dec 2026, 14:00');
      await page.clock.setFixedTime(elevenDaysLater);

      // Act
      await page.goto('/load-save');

      // Assert
      await expect(findTheKeptSaveFileNames(page)).toHaveText(['baseline_valid.json']);
    });
  });

  test.describe('When the site is visited anew after 30 days were chosen', () => {
    test('should still list a save loaded 8 days before', async ({page, context}) => {
      // Arrange
      await keepTheBaselineSaveForThirtyDays(page);
      const newVisit = await context.newPage();
      await newVisit.clock.setFixedTime(eightDaysLater);

      // Act
      await newVisit.goto('/load-save');

      // Assert
      await expect(findTheKeptSaveFileNames(newVisit)).toHaveText(['baseline_valid.json']);
    });

    test('should no longer list a save loaded 31 days before', async ({page, context}) => {
      // Arrange
      await keepTheBaselineSaveForThirtyDays(page);
      const newVisit = await context.newPage();
      await newVisit.clock.setFixedTime(thirtyOneDaysLater);

      // Act
      await newVisit.goto('/load-save');

      // Assert
      await expectNoSaveToBeListed(newVisit);
    });
  });

  test.describe('When the history is cleared without stopping the storage after 30 days were chosen', () => {
    test('should keep the saves loaded next for 30 days', async ({page}) => {
      // Arrange
      await keepTheBaselineSaveForThirtyDays(page);
      await openTheClearHistoryConfirmation(page);
      await page.getByTestId('clear-history-and-leave-the-save-open').click();
      await expect(page.getByTestId('kept-saves-empty')).toBeVisible();
      await keepTheBaselineSave(page);
      await page.clock.setFixedTime(eightDaysLater);

      // Act
      await page.reload();

      // Assert
      await expect(findTheKeptSaveFileNames(page)).toHaveText(['baseline_valid.json']);
    });
  });

  test.describe('When the storage is stopped after 30 days were chosen', () => {
    test('should offer the choice again with 7 days chosen', async ({page}) => {
      // Arrange
      await rememberTheSavesForThirtyDays(page);
      await openTheClearHistoryConfirmation(page);
      await page.getByTestId('stop-storing-saves').check();
      await page.getByTestId('confirm-clear-history').click();
      await expect(page.getByTestId('clear-history-confirmation')).toBeHidden();

      // Act
      await page.getByTestId('remember-saves').click();

      // Assert
      await expect(page.getByTestId(/^retention-delay-label-\d+$/)).toHaveText(['7 days', '30 days']);
      await expect(page.getByTestId(sevenDaysDelay)).toBeChecked();
    });
  });
});
