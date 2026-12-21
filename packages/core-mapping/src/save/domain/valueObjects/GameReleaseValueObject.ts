import {SaveFormatFields} from '../save/SaveFormatFields';

export interface GameReleaseValueObject {
  readonly release: string;
  readonly format: string;
  readonly formatFields: SaveFormatFields;
}
