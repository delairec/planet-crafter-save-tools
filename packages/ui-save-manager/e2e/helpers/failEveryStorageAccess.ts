import {type Page} from '@playwright/test';

export async function failEveryStorageAccess(page: Page): Promise<void> {
  await page.addInitScript(() => {
    IDBFactory.prototype.open = () => {
      throw new Error('The storage is out of reach');
    };
  });
}
