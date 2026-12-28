import {type KeptSaves} from './KeptSave';
import {removeExpiredSaves} from './removeExpiredSaves';

export function hasExpiredSave(keptSaves: KeptSaves, currentTime: number): boolean {
  return removeExpiredSaves(keptSaves, currentTime)?.saves.length !== keptSaves?.saves.length;
}
