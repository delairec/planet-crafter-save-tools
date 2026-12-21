import {PlanetUnitsValueObject} from "../../../save/domain/valueObjects/PlanetUnitsValueObject";
import {TerraformationLevelEntity} from "../entities/TerraformationLevelEntity";

export function leaveOutLevelsOfUnitsThePlanetLacks(terraformationLevel: TerraformationLevelEntity, planetUnits: readonly PlanetUnitsValueObject[]): TerraformationLevelEntity {
  const unitsOfThePlanet = planetUnits.find((units) => units.planetId === terraformationLevel.planetId);
  if (!unitsOfThePlanet) {
    return terraformationLevel;
  }
  const planetHas = (field: 'unitPurificationLevel' | 'unitMagneticStabilizationLevel'): boolean => unitsOfThePlanet.unitLevelFields.includes(field);
  return new TerraformationLevelEntity({
    planetId: terraformationLevel.planetId,
    unitOxygenLevel: terraformationLevel.unitOxygenLevel,
    unitHeatLevel: terraformationLevel.unitHeatLevel,
    unitPressureLevel: terraformationLevel.unitPressureLevel,
    unitPlantsLevel: terraformationLevel.unitPlantsLevel,
    unitInsectsLevel: terraformationLevel.unitInsectsLevel,
    unitAnimalsLevel: terraformationLevel.unitAnimalsLevel,
    unitPurificationLevel: planetHas('unitPurificationLevel') ? terraformationLevel.unitPurificationLevel : undefined,
    unitMagneticStabilizationLevel: planetHas('unitMagneticStabilizationLevel') ? terraformationLevel.unitMagneticStabilizationLevel : undefined
  });
}
