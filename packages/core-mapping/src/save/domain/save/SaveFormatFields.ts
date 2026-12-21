import {PlayerEntry} from './PlayerEntry';
import {TerraformationLevelEntry} from './TerraformationLevelEntry';

export interface SaveFormatFields {
  readonly terraformationLevels: readonly (keyof TerraformationLevelEntry)[];
  readonly players: readonly (keyof PlayerEntry)[];
}
