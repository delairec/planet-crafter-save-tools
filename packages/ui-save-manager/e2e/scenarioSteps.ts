import {join} from 'node:path';
import {expect, type Locator, type Page} from '@playwright/test';
import {triggerSaveFileMerge} from './helpers/triggerSaveFileMerge';
import {visualizeSave} from './helpers/visualizeSave';

export function locateTheFixture(fileName: string): string {
  return join(import.meta.dirname, 'fixtures', fileName);
}

export async function chooseTheSaveToVisualize(page: Page, saveFixturePath: string): Promise<void> {
  await page.goto('/load-save');
  await page.getByTestId('save-file').setInputFiles(saveFixturePath);
}

export async function visualizeTheSave(page: Page, saveFixturePath: string): Promise<void> {
  await page.goto('/load-save');
  await visualizeSave(page, saveFixturePath);
}

export async function chooseTheTwoSavesToMerge(page: Page, saveAFixturePath: string, saveBFixturePath: string): Promise<void> {
  await page.getByTestId('save-a').setInputFiles(saveAFixturePath);
  await page.getByTestId('save-b').setInputFiles(saveBFixturePath);
}

export async function visualizeAndRevealTheMessages(page: Page, saveFixturePath: string, messagesTestId: string): Promise<void> {
  await visualizeSave(page, saveFixturePath);
  await page.getByTestId(`${messagesTestId}-details`).click();
}

export async function mergeAndRevealTheMessages(page: Page, saveAFixturePath: string, saveBFixturePath: string, messagesTestId: string): Promise<void> {
  await triggerSaveFileMerge(page, saveAFixturePath, saveBFixturePath);
  await page.getByTestId(`${messagesTestId}-details`).click();
}

export function findTheMenu(page: Page): Locator {
  return page.getByTestId('page-navigation');
}

export function findTheMenuGroupTitles(page: Page): Locator {
  return findTheMenu(page).getByTestId(/^[a-z]+-pages-title$/);
}

export async function openThePageOfTheMenu(page: Page, pageName: string): Promise<void> {
  await findTheMenu(page).getByTestId(/-page-link$/).filter({hasText: new RegExp(`^${pageName}$`)}).click();
}

export function findTheBreadcrumbSteps(page: Page): Locator {
  return page.getByTestId(/^current-page-(?:group|name|subject)$/);
}

export async function openTheRememberSavesWarning(page: Page): Promise<void> {
  await page.goto('/load-save');
  await page.getByTestId('remember-saves').click();
  await expect(page.getByTestId('remember-saves-confirmation')).toBeVisible();
}

export async function rememberTheSaves(page: Page): Promise<void> {
  await page.getByTestId('remember-saves').click();
  await page.getByTestId('confirm-remember-saves').click();
  await expect(page.getByTestId('kept-saves-title')).toBeVisible();
}

export async function visualizeAndComeBackToTheLoadSavePage(page: Page, saveFixturePath: string): Promise<void> {
  await visualizeSave(page, saveFixturePath);
  await expect(page.getByTestId('overview-identity-title')).toBeVisible();
  await openThePageOfTheMenu(page, 'Load another save');
}

export function findTheKeptSaveFileNames(page: Page): Locator {
  return page.getByTestId(/^kept-save-file-name-\d+$/);
}

export async function openTheLoadSavePageRememberingSaves(page: Page): Promise<void> {
  await page.goto('/load-save');
  await rememberTheSaves(page);
}

export async function keepASaveAndLeaveItLoaded(page: Page, saveFixturePath: string): Promise<void> {
  await openTheLoadSavePageRememberingSaves(page);
  await visualizeSave(page, saveFixturePath);
  await expect(page.getByTestId('overview-identity-title')).toBeVisible();
}

export async function keepASaveWithNoneLoaded(page: Page, saveFixturePath: string): Promise<void> {
  await openTheLoadSavePageRememberingSaves(page);
  await visualizeAndComeBackToTheLoadSavePage(page, saveFixturePath);
  await expect(findTheKeptSaveFileNames(page)).toHaveCount(1);
  await page.reload();
  await expect(findTheKeptSaveFileNames(page)).toHaveCount(1);
}

export async function openTheClearHistoryConfirmation(page: Page): Promise<void> {
  await page.getByTestId('clear-history').click();
  await expect(page.getByTestId('clear-history-confirmation')).toBeVisible();
}

export async function openTheClearHistoryConfirmationWithASaveLoaded(page: Page, saveFixturePath: string): Promise<void> {
  await keepASaveAndLeaveItLoaded(page, saveFixturePath);
  await openTheClearHistoryConfirmation(page);
}

export async function openTheClearHistoryConfirmationWithNoneLoaded(page: Page, saveFixturePath: string): Promise<void> {
  await keepASaveWithNoneLoaded(page, saveFixturePath);
  await openTheClearHistoryConfirmation(page);
}

export async function expectSavesNotToBeKept(page: Page): Promise<void> {
  await expect(page.getByTestId('remember-saves')).toBeVisible();
  await expect(page.getByTestId('kept-saves-title')).toBeHidden();
}
