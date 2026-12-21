import {describe, expect, it} from 'bun:test';
import {PLANET_UNITS} from '../../../save/testing/planetUnitsFixture';
import {TerraformationLevelEntity} from '../entities/TerraformationLevelEntity';
import {leaveOutLevelsOfUnitsThePlanetLacks} from './leaveOutLevelsOfUnitsThePlanetLacks';

describe('leaveOutLevelsOfUnitsThePlanetLacks', () => {
  describe('When the save carries a level for each unit the planet does not have', () => {
    it('should leave out the purification and the magnetic stabilization levels, whatever their value', () => {
      // Arrange
      const terraformationLevel = new TerraformationLevelEntity({
        planetId: 'Prime',
        unitOxygenLevel: 100,
        unitHeatLevel: 200,
        unitPressureLevel: 300,
        unitPlantsLevel: 400,
        unitInsectsLevel: 500,
        unitAnimalsLevel: 600,
        unitPurificationLevel: 0,
        unitMagneticStabilizationLevel: 800
      });

      // Act
      const displayedLevel = leaveOutLevelsOfUnitsThePlanetLacks(terraformationLevel, PLANET_UNITS);

      // Assert
      expect(displayedLevel).toEqual(new TerraformationLevelEntity({
        planetId: 'Prime',
        unitOxygenLevel: 100,
        unitHeatLevel: 200,
        unitPressureLevel: 300,
        unitPlantsLevel: 400,
        unitInsectsLevel: 500,
        unitAnimalsLevel: 600,
        unitPurificationLevel: undefined,
        unitMagneticStabilizationLevel: undefined
      }));
    });
  });

  describe('When the planet has purification but not magnetic stabilization', () => {
    it('should keep the purification level alone', () => {
      // Arrange
      const terraformationLevel = new TerraformationLevelEntity({
        planetId: 'Toxicity',
        unitOxygenLevel: 100,
        unitHeatLevel: 200,
        unitPressureLevel: 300,
        unitPlantsLevel: 400,
        unitInsectsLevel: 500,
        unitAnimalsLevel: 600,
        unitPurificationLevel: 700,
        unitMagneticStabilizationLevel: 0
      });

      // Act
      const displayedLevel = leaveOutLevelsOfUnitsThePlanetLacks(terraformationLevel, PLANET_UNITS);

      // Assert
      expect(displayedLevel).toEqual(new TerraformationLevelEntity({
        planetId: 'Toxicity',
        unitOxygenLevel: 100,
        unitHeatLevel: 200,
        unitPressureLevel: 300,
        unitPlantsLevel: 400,
        unitInsectsLevel: 500,
        unitAnimalsLevel: 600,
        unitPurificationLevel: 700,
        unitMagneticStabilizationLevel: undefined
      }));
    });
  });

  describe('When the planet has magnetic stabilization but not purification', () => {
    it('should keep the magnetic stabilization level alone', () => {
      // Arrange
      const terraformationLevel = new TerraformationLevelEntity({
        planetId: 'Magnetaris',
        unitOxygenLevel: 100,
        unitHeatLevel: 200,
        unitPressureLevel: 300,
        unitPlantsLevel: 400,
        unitInsectsLevel: 500,
        unitAnimalsLevel: 600,
        unitPurificationLevel: 0,
        unitMagneticStabilizationLevel: 800
      });

      // Act
      const displayedLevel = leaveOutLevelsOfUnitsThePlanetLacks(terraformationLevel, PLANET_UNITS);

      // Assert
      expect(displayedLevel).toEqual(new TerraformationLevelEntity({
        planetId: 'Magnetaris',
        unitOxygenLevel: 100,
        unitHeatLevel: 200,
        unitPressureLevel: 300,
        unitPlantsLevel: 400,
        unitInsectsLevel: 500,
        unitAnimalsLevel: 600,
        unitPurificationLevel: undefined,
        unitMagneticStabilizationLevel: 800
      }));
    });
  });

  describe('When the planet units table does not list the planet, a planet of a later release', () => {
    it('should keep every level its save carries', () => {
      // Arrange
      const terraformationLevel = new TerraformationLevelEntity({
        planetId: 'PlanetOfALaterRelease',
        unitOxygenLevel: 100,
        unitHeatLevel: 200,
        unitPressureLevel: 300,
        unitPlantsLevel: 400,
        unitInsectsLevel: 500,
        unitAnimalsLevel: 600,
        unitPurificationLevel: 700,
        unitMagneticStabilizationLevel: 800
      });

      // Act
      const displayedLevel = leaveOutLevelsOfUnitsThePlanetLacks(terraformationLevel, PLANET_UNITS);

      // Assert
      expect(displayedLevel).toEqual(new TerraformationLevelEntity({
        planetId: 'PlanetOfALaterRelease',
        unitOxygenLevel: 100,
        unitHeatLevel: 200,
        unitPressureLevel: 300,
        unitPlantsLevel: 400,
        unitInsectsLevel: 500,
        unitAnimalsLevel: 600,
        unitPurificationLevel: 700,
        unitMagneticStabilizationLevel: 800
      }));
    });
  });
});
