import {type KeptSave} from './KeptSave';

type SaveFile = Pick<KeptSave, 'fileName' | 'content'>;

export function isSameSave(saveA: SaveFile, saveB: SaveFile): boolean {
  return saveA.fileName === saveB.fileName && saveA.content === saveB.content;
}
