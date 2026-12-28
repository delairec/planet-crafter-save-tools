import {type KeptSaves} from './KeptSave';

export function clearKeptSaves(keptSaves: KeptSaves, isStorageStopped: boolean): KeptSaves {
  if (!keptSaves || isStorageStopped) {
    return undefined;
  }

  return {...keptSaves, saves: []};
}
