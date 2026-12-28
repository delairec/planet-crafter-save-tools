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

export async function abortEveryStorageRead(page: Page): Promise<void> {
  await page.addInitScript(() => {
    const readRecord = IDBObjectStore.prototype.get;
    IDBObjectStore.prototype.get = function (this: IDBObjectStore, key: IDBValidKey) {
      const reading = readRecord.call(this, key);
      this.transaction.abort();
      return reading;
    };
  });
}

function refuseEveryStorageWrite(): void {
  IDBObjectStore.prototype.put = function (this: IDBObjectStore, record: unknown, key: IDBValidKey) {
    this.add(record, key);
    return this.add(record, key);
  };
}

export async function refuseEveryStorageWriteOfTheOpenPage(page: Page): Promise<void> {
  await page.evaluate(refuseEveryStorageWrite);
}

export async function refuseEveryStorageWriteOfThePagesOpenedNext(page: Page): Promise<void> {
  await page.addInitScript(refuseEveryStorageWrite);
}

export async function upgradeTheStorageToALaterVersion(page: Page): Promise<void> {
  await page.evaluate(() => new Promise<void>((resolve, reject) => {
    const opening = indexedDB.open('save-manager', 2);
    opening.onerror = () => reject(opening.error);
    opening.onsuccess = () => {
      opening.result.close();
      resolve();
    };
  }));
}
