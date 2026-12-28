import {readFile} from 'node:fs/promises';
import {type Page} from '@playwright/test';
import {breakTheKeptSaves} from './helpers/breakTheKeptSaves';
import {
  abortEveryStorageRead,
  failEveryStorageAccess,
  putTheStorageOutOfReach,
  putTheStorageUnderControl,
  putTheStorageWithinReach,
  refuseEveryStorageWriteOfTheOpenPage,
  upgradeTheStorageToALaterVersion
} from './helpers/controlTheStorage';
import {failEveryPaintOfTheOpenPage, holdEveryPaint, releaseTheHeldPaints} from './helpers/controlThePaints';
import {expect, test} from './scenarioTest';
import {
  findTheKeptSaveFileNames,
  locateTheFixture,
  openThePageOfTheMenu,
  openTheRememberSavesWarning,
  rememberTheSaves,
  visualizeAndComeBackToTheLoadSavePage,
  visualizeTheSave
} from './scenarioSteps';

const baselineSaveFixturePath = locateTheFixture('baseline_valid.json');
const otherPlayerSaveFixturePath = locateTheFixture('other-player_valid.json');
const legacySaveFixturePath = locateTheFixture('legacy-format_valid.json');
const skeoUpdateSaveFixturePath = locateTheFixture('skeo-update_valid.json');
const energyConsumptionSaveFixturePath = locateTheFixture('energy-consumption_valid.json');
const invalidSaveFixturePath = locateTheFixture('negative-gauge_invalid.json');

const rememberSavesWarning =
  'The saves you load, player names included, will stay in this browser, where anyone using this computer can open them.';

const fiveMinutesPastTwo = '2026-12-28T14:05:00Z';
const twentyMinutesPastTwo = '2026-12-28T14:20:00Z';

async function openTheLoadSavePageRememberingSaves(page: Page): Promise<void> {
  await page.goto('/load-save');
  await rememberTheSaves(page);
}

async function keepTheBaselineThenTheOtherPlayerSave(page: Page): Promise<void> {
  await openTheLoadSavePageRememberingSaves(page);
  await visualizeAndComeBackToTheLoadSavePage(page, baselineSaveFixturePath);
  await visualizeAndComeBackToTheLoadSavePage(page, otherPlayerSaveFixturePath);
  await expect(findTheKeptSaveFileNames(page)).toHaveText(['other-player_valid.json', 'baseline_valid.json']);
}

async function keepTheBaselineSave(page: Page): Promise<void> {
  await openTheLoadSavePageRememberingSaves(page);
  await visualizeAndComeBackToTheLoadSavePage(page, baselineSaveFixturePath);
  await expect(findTheKeptSaveFileNames(page)).toHaveText(['baseline_valid.json']);
}

async function startLoadingTheBaselineAgainWithThePaintsHeld(page: Page): Promise<void> {
  await keepTheBaselineSave(page);
  await holdEveryPaint(page);
  await page.getByTestId('kept-save-load-again-0').click();
  await expect(page.getByTestId('kept-saves-busy-indicator')).toBeVisible();
}

test.use({timezoneId: 'UTC'});

test.describe('Kept saves', () => {
  test.describe('When the Load save page is opened while saves are not kept', () => {
    test('should offer to remember saves and list none', async ({page}) => {
      // Act
      await page.goto('/load-save');

      // Assert
      await expect(page.getByTestId('remember-saves')).toHaveText('Remember saves');
      await expect(page.getByTestId('remember-saves-confirmation')).toBeHidden();
      await expect(page.getByTestId('kept-saves-title')).toBeHidden();
      await expect(page.getByTestId('kept-saves-storage-failure-message')).toBeHidden();
    });
  });

  test.describe('When the Remember saves button is pressed', () => {
    test('should warn that the saves stay in this browser for anyone using this computer', async ({page}) => {
      // Arrange
      await page.goto('/load-save');

      // Act
      await page.getByTestId('remember-saves').click();

      // Assert
      await expect(page.getByTestId('remember-saves-warning')).toHaveText(rememberSavesWarning);
      await expect(page.getByTestId('confirm-remember-saves')).toHaveText('Confirm');
      await expect(page.getByTestId('cancel-remember-saves')).toHaveText('Cancel');
    });
  });

  test.describe('When the warning is cancelled', () => {
    test('should close it and still offer to remember saves', async ({page}) => {
      // Arrange
      await openTheRememberSavesWarning(page);

      // Act
      await page.getByTestId('cancel-remember-saves').click();

      // Assert
      await expect(page.getByTestId('remember-saves-confirmation')).toBeHidden();
      await expect(page.getByTestId('remember-saves')).toBeVisible();
    });

    test('should keep none of the saves loaded next', async ({page}) => {
      // Arrange
      await openTheRememberSavesWarning(page);
      await page.getByTestId('cancel-remember-saves').click();
      await visualizeAndComeBackToTheLoadSavePage(page, baselineSaveFixturePath);

      // Act
      await page.reload();

      // Assert
      await expect(page.getByTestId('remember-saves')).toBeVisible();
      await expect(page.getByTestId('kept-saves-title')).toBeHidden();
    });
  });

  test.describe('When the warning is confirmed with no save loaded', () => {
    test('should withdraw the Remember saves button and tell that no save is kept yet', async ({page}) => {
      // Arrange
      await openTheRememberSavesWarning(page);

      // Act
      await page.getByTestId('confirm-remember-saves').click();

      // Assert
      await expect(page.getByTestId('kept-saves-empty')).toHaveText('No save is kept yet. The next saves you load will be listed here.');
      await expect(page.getByTestId('remember-saves')).toBeHidden();
      await expect(page.getByTestId('remember-saves-confirmation')).toBeHidden();
    });
  });

  test.describe('When the warning is confirmed while a save is loaded', () => {
    test('should keep that save at the date it was loaded', async ({page}) => {
      // Arrange
      await page.clock.setFixedTime(fiveMinutesPastTwo);
      await visualizeTheSave(page, baselineSaveFixturePath);
      await openThePageOfTheMenu(page, 'Load another save');
      await page.clock.setFixedTime(twentyMinutesPastTwo);
      await page.getByTestId('remember-saves').click();

      // Act
      await page.getByTestId('confirm-remember-saves').click();

      // Assert
      await expect(findTheKeptSaveFileNames(page)).toHaveText(['baseline_valid.json']);
      await expect(page.getByTestId('kept-save-load-date-0')).toHaveText('Loaded on 28 Dec 2026, 14:05');
    });
  });

  test.describe('When saves are loaded once saves are kept', () => {
    test('should list them newest first, each with the date it was loaded', async ({page}) => {
      // Arrange
      await page.clock.setFixedTime(fiveMinutesPastTwo);
      await openTheLoadSavePageRememberingSaves(page);
      await visualizeAndComeBackToTheLoadSavePage(page, baselineSaveFixturePath);
      await page.clock.setFixedTime(twentyMinutesPastTwo);

      // Act
      await visualizeAndComeBackToTheLoadSavePage(page, otherPlayerSaveFixturePath);

      // Assert
      await expect(findTheKeptSaveFileNames(page)).toHaveText(['other-player_valid.json', 'baseline_valid.json']);
      await expect(page.getByTestId(/^kept-save-load-date-\d+$/)).toHaveText(['Loaded on 28 Dec 2026, 14:20', 'Loaded on 28 Dec 2026, 14:05']);
    });
  });

  test.describe('When a sixth save is loaded', () => {
    test('should keep the five last loaded and drop the oldest', async ({page}) => {
      // Arrange
      await openTheLoadSavePageRememberingSaves(page);
      await visualizeAndComeBackToTheLoadSavePage(page, baselineSaveFixturePath);
      await visualizeAndComeBackToTheLoadSavePage(page, otherPlayerSaveFixturePath);
      await visualizeAndComeBackToTheLoadSavePage(page, legacySaveFixturePath);
      await visualizeAndComeBackToTheLoadSavePage(page, skeoUpdateSaveFixturePath);
      await visualizeAndComeBackToTheLoadSavePage(page, energyConsumptionSaveFixturePath);
      await page.getByTestId('save-file').setInputFiles({
        name: 'sixth-save.json',
        mimeType: 'application/json',
        buffer: await readFile(baselineSaveFixturePath)
      });
      await page.getByTestId('visualize').click();
      await expect(page.getByTestId('overview-identity-title')).toBeVisible();

      // Act
      await openThePageOfTheMenu(page, 'Load another save');

      // Assert
      await expect(findTheKeptSaveFileNames(page)).toHaveText([
        'sixth-save.json',
        'energy-consumption_valid.json',
        'skeo-update_valid.json',
        'legacy-format_valid.json',
        'other-player_valid.json'
      ]);
    });
  });

  test.describe('When an invalid save is visualized once saves are kept', () => {
    test('should not keep it', async ({page}) => {
      // Arrange
      await openTheLoadSavePageRememberingSaves(page);
      await page.getByTestId('save-file').setInputFiles(invalidSaveFixturePath);

      // Act
      await page.getByTestId('visualize').click();

      // Assert
      await expect(page.getByTestId('display-errors-title')).toBeVisible();
      await expect(page.getByTestId('kept-saves-empty')).toBeVisible();
    });
  });

  test.describe('When the file of a kept save is picked and visualized again', () => {
    test('should move it to the top instead of listing it twice', async ({page}) => {
      // Arrange
      await keepTheBaselineThenTheOtherPlayerSave(page);

      // Act
      await visualizeAndComeBackToTheLoadSavePage(page, baselineSaveFixturePath);

      // Assert
      await expect(findTheKeptSaveFileNames(page)).toHaveText(['baseline_valid.json', 'other-player_valid.json']);
    });
  });

  test.describe('When the page is reloaded', () => {
    test('should still list the kept saves', async ({page}) => {
      // Arrange
      await keepTheBaselineThenTheOtherPlayerSave(page);

      // Act
      await page.reload();

      // Assert
      await expect(findTheKeptSaveFileNames(page)).toHaveText(['other-player_valid.json', 'baseline_valid.json']);
      await expect(page.getByTestId('remember-saves')).toBeHidden();
    });
  });

  test.describe('When the site is visited anew', () => {
    test('should list the kept saves and load one again', async ({page, context}) => {
      // Arrange
      await keepTheBaselineThenTheOtherPlayerSave(page);
      const newVisit = await context.newPage();
      await newVisit.goto('/load-save');
      await expect(findTheKeptSaveFileNames(newVisit)).toHaveText(['other-player_valid.json', 'baseline_valid.json']);

      // Act
      await newVisit.getByTestId('kept-save-load-again-1').click();

      // Assert
      await expect(newVisit.getByTestId('overview-identity-title')).toHaveText('Merged Save');
    });
  });

  test.describe('When a kept save is loaded again', () => {
    test('should open the Overview page on it', async ({page}) => {
      // Arrange
      await keepTheBaselineThenTheOtherPlayerSave(page);

      // Act
      await page.getByTestId('kept-save-load-again-1').click();

      // Assert
      await expect(page).toHaveURL(/\/overview$/);
      await expect(page.getByTestId('overview-identity-title')).toHaveText('Merged Save');
      await expect(page.getByTestId('save-identity-file-name')).toHaveText('baseline_valid.json');
    });

    test('should move it to the top of the list', async ({page}) => {
      // Arrange
      await keepTheBaselineThenTheOtherPlayerSave(page);
      await page.getByTestId('kept-save-load-again-1').click();
      await expect(page.getByTestId('overview-identity-title')).toHaveText('Merged Save');

      // Act
      await openThePageOfTheMenu(page, 'Load another save');

      // Assert
      await expect(findTheKeptSaveFileNames(page)).toHaveText(['baseline_valid.json', 'other-player_valid.json']);
    });
  });

  test.describe('When a kept save is being loaded again', () => {
    test('should show a busy indicator and keep the button out of reach', async ({page}) => {
      // Arrange
      await keepTheBaselineSave(page);
      await holdEveryPaint(page);

      // Act
      await page.getByTestId('kept-save-load-again-0').click();

      // Assert
      await expect(page.getByTestId('kept-saves-busy-indicator')).toBeVisible();
      await expect(page.getByTestId('kept-save-load-again-0')).toBeDisabled();
    });
  });

  test.describe('When the load of a kept save completes', () => {
    test('should end the busy state and open the Overview page on the save', async ({page}) => {
      // Arrange
      await startLoadingTheBaselineAgainWithThePaintsHeld(page);

      // Act
      await releaseTheHeldPaints(page);

      // Assert
      await expect(page.getByTestId('overview-identity-title')).toHaveText('Merged Save');
      await expect(page).toHaveURL(/\/overview$/);
    });
  });

  test.describe('When a kept save raising a warning is loaded again', () => {
    test('should show the warning as for a picked file', async ({page}) => {
      // Arrange
      await openTheLoadSavePageRememberingSaves(page);
      await visualizeAndComeBackToTheLoadSavePage(page, legacySaveFixturePath);
      await page.reload();

      // Act
      await page.getByTestId('kept-save-load-again-0').click();

      // Assert
      await expect(page).toHaveURL(/\/overview$/);
      await expect(page.getByTestId('display-warnings-title')).toHaveText('Validation Warnings');
    });
  });

  test.describe('When a kept save that no longer validates is loaded again', () => {
    test('should show its errors as for a picked file and stay on the Load save page', async ({page}) => {
      // Arrange
      await keepTheBaselineSave(page);
      await breakTheKeptSaves(page, await readFile(invalidSaveFixturePath, 'utf8'));

      // Act
      await page.getByTestId('kept-save-load-again-0').click();

      // Assert
      await expect(page.getByTestId('display-errors-title')).toHaveText('Validation Errors');
      await expect(page.getByTestId('display-file-name')).toHaveText('baseline_valid.json');
      await expect(page).toHaveURL(/\/load-save$/);
    });
  });

  test.describe('When loading a kept save again does not complete', () => {
    test('should say so under the list of the kept saves', async ({page}) => {
      // Arrange
      await keepTheBaselineSave(page);
      await failEveryPaintOfTheOpenPage(page);

      // Act
      await page.getByTestId('kept-save-load-again-0').click();

      // Assert
      await expect(page.getByTestId('kept-saves-failure-message')).toHaveText('The save file could not be displayed. Please try again.');
      await expect(page.getByTestId('display-failure-message')).toBeHidden();
    });
  });

  test.describe('When a kept save is removed', () => {
    test('should leave the others and not come back on a reload', async ({page}) => {
      // Arrange
      await keepTheBaselineThenTheOtherPlayerSave(page);
      await page.getByTestId('kept-save-remove-0').click();
      await expect(findTheKeptSaveFileNames(page)).toHaveText(['baseline_valid.json']);

      // Act
      await page.reload();

      // Assert
      await expect(findTheKeptSaveFileNames(page)).toHaveText(['baseline_valid.json']);
    });
  });

  test.describe('When the storage of the browser is out of reach', () => {
    test('should say so and offer neither to remember saves nor a list', async ({page}) => {
      // Arrange
      await failEveryStorageAccess(page);

      // Act
      await page.goto('/load-save');

      // Assert
      await expect(page.getByTestId('kept-saves-storage-failure-message')).toHaveText('The saves kept in this browser are out of reach.');
      await expect(page.getByTestId('remember-saves')).toBeHidden();
      await expect(page.getByTestId('kept-saves-title')).toBeHidden();
    });

    test('should still visualize a save', async ({page}) => {
      // Arrange
      await failEveryStorageAccess(page);

      // Act
      await visualizeTheSave(page, baselineSaveFixturePath);

      // Assert
      await expect(page.getByTestId('overview-identity-title')).toHaveText('Merged Save');
    });

    test('should still say so once a save is visualized', async ({page}) => {
      // Arrange
      await failEveryStorageAccess(page);
      await page.goto('/load-save');

      // Act
      await visualizeAndComeBackToTheLoadSavePage(page, baselineSaveFixturePath);

      // Assert
      await expect(page.getByTestId('kept-saves-storage-failure-message')).toHaveText('The saves kept in this browser are out of reach.');
    });

    test('should withdraw the message once the storage answers again', async ({page}) => {
      // Arrange
      await failEveryStorageAccess(page);
      await page.goto('/load-save');
      await expect(page.getByTestId('kept-saves-storage-failure-message')).toBeVisible();
      await putTheStorageWithinReach(page);

      // Act
      await visualizeAndComeBackToTheLoadSavePage(page, baselineSaveFixturePath);

      // Assert
      await expect(page.getByTestId('remember-saves')).toBeVisible();
      await expect(page.getByTestId('kept-saves-storage-failure-message')).toBeHidden();
    });
  });

  test.describe('When the browser refuses to open the storage', () => {
    test('should say that the kept saves are out of reach', async ({page}) => {
      // Arrange
      await page.goto('/load-save');
      await expect(page.getByTestId('remember-saves')).toBeVisible();
      await upgradeTheStorageToALaterVersion(page);

      // Act
      await page.reload();

      // Assert
      await expect(page.getByTestId('kept-saves-storage-failure-message')).toHaveText('The saves kept in this browser are out of reach.');
    });
  });

  test.describe('When the browser aborts the reading of the kept saves', () => {
    test('should say that they are out of reach', async ({page}) => {
      // Arrange
      await abortEveryStorageRead(page);

      // Act
      await page.goto('/load-save');

      // Assert
      await expect(page.getByTestId('kept-saves-storage-failure-message')).toHaveText('The saves kept in this browser are out of reach.');
    });
  });

  test.describe('When the browser refuses to store the save just loaded', () => {
    test('should say that it is not kept and still list the others', async ({page}) => {
      // Arrange
      await keepTheBaselineSave(page);
      await refuseEveryStorageWriteOfTheOpenPage(page);

      // Act
      await visualizeAndComeBackToTheLoadSavePage(page, otherPlayerSaveFixturePath);

      // Assert
      await expect(page.getByTestId('kept-saves-storage-failure-message')).toHaveText('The last save you loaded could not be kept in this browser.');
      await expect(findTheKeptSaveFileNames(page)).toHaveText(['baseline_valid.json']);
    });
  });

  test.describe('When the browser refuses to store the removal of a kept save', () => {
    test('should say that it is not removed and still list it', async ({page}) => {
      // Arrange
      await keepTheBaselineSave(page);
      await refuseEveryStorageWriteOfTheOpenPage(page);

      // Act
      await page.getByTestId('kept-save-remove-0').click();

      // Assert
      await expect(page.getByTestId('kept-saves-storage-failure-message')).toHaveText('The save could not be removed from this browser.');
      await expect(findTheKeptSaveFileNames(page)).toHaveText(['baseline_valid.json']);
    });
  });

  test.describe('When the storage of the browser fails as the warning is confirmed', () => {
    test('should close the warning, say so and still offer to remember saves', async ({page}) => {
      // Arrange
      await putTheStorageUnderControl(page);
      await openTheRememberSavesWarning(page);
      await putTheStorageOutOfReach(page);

      // Act
      await page.getByTestId('confirm-remember-saves').click();

      // Assert
      await expect(page.getByTestId('remember-saves-confirmation')).toBeHidden();
      await expect(page.getByTestId('kept-saves-storage-failure-message')).toBeVisible();
      await expect(page.getByTestId('remember-saves')).toBeVisible();
    });
  });
});
