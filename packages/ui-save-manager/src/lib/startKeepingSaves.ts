import {keepLoadedSave} from './keepLoadedSave';
import {type KeptSave, type KeptSaves} from './KeptSave';
import {type RetentionDelayInDays} from './retentionDelays';

export function startKeepingSaves(keptSaves: KeptSaves, loadedSave: KeptSave | null, retentionDelayInDays: RetentionDelayInDays): KeptSaves {
  const alreadyKeptSaves = {retentionDelayInDays, saves: keptSaves?.saves ?? []};

  return loadedSave ? keepLoadedSave(alreadyKeptSaves, loadedSave) : alreadyKeptSaves;
}
