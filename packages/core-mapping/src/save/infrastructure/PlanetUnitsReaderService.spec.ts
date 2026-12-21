import {describe, expect, it} from 'bun:test';
import {PlanetUnitsReaderService} from './PlanetUnitsReaderService';

describe('PlanetUnitsReaderService', () => {
  it('should name the terraformation level fields of the units a planet has, leaving out the units no level carries', () => {
    // Act
    const planetUnits = new PlanetUnitsReaderService().readPlanetUnits();

    // Assert
    expect(planetUnits).toContainEqual({
      planetId: 'Toxicity',
      unitLevelFields: ['unitOxygenLevel', 'unitHeatLevel', 'unitPressureLevel', 'unitPlantsLevel', 'unitInsectsLevel', 'unitAnimalsLevel', 'unitPurificationLevel']
    });
  });
});
