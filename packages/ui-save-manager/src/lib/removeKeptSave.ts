import {isSameSave} from './isSameSave';
import {type KeptSave, type KeptSaves} from './KeptSave';

export function removeKeptSave(keptSaves: KeptSaves, removedSave: KeptSave): KeptSaves {
  return keptSaves && {...keptSaves, saves: keptSaves.saves.filter((keptSave) => !isSameSave(keptSave, removedSave))};
}
