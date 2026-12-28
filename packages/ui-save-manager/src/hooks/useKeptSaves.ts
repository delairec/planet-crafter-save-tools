import {useContext} from 'solid-js';
import {KeptSavesContext, SavesHistory} from "~/providers/KeptSavesProvider.tsx";

export function useKeptSaves(): SavesHistory {
  const savesHistory = useContext(KeptSavesContext);
  if (!savesHistory) {
    throw new Error('useKeptSaves is called outside of a KeptSavesProvider.');
  }

  return savesHistory;
}
