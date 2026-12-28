import {Accessor, createContext, createSignal, onSettled} from "solid-js";
import {type JSX} from "@solidjs/web";
import {clearKeptSaves} from "~/lib/clearKeptSaves";
import {type KeptSave, type KeptSaves} from "~/lib/KeptSave";
import {keepLoadedSave} from "~/lib/keepLoadedSave";
import {removeExpiredSaves} from "~/lib/removeExpiredSaves";
import {removeKeptSave} from "~/lib/removeKeptSave";
import {type RetentionDelayInDays} from "~/lib/retentionDelays";
import {startKeepingSaves} from "~/lib/startKeepingSaves";
import {updateKeptSaves} from "~/lib/updateKeptSaves";
import {keptSaveNotRemovedMessage, keptSavesStorageFailedMessage, loadedSaveNotKeptMessage} from "~/messages/keptSavesMessages";

const EXPIRY_CHECK_INTERVAL_IN_MILLISECONDS = 60_000;

export interface SavesHistory {
  keptSaves: Accessor<KeptSaves>;
  isKeepingOffered: Accessor<boolean>;
  storageFailureMessage: Accessor<string | null>;
  startKeepingSaves: (loadedSave: KeptSave | null, retentionDelayInDays: RetentionDelayInDays) => void;
  keepLoadedSave: (loadedSave: KeptSave) => void;
  removeKeptSave: (removedSave: KeptSave) => void;
  clearKeptSaves: (isStorageStopped: boolean) => Promise<void>;
}

export const KeptSavesContext = createContext<SavesHistory>();

interface KeptSavesProviderProps {
  children: JSX.Element;
}

export function KeptSavesProvider(props: KeptSavesProviderProps) {
  const [storedHistory, setStoredHistory] = createSignal<{keptSaves: KeptSaves} | null>(null);
  const [currentTime, setCurrentTime] = createSignal<number>(Date.now());
  const [storageFailureMessage, setStorageFailureMessage] = createSignal<string | null>(null);

  const showTheStoredHistory = async (storageAccess: Promise<KeptSaves>) => {
    const keptSaves = await storageAccess;
    setStoredHistory({keptSaves});
    setStorageFailureMessage(null);
  };

  const showOnceStored = async (storageAccess: Promise<KeptSaves>, failureMessage: string) => {
    try {
      await showTheStoredHistory(storageAccess);
    } catch (error) {
      console.error(error);
      setStorageFailureMessage(failureMessage);
    }
  };

  onSettled(() => {
    void showOnceStored(
      updateKeptSaves((storedSaves) => removeExpiredSaves(storedSaves, Date.now())),
      keptSavesStorageFailedMessage
    );
    const expiryCheck = setInterval(() => setCurrentTime(Date.now()), EXPIRY_CHECK_INTERVAL_IN_MILLISECONDS);

    return () => clearInterval(expiryCheck);
  });

  const keptSaves = () => removeExpiredSaves(storedHistory()?.keptSaves, currentTime());

  const savesHistory: SavesHistory = {
    keptSaves,
    isKeepingOffered: () => storedHistory() !== null && !keptSaves(),
    storageFailureMessage,
    startKeepingSaves: (loadedSave, retentionDelayInDays) => void showOnceStored(
      updateKeptSaves((storedSaves) => startKeepingSaves(storedSaves, loadedSave, retentionDelayInDays)),
      keptSavesStorageFailedMessage
    ),
    keepLoadedSave: (loadedSave) => void showOnceStored(
      updateKeptSaves((storedSaves) => keepLoadedSave(storedSaves, loadedSave)),
      keptSaves() ? loadedSaveNotKeptMessage : keptSavesStorageFailedMessage
    ),
    removeKeptSave: (removedSave) => void showOnceStored(
      updateKeptSaves((storedSaves) => removeKeptSave(storedSaves, removedSave)),
      keptSaveNotRemovedMessage
    ),
    clearKeptSaves: (isStorageStopped) => showTheStoredHistory(
      updateKeptSaves((storedSaves) => clearKeptSaves(storedSaves, isStorageStopped))
    )
  };

  return <KeptSavesContext value={savesHistory}>{props.children}</KeptSavesContext>;
}
