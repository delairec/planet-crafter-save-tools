import {type RetentionDelayInDays} from './retentionDelays';

export interface KeptSave {
  fileName: string;
  fileSize: number;
  content: string;
  loadedAt: number;
}

export type KeptSaves = {retentionDelayInDays: RetentionDelayInDays; saves: KeptSave[]} | undefined;
