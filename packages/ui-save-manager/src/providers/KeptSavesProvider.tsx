import {Accessor, createContext, createSignal, onSettled} from "solid-js";
import {type JSX} from "@solidjs/web";
import {clearKeptSaves} from "~/lib/clearKeptSaves";
import {type KeptSave, type KeptSaves} from "~/lib/KeptSave";
import {hasExpiredSave} from "~/lib/hasExpiredSave";
import {keepLoadedSave} from "~/lib/keepLoadedSave";
import {readKeptSaves} from "~/lib/readKeptSaves";
import {removeExpiredSaves} from "~/lib/removeExpiredSaves";
import {removeKeptSave} from "~/lib/removeKeptSave";
import {type RetentionDelayInDays} from "~/lib/retentionDelays";
import {startKeepingSaves} from "~/lib/startKeepingSaves";
import {updateKeptSaves} from "~/lib/updateKeptSaves";
import {
  expiredSaveNotRemovedMessage,
  keptSaveNotRemovedMessage,
  keptSavesStorageFailedMessage,
  loadedSaveNotKeptMessage
} from "~/messages/keptSavesMessages";

const EXPIRY_CHECK_INTERVAL_IN_MILLISECONDS = 1_000;

export interface SavesHistory {
  keptSaves: Accessor<KeptSaves>;
  isKeepingOffered: Accessor<boolean>;
  storageFailureMessage: Accessor<string | null>;
  hideExpiredSaves: () => KeptSaves;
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

  const reportTheStorageFailure = (error: unknown, failureMessage: string) => {
    console.error(error);
    setStorageFailureMessage(failureMessage);
  };

  const showOnceStored = async (storageAccess: Promise<KeptSaves>, failureMessage: string) => {
    try {
      await showTheStoredHistory(storageAccess);
    } catch (error) {
      reportTheStorageFailure(error, failureMessage);
    }
  };

  const openTheStoredHistory = async () => {
    const storedHistoryAtOpening = {keptSaves: await readKeptSaves()};
    if (!hasExpiredSave(storedHistoryAtOpening.keptSaves, Date.now())) {
      setStoredHistory(storedHistoryAtOpening);
      return;
    }

    try {
      await showTheStoredHistory(updateKeptSaves((storedSaves) => removeExpiredSaves(storedSaves, Date.now())));
    } catch (error) {
      setStoredHistory(storedHistoryAtOpening);
      reportTheStorageFailure(error, expiredSaveNotRemovedMessage);
    }
  };

  const hideExpiredSaves = () => {
    const checkTime = Date.now();
    setCurrentTime(checkTime);
    return removeExpiredSaves(storedHistory()?.keptSaves, checkTime);
  };

  onSettled(() => {
    openTheStoredHistory().catch((error) => reportTheStorageFailure(error, keptSavesStorageFailedMessage));
    const expiryCheck = setInterval(hideExpiredSaves, EXPIRY_CHECK_INTERVAL_IN_MILLISECONDS);

    return () => clearInterval(expiryCheck);
  });

  const keptSaves = () => removeExpiredSaves(storedHistory()?.keptSaves, currentTime());

  const savesHistory: SavesHistory = {
    keptSaves,
    isKeepingOffered: () => storedHistory() !== null && !keptSaves(),
    storageFailureMessage,
    hideExpiredSaves,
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
