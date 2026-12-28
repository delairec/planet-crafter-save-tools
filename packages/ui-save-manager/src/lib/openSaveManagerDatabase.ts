const DATABASE_NAME = 'save-manager';
const DATABASE_VERSION = 1;

export const HISTORY_STORE_NAME = 'history';
export const KEPT_SAVES_KEY = 'kept-saves';

export function openSaveManagerDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const opening = indexedDB.open(DATABASE_NAME, DATABASE_VERSION);
    opening.onupgradeneeded = () => {
      opening.result.createObjectStore(HISTORY_STORE_NAME);
    };
    opening.onsuccess = () => resolve(opening.result);
    opening.onerror = () => reject(opening.error);
  });
}
