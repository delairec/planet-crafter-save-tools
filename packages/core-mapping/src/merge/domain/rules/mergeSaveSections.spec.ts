import {describe, expect, it} from 'bun:test';
import {mergeSaveSections} from './mergeSaveSections';
import {
  createPlayerEntry,
  createPlayerEntryOf2210,
  createSaveConfigurationEntry,
  createTerraformationLevelEntry,
  createTerraformationLevelEntryOf2210,
  createTerrainLayerEntry
} from '../../../save/testing/createSaveEntries';
import {createSaveSections} from '../../../save/testing/createSaveSections';
import {InventoryEntry} from '../../../save/domain/save/InventoryEntry';
import {WorldObjectEntry} from '../../../save/domain/save/WorldObjectEntry';

describe('Merge saves', () => {
  const mergeOptions = {saveDisplayName: 'SAVE_NAME', preferLegacyFormat: false};
  const legacyMergeOptions = {saveDisplayName: 'SAVE_NAME', preferLegacyFormat: true};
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
    const levelOf2210 = createTerraformationLevelEntryOf2210({planetId: 'Aqualis', specificUnlocks: true});
    const playerOf2210 = createPlayerEntryOf2210({id: '76561190000000007', name: 'Sakia', host: false, inventoryId: 50, equipmentId: 51});
    const saveOf2103 = createSaveSections({formatRelease: '2.004', terraformationLevels: [levelOf2103], players: [playerOf2103]});
    const saveOf2210 = createSaveSections({formatRelease: '2.210', terraformationLevels: [levelOf2210], players: [playerOf2210]});

    it('should write the levels of the save of 2.103 in the format of 2.210, the fields they lack at the values the game starts them at', () => {
      // Act
      const result = mergeSaveSections(saveOf2103, saveOf2210, mergeOptions);

      // Assert
      expect(result.sections.terraformationLevels).toEqual([
        createTerraformationLevelEntryOf2210({planetId: 'Prime', unitMagneticStabilizationLevel: 0, specificUnlocks: false}),
        levelOf2210
      ]);
    });

    it('should write the players of the save of 2.103 with the damages gauge in place of the toxicity gauge', () => {
      // Act
      const result = mergeSaveSections(saveOf2103, saveOf2210, mergeOptions);

      // Assert
      expect(Object.keys(result.sections.players.fromSaveA[0] ?? {})).toEqual([
        'id', 'name', 'inventoryId', 'equipmentId', 'playerPosition', 'playerRotation', 'playerGaugeOxygen', 'playerGaugeThirst',
        'playerGaugeHealth', 'playerGaugeDamages', 'host', 'planetId', 'totalCraftedObjects', 'totalTerraTokenEarned', 'cameraView'
      ]);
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
      it('should write the levels and the players of the save of 2.210 in the format of 2.103', () => {
        // Act
        const result = mergeSaveSections(saveOf2103, saveOf2210, legacyMergeOptions);

        // Assert
        expect([result.sections.terraformationLevels[1], result.sections.players.fromSaveB[0]]).toEqual([
          createTerraformationLevelEntry({planetId: 'Aqualis'}),
          createPlayerEntry({id: '76561190000000007', name: 'Sakia', host: false, inventoryId: 50, equipmentId: 51, playerGaugeToxic: 0})
        ]);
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

  describe('When two saves of 2.210 are merged', () => {
    it('should keep the fields of 2.210 and report nothing', () => {
      // Arrange
      const saveA = createSaveSections({formatRelease: '2.210', terraformationLevels: [createTerraformationLevelEntryOf2210({planetId: 'Prime'})], players: [createPlayerEntryOf2210()]});
      const saveB = createSaveSections({formatRelease: '2.210', terraformationLevels: [createTerraformationLevelEntryOf2210({planetId: 'Prime', specificUnlocks: true})], players: [createPlayerEntryOf2210()]});

      // Act
      const result = mergeSaveSections(saveA, saveB, mergeOptions);

      // Assert
      expect([result.sections.terraformationLevels, result.sections.players.fromSaveA, result.warnings]).toEqual([
        [createTerraformationLevelEntryOf2210({planetId: 'Prime', specificUnlocks: true})],
        [createPlayerEntryOf2210()],
        []
      ]);
    });
  });
});
