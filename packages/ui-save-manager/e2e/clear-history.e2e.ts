import {type Page} from '@playwright/test';
import {refuseEveryStorageWriteOfTheOpenPage} from './helpers/controlTheStorage';
import {expect, test} from './scenarioTest';
import {
  expectSavesNotToBeKept,
  findTheKeptSaveFileNames,
  keepASaveAndLeaveItLoaded,
  keepASaveWithNoneLoaded,
  locateTheFixture,
  openTheClearHistoryConfirmation,
  openTheClearHistoryConfirmationWithASaveLoaded,
  openTheClearHistoryConfirmationWithNoneLoaded,
  openTheLoadSavePageRememberingSaves,
  openThePageOfTheMenu,
  visualizeAndComeBackToTheLoadSavePage,
  visualizeTheSave
} from './scenarioSteps';

const baselineSaveFixturePath = locateTheFixture('baseline_valid.json');
const otherPlayerSaveFixturePath = locateTheFixture('other-player_valid.json');

const clearHistoryWarning = 'Every save kept in this browser will be removed. The save files on this computer are left untouched.';

const pagesWithTheMenu = ['Overview', 'Configuration', 'Power', 'Terraformation', 'Load another save', 'Merge two saves'];
const addressesOpenWithNoSaveLoaded = ['/load-save', '/merge', '/no-such-page'];
const pagesOfTheLoadedSave = ['Overview', 'Configuration', 'Power', 'Terraformation'];

async function expectClearHistoryBetween(page: Page, testIdAbove: string, testIdBelow: string): Promise<void> {
  await expect(page.getByTestId('clear-history')).toHaveText('Clear history');
  const boxAbove = (await page.getByTestId(testIdAbove).boundingBox())!;
  const clearHistoryBox = (await page.getByTestId('clear-history').boundingBox())!;
  const boxBelow = (await page.getByTestId(testIdBelow).boundingBox())!;
  expect(clearHistoryBox.y).toBeGreaterThanOrEqual(boxAbove.y + boxAbove.height);
  expect(boxBelow.y).toBeGreaterThanOrEqual(clearHistoryBox.y + clearHistoryBox.height);
}

async function expectRememberSavesInPlaceOfClearHistory(page: Page): Promise<void> {
  await expect(page.getByTestId('remember-saves')).toBeVisible();
  await expect(page.getByTestId('clear-history')).toBeHidden();
  await expect(page.getByTestId('kept-saves-clear-history')).toBeHidden();
}

async function askToClearTheHistoryAndStopTheStorage(page: Page): Promise<void> {
  await openTheClearHistoryConfirmationWithNoneLoaded(page, baselineSaveFixturePath);
  await page.getByTestId('stop-storing-saves').check();
}

async function clearTheHistoryLeavingTheSaveOpen(page: Page): Promise<void> {
  await openTheClearHistoryConfirmationWithASaveLoaded(page, baselineSaveFixturePath);
  await page.getByTestId('confirm-clear-history').click();
  await expect(page.getByTestId('clear-history-confirmation')).toBeHidden();
}

async function expectTheLoadSavePageWithoutTheLoadedSave(page: Page): Promise<void> {
  await expect(page).toHaveURL(/\/load-save$/);
  await expect(page.getByTestId('save-file')).toBeVisible();
  await expect(page.getByTestId('save-identity')).toBeHidden();
  await expect(page.getByTestId('save-pages')).toBeHidden();
  await expect(page.getByTestId('players-pages')).toBeHidden();
  await expect(page.getByTestId('kept-saves-empty')).toBeVisible();
}

test.describe('Clear history', () => {
  test.describe('When a save is loaded while saves are not kept', () => {
    test('should not be offered', async ({page}) => {
      // Arrange
      await visualizeTheSave(page, baselineSaveFixturePath);

      // Act
      await openThePageOfTheMenu(page, 'Load another save');

      // Assert
      await expectRememberSavesInPlaceOfClearHistory(page);
    });
  });

  for (const pageName of pagesWithTheMenu) {
    test.describe(`When the ${pageName} page is opened with a save loaded while saves are kept`, () => {
      test('should be offered under the save identity', async ({page}) => {
        // Arrange
        await keepASaveAndLeaveItLoaded(page, baselineSaveFixturePath);

        // Act
        await openThePageOfTheMenu(page, pageName);

        // Assert
        await expectClearHistoryBetween(page, 'save-identity', 'save-pages');
      });
    });
  }

  for (const address of addressesOpenWithNoSaveLoaded) {
    test.describe(`When ${address} is opened with no save loaded while saves are kept`, () => {
      test('should be offered under the Tools group of the menu', async ({page}) => {
        // Arrange
        await keepASaveWithNoneLoaded(page, baselineSaveFixturePath);

        // Act
        await page.goto(address);

        // Assert
        await expect(page.getByTestId('clear-history')).toHaveText('Clear history');
        await expect(page.getByTestId('save-identity')).toBeHidden();
        const toolsBox = (await page.getByTestId('tools-pages').boundingBox())!;
        const clearHistoryBox = (await page.getByTestId('clear-history').boundingBox())!;
        expect(clearHistoryBox.y).toBeGreaterThanOrEqual(toolsBox.y + toolsBox.height);
      });
    });
  }

  test.describe('When the Load save page lists the kept saves with no save loaded', () => {
    test('should be offered beside the list too', async ({page}) => {
      // Act
      await keepASaveWithNoneLoaded(page, baselineSaveFixturePath);

      // Assert
      await expect(page.getByTestId('kept-saves-card').getByTestId('kept-saves-clear-history')).toHaveText('Clear history');
    });
  });

  test.describe('When the Load save page lists the kept saves with a save loaded', () => {
    test('should be offered beside the list too', async ({page}) => {
      // Arrange
      await keepASaveAndLeaveItLoaded(page, baselineSaveFixturePath);

      // Act
      await openThePageOfTheMenu(page, 'Load another save');

      // Assert
      await expect(page.getByTestId('kept-saves-card').getByTestId('kept-saves-clear-history')).toHaveText('Clear history');
    });
  });

  test.describe('When it is pressed in the menu with no save loaded', () => {
    test('should ask to confirm or to cancel, and offer to stop storing saves', async ({page}) => {
      // Arrange
      await keepASaveWithNoneLoaded(page, baselineSaveFixturePath);

      // Act
      await page.getByTestId('clear-history').click();

      // Assert
      await expect(page.getByTestId('clear-history-warning')).toHaveText(clearHistoryWarning);
      await expect(page.getByTestId('stop-storing-saves-label')).toHaveText('Stop storing saves in this browser');
      await expect(page.getByTestId('stop-storing-saves')).not.toBeChecked();
      await expect(page.getByTestId('confirm-clear-history')).toHaveText('Clear');
      await expect(page.getByTestId('cancel-clear-history')).toHaveText('Cancel');
      await expect(page.getByTestId('close-the-loaded-save-label')).toBeHidden();
    });
  });

  test.describe('When it is pressed beside the list with no save loaded', () => {
    test('should open the same confirmation', async ({page}) => {
      // Arrange
      await keepASaveWithNoneLoaded(page, baselineSaveFixturePath);

      // Act
      await page.getByTestId('kept-saves-clear-history').click();

      // Assert
      await expect(page.getByTestId('clear-history-warning')).toHaveText(clearHistoryWarning);
      await expect(page.getByTestId('confirm-clear-history')).toBeVisible();
    });
  });

  test.describe('When it is pressed with a save loaded', () => {
    test('should offer to close the loaded save, then to stop storing saves', async ({page}) => {
      // Arrange
      await keepASaveAndLeaveItLoaded(page, baselineSaveFixturePath);

      // Act
      await page.getByTestId('clear-history').click();

      // Assert
      await expect(page.getByTestId(/^(?:close-the-loaded-save|stop-storing-saves)-label$/)).toHaveText([
        'Close the loaded save',
        'Stop storing saves in this browser'
      ]);
      await expect(page.getByTestId('close-the-loaded-save')).not.toBeChecked();
      await expect(page.getByTestId('stop-storing-saves')).not.toBeChecked();
      await expect(page.getByTestId('confirm-clear-history')).toHaveText('Clear');
      await expect(page.getByTestId('cancel-clear-history')).toHaveText('Cancel');
    });
  });

  test.describe('When the confirmation is cancelled with its boxes checked', () => {
    test('should close it and leave the kept saves and the loaded save as they are', async ({page}) => {
      // Arrange
      await keepASaveAndLeaveItLoaded(page, baselineSaveFixturePath);
      await openThePageOfTheMenu(page, 'Load another save');
      await openTheClearHistoryConfirmation(page);
      await page.getByTestId('close-the-loaded-save').check();
      await page.getByTestId('stop-storing-saves').check();

      // Act
      await page.getByTestId('cancel-clear-history').click();

      // Assert
      await expect(page.getByTestId('clear-history-confirmation')).toBeHidden();
      await expect(findTheKeptSaveFileNames(page)).toHaveText(['baseline_valid.json']);
      await expect(page.getByTestId('save-identity-file-name')).toHaveText('baseline_valid.json');
    });

    test('should ask anew with the boxes unchecked', async ({page}) => {
      // Arrange
      await openTheClearHistoryConfirmationWithASaveLoaded(page, baselineSaveFixturePath);
      await page.getByTestId('close-the-loaded-save').check();
      await page.getByTestId('stop-storing-saves').check();
      await page.getByTestId('cancel-clear-history').click();

      // Act
      await openTheClearHistoryConfirmation(page);

      // Assert
      await expect(page.getByTestId('close-the-loaded-save')).not.toBeChecked();
      await expect(page.getByTestId('stop-storing-saves')).not.toBeChecked();
    });
  });

  test.describe('When it is confirmed with no save loaded', () => {
    test('should remove every kept save, none coming back on a reload', async ({page}) => {
      // Arrange
      await openTheLoadSavePageRememberingSaves(page);
      await visualizeAndComeBackToTheLoadSavePage(page, baselineSaveFixturePath);
      await visualizeAndComeBackToTheLoadSavePage(page, otherPlayerSaveFixturePath);
      await page.reload();
      await expect(findTheKeptSaveFileNames(page)).toHaveText(['other-player_valid.json', 'baseline_valid.json']);
      await openTheClearHistoryConfirmation(page);
      await page.getByTestId('confirm-clear-history').click();
      await expect(page.getByTestId('kept-saves-empty')).toBeVisible();
      await expect(page.getByTestId('clear-history-confirmation')).toBeHidden();

      // Act
      await page.reload();

      // Assert
      await expect(page.getByTestId('kept-saves-empty')).toBeVisible();
      await expect(findTheKeptSaveFileNames(page)).toHaveCount(0);
    });
  });

  for (const pageName of pagesOfTheLoadedSave) {
    test.describe(`When the history is cleared and the loaded save closed from the ${pageName} page`, () => {
      test('should give way to the Load save page, the save gone from the menu', async ({page}) => {
        // Arrange
        await keepASaveAndLeaveItLoaded(page, baselineSaveFixturePath);
        await openThePageOfTheMenu(page, pageName);
        await openTheClearHistoryConfirmation(page);
        await page.getByTestId('close-the-loaded-save').check();

        // Act
        await page.getByTestId('confirm-clear-history').click();

        // Assert
        await expectTheLoadSavePageWithoutTheLoadedSave(page);
      });
    });
  }

  test.describe('When the history is cleared and the loaded save closed from the All players page', () => {
    test('should give way to the Load save page, the save gone from the menu', async ({page}) => {
      // Arrange
      await keepASaveAndLeaveItLoaded(page, baselineSaveFixturePath);
      await page.getByTestId('more-players').click();
      await expect(page.getByTestId('players-count')).toBeVisible();
      await openTheClearHistoryConfirmation(page);
      await page.getByTestId('close-the-loaded-save').check();

      // Act
      await page.getByTestId('confirm-clear-history').click();

      // Assert
      await expectTheLoadSavePageWithoutTheLoadedSave(page);
    });
  });

  test.describe('When the history is cleared and the loaded save left open', () => {
    test('should stay on the page of the loaded save', async ({page}) => {
      // Arrange
      await openTheClearHistoryConfirmationWithASaveLoaded(page, baselineSaveFixturePath);

      // Act
      await page.getByTestId('confirm-clear-history').click();

      // Assert
      await expect(page.getByTestId('clear-history-confirmation')).toBeHidden();
      await expect(page).toHaveURL(/\/overview$/);
      await expect(page.getByTestId('save-identity-file-name')).toHaveText('baseline_valid.json');
    });

    test('should leave no kept save on the Load save page', async ({page}) => {
      // Arrange
      await clearTheHistoryLeavingTheSaveOpen(page);

      // Act
      await openThePageOfTheMenu(page, 'Load another save');

      // Assert
      await expect(page.getByTestId('kept-saves-empty')).toBeVisible();
    });
  });

  test.describe('When the history is cleared with the storage box checked', () => {
    test('should withdraw both Clear history buttons and offer Remember saves again', async ({page}) => {
      // Arrange
      await askToClearTheHistoryAndStopTheStorage(page);

      // Act
      await page.getByTestId('confirm-clear-history').click();

      // Assert
      await expectRememberSavesInPlaceOfClearHistory(page);
      await expect(page.getByTestId('clear-history-confirmation')).toBeHidden();
    });

    test('should no longer keep the saves loaded next', async ({page}) => {
      // Arrange
      await askToClearTheHistoryAndStopTheStorage(page);
      await page.getByTestId('confirm-clear-history').click();
      await expect(page.getByTestId('remember-saves')).toBeVisible();
      await visualizeAndComeBackToTheLoadSavePage(page, otherPlayerSaveFixturePath);

      // Act
      await page.reload();

      // Assert
      await expectSavesNotToBeKept(page);
    });
  });

  test.describe('When the history is cleared with the storage box unchecked', () => {
    test('should keep the saves loaded next', async ({page}) => {
      // Arrange
      await openTheClearHistoryConfirmationWithNoneLoaded(page, baselineSaveFixturePath);
      await page.getByTestId('confirm-clear-history').click();
      await expect(page.getByTestId('kept-saves-empty')).toBeVisible();

      // Act
      await visualizeAndComeBackToTheLoadSavePage(page, otherPlayerSaveFixturePath);

      // Assert
      await expect(findTheKeptSaveFileNames(page)).toHaveText(['other-player_valid.json']);
    });
  });

  test.describe('When the browser refuses to remove the kept saves', () => {
    test('should say so in the confirmation and leave the loaded save open', async ({page}) => {
      // Arrange
      await keepASaveAndLeaveItLoaded(page, baselineSaveFixturePath);
      await refuseEveryStorageWriteOfTheOpenPage(page);
      await openTheClearHistoryConfirmation(page);
      await page.getByTestId('close-the-loaded-save').check();

      // Act
      await page.getByTestId('confirm-clear-history').click();

      // Assert
      await expect(page.getByTestId('clear-history-failure-message')).toHaveText('The saves could not be removed from this browser.');
      await expect(page.getByTestId('save-identity-file-name')).toHaveText('baseline_valid.json');
    });

    test('should no longer say so once asked anew', async ({page}) => {
      // Arrange
      await keepASaveWithNoneLoaded(page, baselineSaveFixturePath);
      await refuseEveryStorageWriteOfTheOpenPage(page);
      await openTheClearHistoryConfirmation(page);
      await page.getByTestId('confirm-clear-history').click();
      await expect(page.getByTestId('clear-history-failure-message')).toBeVisible();
      await page.getByTestId('cancel-clear-history').click();

      // Act
      await openTheClearHistoryConfirmation(page);

      // Assert
      await expect(page.getByTestId('clear-history-failure-message')).toBeHidden();
    });
  });
});
