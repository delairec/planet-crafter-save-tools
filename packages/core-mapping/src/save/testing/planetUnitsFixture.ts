import {PlanetUnitsValueObject} from '../domain/valueObjects/PlanetUnitsValueObject';

export const PLANET_UNITS: readonly PlanetUnitsValueObject[] = [
  {
    planetId: 'Prime',
    unitLevelFields: ['unitOxygenLevel', 'unitHeatLevel', 'unitPressureLevel', 'unitPlantsLevel', 'unitInsectsLevel', 'unitAnimalsLevel']
  },
  {
    planetId: 'Magnetaris',
    unitLevelFields: ['unitOxygenLevel', 'unitHeatLevel', 'unitPressureLevel', 'unitPlantsLevel', 'unitInsectsLevel', 'unitAnimalsLevel', 'unitMagneticStabilizationLevel']
  },
  {
    planetId: 'Toxicity',
    unitLevelFields: ['unitOxygenLevel', 'unitHeatLevel', 'unitPressureLevel', 'unitPlantsLevel', 'unitInsectsLevel', 'unitAnimalsLevel', 'unitPurificationLevel']
  }
];
