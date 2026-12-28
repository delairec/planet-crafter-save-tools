import {type KeptSaves} from './KeptSave';

const DAY_IN_MILLISECONDS = 86_400_000;

export function removeExpiredSaves(keptSaves: KeptSaves, currentTime: number): KeptSaves {
  if (!keptSaves) {
    return undefined;
  }

  const {retentionDelayInDays, saves} = keptSaves;
  const oldestLoadKept = currentTime - retentionDelayInDays * DAY_IN_MILLISECONDS;

  return {retentionDelayInDays, saves: saves.filter(({loadedAt}) => loadedAt >= oldestLoadKept)};
}
