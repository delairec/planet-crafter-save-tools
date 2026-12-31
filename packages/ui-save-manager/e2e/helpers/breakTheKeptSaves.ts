import {type Page} from '@playwright/test';

/**
 * Replaces the content of every kept save by the one given, as a release of the site refusing a save an earlier one
 * accepted would leave them. The page reads the saves kept when it opens, so it is reloaded.
 */
export async function breakTheKeptSaves(page: Page, brokenContent: string): Promise<void> {
  await page.evaluate((content) => new Promise<void>((resolve, reject) => {
    const opening = indexedDB.open('save-manager');
    opening.onerror = () => reject(opening.error);
    opening.onsuccess = () => {
      const database = opening.result;
      const transaction = database.transaction('history', 'readwrite');
      const history = transaction.objectStore('history');
      const reading = history.get('kept-saves');
      reading.onsuccess = () => {
        const saves = reading.result.saves.map((keptSave: object) => ({...keptSave, content}));
        history.put({...reading.result, saves}, 'kept-saves');
      };
      transaction.onabort = () => reject(transaction.error);
      transaction.oncomplete = () => {
        database.close();
        resolve();
      };
    };
  }), brokenContent);
  await page.reload();
}
