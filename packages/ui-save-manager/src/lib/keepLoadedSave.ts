import {isSameSave} from './isSameSave';
import {type KeptSave, type KeptSaves} from './KeptSave';

const KEPT_SAVES_LIMIT = 5;

export function keepLoadedSave(keptSaves: KeptSaves, loadedSave: KeptSave): KeptSaves {
  if (!keptSaves) {
    return undefined;
  }

  const {fileName, fileSize, content, loadedAt} = loadedSave;
  const otherSaves = keptSaves.saves.filter((keptSave) => !isSameSave(keptSave, loadedSave));

  return {...keptSaves, saves: [{fileName, fileSize, content, loadedAt}, ...otherSaves].slice(0, KEPT_SAVES_LIMIT)};
}
