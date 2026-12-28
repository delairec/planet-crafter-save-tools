import {Accessor, createContext, createSignal, onSettled} from "solid-js";
import {type JSX} from "@solidjs/web";
import {type KeptSave, type KeptSaves} from "~/lib/KeptSave";
import {keepLoadedSave} from "~/lib/keepLoadedSave";
import {readKeptSaves} from "~/lib/readKeptSaves";
import {removeKeptSave} from "~/lib/removeKeptSave";
import {startKeepingSaves} from "~/lib/startKeepingSaves";
import {updateKeptSaves} from "~/lib/updateKeptSaves";

export interface SavesHistory {
  keptSaves: Accessor<KeptSaves>;
  isKeepingOffered: Accessor<boolean>;
  hasStorageFailed: Accessor<boolean>;
  startKeepingSaves: (loadedSave: KeptSave | null) => void;
  keepLoadedSave: (loadedSave: KeptSave) => void;
  removeKeptSave: (removedSave: KeptSave) => void;
}

export const KeptSavesContext = createContext<SavesHistory>();

interface KeptSavesProviderProps {
  children: JSX.Element;
}

export function KeptSavesProvider(props: KeptSavesProviderProps) {
  const [storedHistory, setStoredHistory] = createSignal<{keptSaves: KeptSaves} | null>(null);
  const [hasStorageFailed, setHasStorageFailed] = createSignal<boolean>(false);

  const showOnceStored = async (storageAccess: Promise<KeptSaves>) => {
    try {
      const keptSaves = await storageAccess;
      setStoredHistory({keptSaves});
      setHasStorageFailed(false);
    } catch (error) {
      console.error(error);
      setHasStorageFailed(true);
    }
  };

  onSettled(() => {
    void showOnceStored(readKeptSaves());
  });

  const savesHistory: SavesHistory = {
    keptSaves: () => storedHistory()?.keptSaves,
    isKeepingOffered: () => storedHistory() !== null && !storedHistory()?.keptSaves,
    hasStorageFailed,
    startKeepingSaves: (loadedSave) => void showOnceStored(updateKeptSaves((keptSaves) => startKeepingSaves(keptSaves, loadedSave))),
    keepLoadedSave: (loadedSave) => void showOnceStored(updateKeptSaves((keptSaves) => keepLoadedSave(keptSaves, loadedSave))),
    removeKeptSave: (removedSave) => void showOnceStored(updateKeptSaves((keptSaves) => removeKeptSave(keptSaves, removedSave)))
  };

  return <KeptSavesContext value={savesHistory}>{props.children}</KeptSavesContext>;
}
