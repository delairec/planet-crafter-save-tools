export interface KeptSave {
  fileName: string;
  fileSize: number;
  content: string;
  loadedAt: number;
}

export type KeptSaves = KeptSave[] | undefined;
