import {TerraformationLevelEntry} from '../save/TerraformationLevelEntry';

export interface PlanetUnitsValueObject {
  readonly planetId: string;
  readonly unitLevelFields: readonly (keyof TerraformationLevelEntry)[];
}
