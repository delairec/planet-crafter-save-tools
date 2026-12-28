import {keepLoadedSave} from './keepLoadedSave';
import {type KeptSave, type KeptSaves} from './KeptSave';

export function startKeepingSaves(keptSaves: KeptSaves, loadedSave: KeptSave | null): KeptSaves {
  const alreadyKeptSaves = keptSaves ?? [];

  return loadedSave ? keepLoadedSave(alreadyKeptSaves, loadedSave) : alreadyKeptSaves;
}
