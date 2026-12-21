import {describe, expect, it} from 'bun:test';
import {TerraformationLevelEntity} from './TerraformationLevelEntity';

describe('TerraformationLevelEntity', () => {
  it('should expose the unit levels it was built from', () => {
    // Arrange
    const input = {
      planetId: 'Toxicity',
      unitOxygenLevel: 100,
      unitHeatLevel: 200,
      unitPressureLevel: 300,
      unitPlantsLevel: 400,
      unitInsectsLevel: 500,
      unitAnimalsLevel: 600,
      unitPurificationLevel: 700
    };

    // Act
    const level = new TerraformationLevelEntity(input);

    // Assert
    expect(level.planetId).toBe('Toxicity');
    expect(level.unitOxygenLevel).toBe(100);
    expect(level.unitHeatLevel).toBe(200);
    expect(level.unitPressureLevel).toBe(300);
    expect(level.unitPlantsLevel).toBe(400);
    expect(level.unitInsectsLevel).toBe(500);
    expect(level.unitAnimalsLevel).toBe(600);
    expect(level.unitPurificationLevel).toBe(700);
  });

  it('should sum plant, insect and animal levels into the biomass', () => {
    // Arrange
    const level = new TerraformationLevelEntity({
      planetId: 'Earth',
      unitOxygenLevel: 0,
      unitHeatLevel: 0,
      unitPressureLevel: 0,
      unitPurificationLevel: 0,
      unitPlantsLevel: 101_101,
      unitInsectsLevel: 112_112,
      unitAnimalsLevel: 131_131
    });

    // Act
    const biomass = level.biomass;

    // Assert
    expect(biomass).toBe(344_344);
  });

  it('should sum environmental levels and biomass into the terraformation index', () => {
    // Arrange
    const level = new TerraformationLevelEntity({
      planetId: 'Earth',
      unitOxygenLevel: 123_123,
      unitHeatLevel: 456_456,
      unitPressureLevel: 789_789,
      unitPurificationLevel: 415_415,
      unitPlantsLevel: 101_101,
      unitInsectsLevel: 112_112,
      unitAnimalsLevel: 131_131
    });

    // Act
    const terraformationIndex = level.terraformationIndex;

    // Assert
    expect(terraformationIndex).toBe(2_129_127);
  });

  describe('When the planet does not handle purification', () => {
    it('should leave purification out of the terraformation index', () => {
      // Arrange
      const purificationNotHandled = undefined;
      const level = new TerraformationLevelEntity({
        planetId: 'Prime',
        unitOxygenLevel: 123_123,
        unitHeatLevel: 456_456,
        unitPressureLevel: 789_789,
        unitPurificationLevel: purificationNotHandled,
        unitPlantsLevel: 101_101,
        unitInsectsLevel: 112_112,
        unitAnimalsLevel: 131_131
      });

      // Act
      const terraformationIndex = level.terraformationIndex;

      // Assert
      expect(terraformationIndex).toBe(1_713_712);
    });
  });
  describe('When the planet carries a magnetic stabilization level', () => {
    it('should count it in the terraformation index', () => {
      // Arrange
      const level = new TerraformationLevelEntity({
        planetId: 'Prime',
        unitOxygenLevel: 100,
        unitHeatLevel: 200,
        unitPressureLevel: 300,
        unitPurificationLevel: 400,
        unitMagneticStabilizationLevel: 500,
        unitPlantsLevel: 600,
        unitInsectsLevel: 700,
        unitAnimalsLevel: 800
      });

      // Act
      const terraformationIndex = level.terraformationIndex;

      // Assert
      expect(terraformationIndex).toBe(3_600);
    });
  });

  describe('When the planet does not have the magnetic stabilization unit', () => {
    it('should leave magnetic stabilization out of the terraformation index', () => {
      // Arrange
      const unitNotOnPlanet = undefined;
      const level = new TerraformationLevelEntity({
        planetId: 'Prime',
        unitOxygenLevel: 100,
        unitHeatLevel: 200,
        unitPressureLevel: 300,
        unitPurificationLevel: 400,
        unitMagneticStabilizationLevel: unitNotOnPlanet,
        unitPlantsLevel: 600,
        unitInsectsLevel: 700,
        unitAnimalsLevel: 800
      });

      // Act
      const terraformationIndex = level.terraformationIndex;

      // Assert
      expect(terraformationIndex).toBe(3_100);
    });
  });
  describe('When the magnetic stabilization level of the planet is negative', () => {
    it('should count no magnetic stabilization in the terraformation index, as the game does', () => {
      // Arrange
      const level = new TerraformationLevelEntity({
        planetId: 'Prime',
        unitOxygenLevel: 100,
        unitHeatLevel: 200,
        unitPressureLevel: 300,
        unitPurificationLevel: 400,
        unitMagneticStabilizationLevel: -500,
        unitPlantsLevel: 600,
        unitInsectsLevel: 700,
        unitAnimalsLevel: 800
      });

      // Act
      const terraformationIndex = level.terraformationIndex;

      // Assert
      expect(terraformationIndex).toBe(3_100);
    });
  });
});
