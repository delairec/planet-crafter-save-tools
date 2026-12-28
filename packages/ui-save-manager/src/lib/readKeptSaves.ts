import {type KeptSaves} from './KeptSave';
import {HISTORY_STORE_NAME, KEPT_SAVES_KEY, openSaveManagerDatabase} from './openSaveManagerDatabase';

export async function readKeptSaves(): Promise<KeptSaves> {
  const database = await openSaveManagerDatabase();
  try {
    return await new Promise<KeptSaves>((resolve, reject) => {
      const reading = database.transaction(HISTORY_STORE_NAME).objectStore(HISTORY_STORE_NAME).get(KEPT_SAVES_KEY);
      reading.onsuccess = () => resolve(reading.result);
      reading.onerror = () => reject(reading.error);
    });
  } finally {
    database.close();
  }
}
