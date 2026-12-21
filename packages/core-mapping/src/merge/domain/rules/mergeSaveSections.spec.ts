import {describe, expect, it} from 'bun:test';
import {mergeSaveSections} from './mergeSaveSections';
import {
  createPlayerEntry,
  createSaveConfigurationEntry,
  createTerraformationLevelEntry,
  createTerrainLayerEntry
} from '../../../save/testing/createSaveEntries';
import {createSaveSections} from '../../../save/testing/createSaveSections';
import {GAME_RELEASES} from '../../../save/testing/gameReleasesFixture';
import {PLANET_UNITS} from '../../../save/testing/planetUnitsFixture';
import {TerraformationLevelEntry} from '../../../save/domain/save/TerraformationLevelEntry';
import {NoGameReleaseOfFormatReleaseError} from '../errors/NoGameReleaseOfFormatReleaseError';
import {InventoryEntry} from '../../../save/domain/save/InventoryEntry';
import {WorldObjectEntry} from '../../../save/domain/save/WorldObjectEntry';

describe('Merge saves', () => {
  const mergeOptions = {saveDisplayName: 'SAVE_NAME', preferLegacyFormat: false, gameReleases: GAME_RELEASES, planetUnits: PLANET_UNITS};
  const legacyMergeOptions = {saveDisplayName: 'SAVE_NAME', preferLegacyFormat: true, gameReleases: GAME_RELEASES, planetUnits: PLANET_UNITS};
  const legacySaveSections = createSaveSections({formatRelease: '1.618', terrainLayers: [createTerrainLayerEntry()]});
  const currentSaveSections = createSaveSections({formatRelease: '2.004'});

  describe('When both saves carry entries in the sections holding identifiers', () => {
    it('should keep the origin of players, inventories and world objects', () => {
      // Arrange
      const playerFromSaveA = createPlayerEntry({host: false, id: '1', name: 'PlayerA', inventoryId: 10, equipmentId: 11});
      const playerFromSaveB = createPlayerEntry({host: false, id: '2', name: 'PlayerB', inventoryId: 20, equipmentId: 21});
      const inventoryFromSaveA: InventoryEntry = {id: 10, worldObjectIds: [], size: 20};
      const inventoryFromSaveB: InventoryEntry = {id: 20, worldObjectIds: [], size: 20};
      const worldObjectFromSaveA: WorldObjectEntry = {id: 100, groupId: 'Container2', position: '1,0,1'};
      const worldObjectFromSaveB: WorldObjectEntry = {id: 200, groupId: 'VegetubeOutside1', position: '5,0,5'};

      const sectionsA = createSaveSections({
        players: [playerFromSaveA],
        inventories: [inventoryFromSaveA],
        worldObjects: [worldObjectFromSaveA]
      });
      const sectionsB = createSaveSections({
        players: [playerFromSaveB],
        inventories: [inventoryFromSaveB],
        worldObjects: [worldObjectFromSaveB]
      });

      // Act
      const result = mergeSaveSections(sectionsA, sectionsB, mergeOptions);

      // Assert
      expect(result.sections.players).toEqual({fromSaveA: [playerFromSaveA], fromSaveB: [playerFromSaveB]});
      expect(result.sections.inventories).toEqual({fromSaveA: [inventoryFromSaveA], fromSaveB: [inventoryFromSaveB]});
      expect(result.sections.worldObjects).toEqual({fromSaveA: [worldObjectFromSaveA], fromSaveB: [worldObjectFromSaveB]});
    });
  });

  describe('When the two saves carry different formats', () => {
    it('should carry the format written, its Terrain Layers section and the version of the save whose format it is', () => {
      // Arrange
      const layerOfSaveA = createTerrainLayerEntry({layerId: 'PC-Toxicity-Layer1'});
      const sectionsA = createSaveSections({
        formatRelease: '1.618', terrainLayers: [layerOfSaveA], saveConfigurations: [createSaveConfigurationEntry({version: '1.618'})]
      });
      const sectionsB = createSaveSections({formatRelease: '2.004', saveConfigurations: [createSaveConfigurationEntry({version: '2.103'})]});

      // Act
      const result = mergeSaveSections(sectionsA, sectionsB, mergeOptions);

      // Assert
      expect(result.sections.formatRelease).toBe('2.004');
      expect(result.sections.terrainLayers).toBeUndefined();
      expect(result.sections.saveConfiguration?.version).toBe('2.103');
    });

    it('should report the format written and the Terrain Layers section writing it dropped', () => {
      // Act
      const result = mergeSaveSections(legacySaveSections, currentSaveSections, mergeOptions);

      // Assert
      expect(result.warnings).toEqual([
        {code: 'merged-save-format', formatRelease: '2.004'},
        {code: 'merged-save-section-dropped', section: 'terrainLayers'}
      ]);
    });

    it('should state that the legacy format could have been kept', () => {
      // Act
      const result = mergeSaveSections(legacySaveSections, currentSaveSections, mergeOptions);

      // Assert
      expect(result.legacyFormatCouldBeKept).toBe(true);
    });

    describe('When the save carrying the later format is on Prime', () => {
      it('should report the format written and the Terrain Layers section writing it dropped', () => {
        // Arrange
        const currentSaveOnPrime = createSaveSections({formatRelease: '2.004', saveConfigurations: [createSaveConfigurationEntry({planetId: 'Prime'})]});
        const legacySaveOnToxicity = createSaveSections({
          formatRelease: '1.618', terrainLayers: [createTerrainLayerEntry()], saveConfigurations: [createSaveConfigurationEntry({planetId: 'Toxicity'})]
        });

        // Act
        const result = mergeSaveSections(legacySaveOnToxicity, currentSaveOnPrime, mergeOptions);

        // Assert
        expect(result.warnings).toEqual([
          {code: 'merged-save-format', formatRelease: '2.004'},
          {code: 'merged-save-section-dropped', section: 'terrainLayers'}
        ]);
      });
    });

    describe('When the merge asks for the legacy format', () => {
      it('should report the legacy format written, no section dropped, and the content the earlier release may not know', () => {
        // Act
        const result = mergeSaveSections(legacySaveSections, currentSaveSections, legacyMergeOptions);

        // Assert
        expect(result.warnings).toEqual([
          {code: 'merged-save-format', formatRelease: '1.618'},
          {code: 'merged-save-content-newer-than-format', formatRelease: '1.618', contentRelease: '2.004'}
        ]);
      });

      it('should not state that the legacy format could have been kept, the merge having kept it', () => {
        // Act
        const result = mergeSaveSections(legacySaveSections, currentSaveSections, legacyMergeOptions);

        // Assert
        expect(result.legacyFormatCouldBeKept).toBe(false);
      });
    });
  });

  describe('When the two saves carry the same format', () => {
    it.each([
      {legacyFormat: 'not asked for', options: mergeOptions},
      {legacyFormat: 'asked for', options: legacyMergeOptions}
    ])('should report nothing on the format, the legacy format $legacyFormat', ({options}) => {
      // Act
      const result = mergeSaveSections(legacySaveSections, legacySaveSections, options);

      // Assert
      expect(result.warnings).toEqual([]);
    });

    it('should not state that the legacy format could have been kept, no format being lost', () => {
      // Act
      const result = mergeSaveSections(legacySaveSections, legacySaveSections, mergeOptions);

      // Assert
      expect(result.legacyFormatCouldBeKept).toBe(false);
    });
  });
  describe('When a save of 2.103 is merged with a save of 2.210', () => {
    const levelOf2103 = createTerraformationLevelEntry({planetId: 'Prime'});
    const playerOf2103 = createPlayerEntry({id: '76561190000000001', name: 'Nikowa', host: true});
    const levelOf2210 = createTerraformationLevelEntry({planetId: 'Aqualis', specificUnlocks: true}, '2.210');
    const playerOf2210 = createPlayerEntry({id: '76561190000000007', name: 'Sakia', host: false, inventoryId: 50, equipmentId: 51}, '2.210');
    const saveOf2103 = createSaveSections({formatRelease: '2.004', terraformationLevels: [levelOf2103], players: [playerOf2103]});
    const saveOf2210 = createSaveSections({formatRelease: '2.210', terraformationLevels: [levelOf2210], players: [playerOf2210]});

    it('should write the levels of the save of 2.103 in the format of 2.210, without the magnetic stabilization level on a planet that does not have the unit', () => {
      // Act
      const result = mergeSaveSections(saveOf2103, saveOf2210, mergeOptions);

      // Assert
      expect(result.sections.terraformationLevels).toStrictEqual([
        {
          planetId: 'Prime', unitOxygenLevel: 100.0, unitHeatLevel: 200.0, unitPressureLevel: 300.0, unitPlantsLevel: 400.0,
          unitInsectsLevel: 500.0, unitAnimalsLevel: 600.0, unitPurificationLevel: 700.0, unitMagneticStabilizationLevel: undefined, specificUnlocks: false
        },
        {
          planetId: 'Aqualis', unitOxygenLevel: 100.0, unitHeatLevel: 200.0, unitPressureLevel: 300.0, unitPlantsLevel: 400.0,
          unitInsectsLevel: 500.0, unitAnimalsLevel: 600.0, unitPurificationLevel: 700.0, unitMagneticStabilizationLevel: 800.0, specificUnlocks: true
        }
      ]);
    });

    it('should start the magnetic stabilization level of a planet of the save of 2.103 that has the unit at the value the game starts it at', () => {
      // Arrange
      const magnetarisOf2103 = createTerraformationLevelEntry({planetId: 'Magnetaris'});
      const saveOf2103WithMagnetaris = createSaveSections({formatRelease: '2.004', terraformationLevels: [magnetarisOf2103], players: [playerOf2103]});

      // Act
      const result = mergeSaveSections(saveOf2103WithMagnetaris, saveOf2210, mergeOptions);

      // Assert
      expect(result.sections.terraformationLevels[0]?.unitMagneticStabilizationLevel).toBe(0);
    });

    it('should write the players of the save of 2.103 with the damages gauge at the value the game starts it at, in place of the toxicity gauge', () => {
      // Act
      const result = mergeSaveSections(saveOf2103, saveOf2210, mergeOptions);

      // Assert
      expect(result.sections.players.fromSaveA).toStrictEqual([{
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
        totalTerraTokenEarned: 9000,
        playerGaugeDamages: 0
      }]);
    });

    it('should report the fields writing the format of 2.210 defaulted', () => {
      // Act
      const result = mergeSaveSections(saveOf2103, saveOf2210, mergeOptions);

      // Assert
      expect(result.warnings).toEqual([
        {code: 'merged-save-format', formatRelease: '2.210'},
        {code: 'merged-save-fields-dropped', section: 'players', fields: ['playerGaugeToxic']},
        {code: 'merged-save-fields-defaulted', section: 'terraformationLevels', fields: ['unitMagneticStabilizationLevel', 'specificUnlocks']},
        {code: 'merged-save-fields-defaulted', section: 'players', fields: ['playerGaugeDamages']}
      ]);
    });

    describe('When the merge asks for the legacy format', () => {
      it('should write the levels of the save of 2.210 in the format of 2.103', () => {
        // Act
        const result = mergeSaveSections(saveOf2103, saveOf2210, legacyMergeOptions);

        // Assert
        expect(result.sections.terraformationLevels).toStrictEqual([
          {
            planetId: 'Prime', unitOxygenLevel: 100.0, unitHeatLevel: 200.0, unitPressureLevel: 300.0, unitPlantsLevel: 400.0,
            unitInsectsLevel: 500.0, unitAnimalsLevel: 600.0, unitPurificationLevel: 700.0
          },
          {
            planetId: 'Aqualis', unitOxygenLevel: 100.0, unitHeatLevel: 200.0, unitPressureLevel: 300.0, unitPlantsLevel: 400.0,
            unitInsectsLevel: 500.0, unitAnimalsLevel: 600.0, unitPurificationLevel: 700.0
          }
        ]);
      });

      it('should write the players of the save of 2.210 with the toxicity gauge at the value the game starts it at, in place of the damages gauge', () => {
        // Act
        const result = mergeSaveSections(saveOf2103, saveOf2210, legacyMergeOptions);

        // Assert
        expect(result.sections.players.fromSaveB).toStrictEqual([{
          id: '76561190000000007',
          name: 'Sakia',
          inventoryId: 50,
          equipmentId: 51,
          playerPosition: '1751.865,472.58,-1106.104',
          playerRotation: '0,0.5740051,0,-0.8188518',
          playerGaugeOxygen: 280.0,
          playerGaugeThirst: 96.3858642578125,
          playerGaugeHealth: 72.67363739013672,
          host: false,
          planetId: 'Toxicity',
          totalCraftedObjects: 1820,
          totalTerraTokenEarned: 9000,
          cameraView: 0,
          playerGaugeToxic: 0
        }]);
      });

      it('should report the fields writing the format of 2.103 dropped and defaulted', () => {
        // Act
        const result = mergeSaveSections(saveOf2103, saveOf2210, legacyMergeOptions);

        // Assert
        expect(result.warnings).toEqual([
          {code: 'merged-save-format', formatRelease: '2.004'},
          {code: 'merged-save-fields-dropped', section: 'terraformationLevels', fields: ['unitMagneticStabilizationLevel', 'specificUnlocks']},
          {code: 'merged-save-fields-dropped', section: 'players', fields: ['playerGaugeDamages']},
          {code: 'merged-save-fields-defaulted', section: 'players', fields: ['playerGaugeToxic']},
          {code: 'merged-save-content-newer-than-format', formatRelease: '2.004', contentRelease: '2.210'}
        ]);
      });
    });
  });

  describe('When one planet is carried by a save of each format', () => {
    const primeOf2103 = createTerraformationLevelEntry({planetId: 'Prime', unitOxygenLevel: 900.0});
    const primeOf2210 = createTerraformationLevelEntry({planetId: 'Prime', unitMagneticStabilizationLevel: 900.0, specificUnlocks: true}, '2.210');
    const saveOf2103 = createSaveSections({formatRelease: '2.004', terraformationLevels: [primeOf2103]});
    const saveOf2210 = createSaveSections({formatRelease: '2.210', terraformationLevels: [primeOf2210]});

    it('should keep the magnetic stabilization level and the specific unlocks the save of 2.210 carries', () => {
      // Act
      const result = mergeSaveSections(saveOf2103, saveOf2210, mergeOptions);

      // Assert
      expect(result.sections.terraformationLevels).toEqual([{
        planetId: 'Prime', unitOxygenLevel: 900.0, unitHeatLevel: 200.0, unitPressureLevel: 300.0, unitPlantsLevel: 400.0,
        unitInsectsLevel: 500.0, unitAnimalsLevel: 600.0, unitPurificationLevel: 700.0, unitMagneticStabilizationLevel: 900.0, specificUnlocks: true
      }]);
    });

    it('should leave the planet without the unit when the save of 2.210 says it has none', () => {
      // Arrange
      const unitNotOnPlanet = undefined;
      const primeWithoutTheUnit = createTerraformationLevelEntry({planetId: 'Prime', unitMagneticStabilizationLevel: unitNotOnPlanet}, '2.210');
      const saveOf2210WithoutTheUnit = createSaveSections({formatRelease: '2.210', terraformationLevels: [primeWithoutTheUnit]});

      // Act
      const result = mergeSaveSections(saveOf2103, saveOf2210WithoutTheUnit, mergeOptions);

      // Assert
      expect(result.sections.terraformationLevels[0]?.unitMagneticStabilizationLevel).toBeUndefined();
    });
  });

  describe('When the save whose format is written carries no player', () => {
    it('should still write the players of the other save in that format', () => {
      // Arrange
      const saveOf2103 = createSaveSections({formatRelease: '2.004', players: [createPlayerEntry({id: '76561190000000001', name: 'Nikowa', host: true})]});
      const saveOf2210WithoutPlayer = createSaveSections({formatRelease: '2.210'});

      // Act
      const result = mergeSaveSections(saveOf2103, saveOf2210WithoutPlayer, mergeOptions);

      // Assert
      expect(result.sections.players.fromSaveA).toStrictEqual([{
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
        totalTerraTokenEarned: 9000,
        playerGaugeDamages: 0
      }]);
    });
  });

  describe('When a save of 1.618 is merged with a save of 2.004, both carrying levels and players', () => {
    it('should report no field dropped nor defaulted, neither format carrying the fields of 2.210', () => {
      // Arrange
      const saveOf1618 = createSaveSections({formatRelease: '1.618', terraformationLevels: [createTerraformationLevelEntry({planetId: 'Prime'})], players: [createPlayerEntry({host: true})]});
      const saveOf2004 = createSaveSections({formatRelease: '2.004', terraformationLevels: [createTerraformationLevelEntry({planetId: 'Prime'})], players: [createPlayerEntry({id: '76561190000000007', name: 'Sakia', host: false})]});

      // Act
      const result = mergeSaveSections(saveOf1618, saveOf2004, mergeOptions);

      // Assert
      expect(result.warnings).toEqual([{code: 'merged-save-format', formatRelease: '2.004'}]);
    });
  });

  describe('When two saves of one format are merged', () => {
    it('should keep the fields of a level only one save carries in the order it was read with', () => {
      // Arrange
      const levelReadOutOfTheGameOrder: TerraformationLevelEntry = {
        unitPurificationLevel: 700.0,
        unitAnimalsLevel: 600.0,
        planetId: 'Aqualis',
        unitOxygenLevel: 100.0,
        unitHeatLevel: 200.0,
        unitPressureLevel: 300.0,
        unitPlantsLevel: 400.0,
        unitInsectsLevel: 500.0
      };
      const saveA = createSaveSections({terraformationLevels: [createTerraformationLevelEntry({planetId: 'Prime'})]});
      const saveB = createSaveSections({terraformationLevels: [levelReadOutOfTheGameOrder]});

      // Act
      const result = mergeSaveSections(saveA, saveB, mergeOptions);

      // Assert
      expect(Object.keys(result.sections.terraformationLevels[1] ?? {})).toEqual([
        'unitPurificationLevel', 'unitAnimalsLevel', 'planetId', 'unitOxygenLevel', 'unitHeatLevel', 'unitPressureLevel', 'unitPlantsLevel',
        'unitInsectsLevel'
      ]);
    });
  });

  describe('When two saves of 2.210 are merged', () => {
    const saveA = createSaveSections({formatRelease: '2.210', terraformationLevels: [createTerraformationLevelEntry({planetId: 'Prime'}, '2.210')], players: [createPlayerEntry({}, '2.210')]});
    const saveB = createSaveSections({formatRelease: '2.210', terraformationLevels: [createTerraformationLevelEntry({planetId: 'Prime', specificUnlocks: true}, '2.210')], players: [createPlayerEntry({id: '76561190000000007', name: 'Sakia', host: false}, '2.210')]});

    it('should keep the fields of 2.210 on the levels', () => {
      // Act
      const result = mergeSaveSections(saveA, saveB, mergeOptions);

      // Assert
      expect(result.sections.terraformationLevels).toStrictEqual([{
        planetId: 'Prime', unitOxygenLevel: 100.0, unitHeatLevel: 200.0, unitPressureLevel: 300.0, unitPlantsLevel: 400.0,
        unitInsectsLevel: 500.0, unitAnimalsLevel: 600.0, unitPurificationLevel: 700.0, unitMagneticStabilizationLevel: 800.0, specificUnlocks: true
      }]);
    });

    it('should keep the damages gauge of the players', () => {
      // Act
      const result = mergeSaveSections(saveA, saveB, mergeOptions);

      // Assert
      expect(result.sections.players.fromSaveA[0]?.playerGaugeDamages).toBe(0.0);
    });

    it('should report nothing', () => {
      // Act
      const result = mergeSaveSections(saveA, saveB, mergeOptions);

      // Assert
      expect(result.warnings).toEqual([]);
    });
  });

  describe('When a save carries a format no game release names', () => {
    it('should refuse to merge it', () => {
      // Arrange
      const saveOfAnUnknownFormat = createSaveSections({formatRelease: '9.999'});

      // Act
      const merge = () => mergeSaveSections(saveOfAnUnknownFormat, currentSaveSections, mergeOptions);

      // Assert
      expect(merge).toThrow(NoGameReleaseOfFormatReleaseError);
    });
  });
});
