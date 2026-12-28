import {type KeptSaves} from './KeptSave';
import {HISTORY_STORE_NAME, KEPT_SAVES_KEY, openSaveManagerDatabase} from './openSaveManagerDatabase';

export async function updateKeptSaves(change: (keptSaves: KeptSaves) => KeptSaves): Promise<KeptSaves> {
  const database = await openSaveManagerDatabase();
  try {
    return await new Promise<KeptSaves>((resolve, reject) => {
      const transaction = database.transaction(HISTORY_STORE_NAME, 'readwrite');
      const history = transaction.objectStore(HISTORY_STORE_NAME);
      const reading = history.get(KEPT_SAVES_KEY);
      let changedSaves: KeptSaves;
      reading.onsuccess = () => {
        changedSaves = change(reading.result);
        history.put(changedSaves, KEPT_SAVES_KEY);
      };
      transaction.oncomplete = () => resolve(changedSaves);
      transaction.onabort = () => reject(transaction.error);
    });
  } finally {
    database.close();
  }
}
