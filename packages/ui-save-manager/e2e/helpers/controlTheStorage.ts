import {type Page} from '@playwright/test';

declare global {
  interface Window {
    isStorageOutOfReach: boolean;
  }
}

export async function putTheStorageUnderControl(page: Page): Promise<void> {
  await page.addInitScript(() => {
    const openDatabase = IDBFactory.prototype.open;
    window.isStorageOutOfReach = false;
    IDBFactory.prototype.open = function (this: IDBFactory, ...database: Parameters<IDBFactory['open']>) {
      if (window.isStorageOutOfReach) {
        throw new Error('The storage is out of reach');
      }
      return openDatabase.apply(this, database);
    };
  });
}

export async function failEveryStorageAccess(page: Page): Promise<void> {
  await putTheStorageUnderControl(page);
  await page.addInitScript(() => {
    window.isStorageOutOfReach = true;
  });
}

export async function putTheStorageOutOfReach(page: Page): Promise<void> {
  await page.evaluate(() => {
    window.isStorageOutOfReach = true;
  });
}

export async function putTheStorageWithinReach(page: Page): Promise<void> {
  await page.evaluate(() => {
    window.isStorageOutOfReach = false;
  });
}
