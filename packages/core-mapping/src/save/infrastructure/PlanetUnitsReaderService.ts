import {selectPlanetUnitRows} from "data-planets/selectPlanetUnitRows";
import {PlanetUnitsReaderPort} from "../application/ports/PlanetUnitsReaderPort";
import {PlanetUnitsValueObject} from "../domain/valueObjects/PlanetUnitsValueObject";
import {TerraformationLevelEntry} from "../domain/save/TerraformationLevelEntry";

const UNIT_LEVEL_FIELDS: Readonly<Record<string, keyof TerraformationLevelEntry>> = {
  Oxygen: 'unitOxygenLevel',
  Heat: 'unitHeatLevel',
  Pressure: 'unitPressureLevel',
  Plants: 'unitPlantsLevel',
  Insects: 'unitInsectsLevel',
  Animals: 'unitAnimalsLevel',
  Purification: 'unitPurificationLevel',
  MagneticStabilization: 'unitMagneticStabilizationLevel'
};

export class PlanetUnitsReaderService implements PlanetUnitsReaderPort {
  readPlanetUnits(): readonly PlanetUnitsValueObject[] {
    return selectPlanetUnitRows().map(({planetName, units}) => ({
      planetId: planetName,
      unitLevelFields: units.filter(unit => Object.hasOwn(UNIT_LEVEL_FIELDS, unit)).map(unit => UNIT_LEVEL_FIELDS[unit] as keyof TerraformationLevelEntry)
    }));
  }
}
