import {describe, expect, it} from 'bun:test';
import {conformEntryToFormat} from './conformEntryToFormat';
import {createPlayerEntry, createTerraformationLevelEntry} from '../../../save/testing/createSaveEntries';
import {TerraformationLevelEntry} from '../../../save/domain/save/TerraformationLevelEntry';

describe('Conform an entry to the format written', () => {
  describe('When the format written lacks a field the entry carries', () => {
    it('should leave the field out', () => {
      // Arrange
      const playerOf2210 = createPlayerEntry({}, '2.210');
      const noFieldAdded = {};

      // Act
      const player = conformEntryToFormat(playerOf2210, {fieldsLeftOut: ['playerGaugeDamages'], fieldsAdded: noFieldAdded});

      // Assert
      expect(player).toStrictEqual({
        id: '76561190000000001',
        name: 'Nikowa',
        inventoryId: 44,
        equipmentId: 45,
        playerPosition: '1751.865,472.58,-1106.104',
        playerRotation: '0,0.5740051,0,-0.8188518',
        playerGaugeOxygen: 280.0,
        playerGaugeThirst: 96.3858642578125,
        playerGaugeHealth: 72.67363739013672,
        host: true,
        planetId: 'Toxicity',
        cameraView: 0,
        totalCraftedObjects: 1820,
        totalTerraTokenEarned: 9000
      });
    });
  });

  describe('When the format written carries fields the entry lacks', () => {
    it('should add them at the values given', () => {
      // Arrange
      const levelOf2103 = createTerraformationLevelEntry({planetId: 'Prime'});
      const noFieldLeftOut: (keyof TerraformationLevelEntry)[] = [];

      // Act
      const level = conformEntryToFormat(levelOf2103, {fieldsLeftOut: noFieldLeftOut, fieldsAdded: {unitMagneticStabilizationLevel: 0, specificUnlocks: false}});

      // Assert
      expect(level).toStrictEqual({
        planetId: 'Prime',
        unitOxygenLevel: 100.0,
        unitHeatLevel: 200.0,
        unitPressureLevel: 300.0,
        unitPlantsLevel: 400.0,
        unitInsectsLevel: 500.0,
        unitAnimalsLevel: 600.0,
        unitPurificationLevel: 700.0,
        unitMagneticStabilizationLevel: 0,
        specificUnlocks: false
      });
    });

    it('should write them after the fields the entry was read with', () => {
      // Arrange
      const levelReadOutOfTheGameOrder: TerraformationLevelEntry = {
        unitPurificationLevel: 700.0,
        unitAnimalsLevel: 600.0,
        planetId: 'Prime',
        unitOxygenLevel: 100.0,
        unitHeatLevel: 200.0,
        unitPressureLevel: 300.0,
        unitPlantsLevel: 400.0,
        unitInsectsLevel: 500.0
      };
      const noFieldLeftOut: (keyof TerraformationLevelEntry)[] = [];

      // Act
      const level = conformEntryToFormat(levelReadOutOfTheGameOrder, {fieldsLeftOut: noFieldLeftOut, fieldsAdded: {unitMagneticStabilizationLevel: 0, specificUnlocks: false}});

      // Assert
      expect(Object.keys(level)).toEqual([
        'unitPurificationLevel', 'unitAnimalsLevel', 'planetId', 'unitOxygenLevel', 'unitHeatLevel', 'unitPressureLevel', 'unitPlantsLevel',
        'unitInsectsLevel', 'unitMagneticStabilizationLevel', 'specificUnlocks'
      ]);
    });
  });

  describe('When the entry is already in the format written', () => {
    it('should keep its fields in the order it was read with', () => {
      // Arrange
      const levelReadOutOfTheGameOrder: TerraformationLevelEntry = {
        unitPurificationLevel: 700.0,
        unitAnimalsLevel: 600.0,
        planetId: 'Prime',
        unitOxygenLevel: 100.0,
        unitHeatLevel: 200.0,
        unitPressureLevel: 300.0,
        unitPlantsLevel: 400.0,
        unitInsectsLevel: 500.0
      };
      const noFieldAdded = {};

      // Act
      const level = conformEntryToFormat(levelReadOutOfTheGameOrder, {fieldsLeftOut: ['unitMagneticStabilizationLevel', 'specificUnlocks'], fieldsAdded: noFieldAdded});

      // Assert
      expect(Object.keys(level)).toEqual([
        'unitPurificationLevel', 'unitAnimalsLevel', 'planetId', 'unitOxygenLevel', 'unitHeatLevel', 'unitPressureLevel', 'unitPlantsLevel',
        'unitInsectsLevel'
      ]);
    });
  });
});
