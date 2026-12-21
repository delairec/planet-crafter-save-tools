import type {SaveSectionName} from '../../../save/domain/save/SaveSectionLocation';

export type MergeWarning =
  | {readonly code: 'merged-save-format'; readonly formatRelease: string}
  | {readonly code: 'merged-save-section-dropped'; readonly section: SaveSectionName}
  | {readonly code: 'merged-save-fields-dropped'; readonly section: SaveSectionName; readonly fields: readonly string[]}
  | {readonly code: 'merged-save-fields-defaulted'; readonly section: SaveSectionName; readonly fields: readonly string[]}
  | {readonly code: 'merged-save-content-newer-than-format'; readonly formatRelease: string; readonly contentRelease: string};
