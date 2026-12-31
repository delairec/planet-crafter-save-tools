import {type Page} from '@playwright/test';
import {createAWcag2Audit, noViolation} from '../helpers/createAWcag2Audit';
import {describeTheColorRulesAuditInTheDarkColorScheme} from '../helpers/describeTheColorRulesAuditInTheDarkColorScheme';
import {expect, test} from '../scenarioTest';
import {
  findTheKeptSaveFileNames,
  locateTheFixture,
  openThePageOfTheMenu,
  openTheRememberSavesWarning,
  rememberTheSaves,
  visualizeTheSave
} from '../scenarioSteps';

const baselineSaveFixturePath = locateTheFixture('baseline_valid.json');

async function openTheLoadAnotherSavePageOfAVisualizedSave(page: Page): Promise<void> {
  await visualizeTheSave(page, baselineSaveFixturePath);
  await openThePageOfTheMenu(page, 'Load another save');
  await expect(page.getByTestId('save-file')).toBeVisible();
}

async function listAKeptSave(page: Page): Promise<void> {
  await openTheLoadAnotherSavePageOfAVisualizedSave(page);
  await rememberTheSaves(page);
  await expect(findTheKeptSaveFileNames(page)).toHaveText(['baseline_valid.json']);
}

test.use({timezoneId: 'UTC'});

test.describe('Load another save page accessibility', () => {
  test.describe('When the Load another save page of a visualized save is opened', () => {
    test('should conform to WCAG 2 at levels A and AA', async ({page}) => {
      // Arrange
      await openTheLoadAnotherSavePageOfAVisualizedSave(page);

      // Act
      const {violations} = await createAWcag2Audit(page).analyze();

      // Assert
      expect(violations).toEqual(noViolation);
    });

    describeTheColorRulesAuditInTheDarkColorScheme(openTheLoadAnotherSavePageOfAVisualizedSave);
  });

  test.describe('When the Remember saves warning is open', () => {
    test('should conform to WCAG 2 at levels A and AA', async ({page}) => {
      // Arrange
      await openTheRememberSavesWarning(page);

      // Act
      const {violations} = await createAWcag2Audit(page).analyze();

      // Assert
      expect(violations).toEqual(noViolation);
    });

    describeTheColorRulesAuditInTheDarkColorScheme(openTheRememberSavesWarning);

    test('should be a dialog named by its title and described by its warning', async ({page}) => {
      // Act
      await openTheRememberSavesWarning(page);

      // Assert
      await expect(page.getByTestId('remember-saves-confirmation')).toHaveRole('dialog');
      await expect(page.getByTestId('remember-saves-confirmation')).toHaveAccessibleName('Remember saves in this browser?');
      await expect(page.getByTestId('remember-saves-confirmation')).toHaveAccessibleDescription(/anyone using this computer/);
    });

    test('should name the choice of the retention delay and describe it by what becomes of a kept save', async ({page}) => {
      // Act
      await openTheRememberSavesWarning(page);

      // Assert
      await expect(page.getByTestId('retention-delays')).toHaveRole('group');
      await expect(page.getByTestId('retention-delays')).toHaveAccessibleName('Keep each save for');
      await expect(page.getByTestId('retention-delays')).toHaveAccessibleDescription(/removed once this delay has passed/);
      await expect(page.getByTestId('retention-delay-0')).toHaveAccessibleName('7 days');
      await expect(page.getByTestId('retention-delay-1')).toHaveAccessibleName('30 days');
    });

    test('should put the focus on Cancel, the choice that keeps nothing', async ({page}) => {
      // Act
      await openTheRememberSavesWarning(page);

      // Assert
      await expect(page.getByTestId('cancel-remember-saves')).toBeFocused();
    });

    test('should close by the Escape key and give the focus back to the Remember saves button', async ({page}) => {
      // Arrange
      await openTheRememberSavesWarning(page);

      // Act
      await page.keyboard.press('Escape');

      // Assert
      await expect(page.getByTestId('remember-saves-confirmation')).toBeHidden();
      await expect(page.getByTestId('remember-saves')).toBeFocused();
    });
  });

  test.describe('When a kept save is listed', () => {
    test('should conform to WCAG 2 at levels A and AA', async ({page}) => {
      // Arrange
      await listAKeptSave(page);

      // Act
      const {violations} = await createAWcag2Audit(page).analyze();

      // Assert
      expect(violations).toEqual(noViolation);
    });

    describeTheColorRulesAuditInTheDarkColorScheme(listAKeptSave);

    test('should name the save each of its buttons acts on and the date it was loaded', async ({page}) => {
      // Arrange
      await page.clock.setFixedTime('2026-12-28T14:05:00Z');

      // Act
      await listAKeptSave(page);

      // Assert
      await expect(page.getByTestId('kept-save-load-again-0')).toHaveAccessibleName('Load again baseline_valid.json Loaded on 28 Dec 2026, 14:05');
      await expect(page.getByTestId('kept-save-remove-0')).toHaveAccessibleName('Remove baseline_valid.json, loaded on 28 Dec 2026, 14:05, from this browser');
    });
  });
});
