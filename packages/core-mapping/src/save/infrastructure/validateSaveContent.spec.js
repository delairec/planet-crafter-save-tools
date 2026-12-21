import {describe, expect, it} from 'bun:test';
import {validateSaveContent} from './validateSaveContent.js';
import {VALIDATION_ISSUE_CODES} from '../domain/validation/validationIssueCodes.ts';
import {createFakeSaveString} from './wireFormat/testing/createFakeSaveString.js';
import {createFakeSaveContent, createFakeSaveContentOf2210, createLegacyFakeSaveContent} from './wireFormat/testing/createFakeSaveContent.js';
import {stringifyEntry} from './wireFormat/stringifyEntry.js';
import {replaceSaveSection} from './wireFormat/replaceSaveSection.js';
import {
  createEquipment,
  createGlobalMetadata,
  createInventory,
  createMailboxMessage,
  createPlayer,
  createPlayerOf2210,
  createSaveConfiguration,
  createStatistics,
  createTerraformationLevel,
  createTerraformationLevelOf2210,
  createTerrainLayer,
  createWorldObject
} from './wireFormat/testing/createSaveRecords.js';
import {
  GLOBAL_METADATA_SECTION_INDEX,
  INVENTORIES_SECTION_INDEX,
  LEGACY_TERRAIN_LAYERS_SECTION_INDEX,
  LEGACY_WORLD_EVENTS_SECTION_INDEX,
  MAILBOX_MESSAGES_SECTION_INDEX,
  PLAYERS_SECTION_INDEX,
  SAVE_CONFIGURATION_SECTION_INDEX,
  STATISTICS_SECTION_INDEX,
  TERRAFORMATION_LEVELS_SECTION_INDEX,
  WORLD_EVENTS_SECTION_INDEX,
  WORLD_OBJECTS_SECTION_INDEX
} from './wireFormat/sectionIndexes.js';

describe('validateSaveContent', () => {

  describe('When the save meets every rule', () => {
    it('should report the save as valid, with no error and no warning', () => {
      // Arrange
      const save = createFakeSaveContent();

      // Act
      const result = validateSaveContent(save);

      // Assert
      expect(result).toEqual({isValid: true, errors: [], warnings: [], declaredVersion: '2.004', carriedRelease: '2.004'});
    });
  });

  describe('When validating the overall save structure', () => {
    describe('When an entry breaks a schema rule', () => {
      it('should locate each error with its section and entry position', () => {
        // Arrange
        const save = createFakeSaveString({
          globalMetadata: {
            // @ts-expect-error intentionally invalid type to test validation
            terraTokens: 'not-a-number',
            allTimeTerraTokens: 200,
            unlockedGroups: 'BootsSpeed1',
            openedInstanceSeed: 0,
            openedInstanceTimeLeft: 0
          }
        });

        // Act
        const result = validateSaveContent(save);

        // Assert
        expect(result.isValid).toBe(false);
        expect(result.errors).toMatchObject([
          {code: VALIDATION_ISSUE_CODES.FIELD_OF_WRONG_TYPE, section: {name: 'globalMetadata', index: GLOBAL_METADATA_SECTION_INDEX}, entryIndex: 0}
        ]);
      });
    });
  });

  describe('When validating the global metadata section', () => {
    describe('When terraTokens is not an integer', () => {
      it('should reject the save', () => {
        // Arrange
        // @ts-expect-error intentionally invalid type to test validation
        const save = createFakeSaveString({globalMetadata: {...createGlobalMetadata(), terraTokens: 'abc'}});

        // Act
        const result = validateSaveContent(save);

        // Assert
        expect(result.isValid).toBe(false);
        expect(result.errors).toMatchObject([
          {code: VALIDATION_ISSUE_CODES.FIELD_OF_WRONG_TYPE, section: {name: 'globalMetadata', index: GLOBAL_METADATA_SECTION_INDEX}, entryIndex: 0}
        ]);
      });
    });

    describe('When the section carries no entry', () => {
      it('should reject the save, naming the global metadata section', () => {
        // Arrange
        const saveWithoutGlobalMetadata = replaceSaveSection(createFakeSaveContent(), GLOBAL_METADATA_SECTION_INDEX, () => '');

        // Act
        const result = validateSaveContent(saveWithoutGlobalMetadata);

        // Assert
        expect(result.errors).toEqual([
          {code: VALIDATION_ISSUE_CODES.TOO_FEW_SECTION_ENTRIES, section: {name: 'globalMetadata', index: GLOBAL_METADATA_SECTION_INDEX}, foundEntryCount: 0, minimumEntryCount: 1}
        ]);
      });
    });

    describe('When a required field is missing', () => {
      it('should reject the save', () => {
        // Arrange
        const {openedInstanceTimeLeft: _, ...metadataWithoutTimeLeft} = createGlobalMetadata();
        // @ts-expect-error intentionally missing required field to test validation
        const save = createFakeSaveString({globalMetadata: metadataWithoutTimeLeft});

        // Act
        const result = validateSaveContent(save);

        // Assert
        expect(result.isValid).toBe(false);
        expect(result.errors).toMatchObject([
          {code: VALIDATION_ISSUE_CODES.MISSING_FIELD, section: {name: 'globalMetadata', index: GLOBAL_METADATA_SECTION_INDEX}, entryIndex: 0}
        ]);
      });
    });

    describe('When the save was written by the Skeo update and carries logisticsPaused', () => {
      it('should accept the save', () => {
        // Arrange
        const save = createFakeSaveContent({globalMetadata: createGlobalMetadata({logisticsPaused: false})});

        // Act
        const result = validateSaveContent(save);

        // Assert
        expect(result).toEqual({isValid: true, errors: [], warnings: [], declaredVersion: '2.004', carriedRelease: '2.004'});
      });
    });

    describe('When logisticsPaused is not a boolean', () => {
      it('should reject the save', () => {
        // Arrange
        // @ts-expect-error intentionally invalid type to test validation
        const save = createFakeSaveString({globalMetadata: createGlobalMetadata({logisticsPaused: 'false'})});

        // Act
        const result = validateSaveContent(save);

        // Assert
        expect(result.isValid).toBe(false);
        expect(result.errors).toMatchObject([
          {code: VALIDATION_ISSUE_CODES.FIELD_OF_WRONG_TYPE, section: {name: 'globalMetadata', index: GLOBAL_METADATA_SECTION_INDEX}, entryIndex: 0}
        ]);
      });
    });
  });

  describe('When validating the terraformation levels section', () => {
    describe('When planetId is missing', () => {
      it('should reject the save', () => {
        // Arrange
        const {planetId: _, ...levelWithoutPlanetId} = createTerraformationLevel();
        const save = createFakeSaveContent({terraformationLevels: [levelWithoutPlanetId]});

        // Act
        const result = validateSaveContent(save);

        // Assert
        expect(result.isValid).toBe(false);
        expect(result.errors).toMatchObject([
          {code: VALIDATION_ISSUE_CODES.MISSING_FIELD, section: {name: 'terraformationLevels', index: TERRAFORMATION_LEVELS_SECTION_INDEX}, entryIndex: 0}
        ]);
      });
    });

    describe('When a level field is negative', () => {
      it('should reject the save', () => {
        // Arrange
        const save = createFakeSaveContent({
          terraformationLevels: [createTerraformationLevel({unitOxygenLevel: -1})]
        });

        // Act
        const result = validateSaveContent(save);

        // Assert
        expect(result.isValid).toBe(false);
        expect(result.errors).toMatchObject([
          {code: VALIDATION_ISSUE_CODES.VALUE_BELOW_MINIMUM, section: {name: 'terraformationLevels', index: TERRAFORMATION_LEVELS_SECTION_INDEX}, entryIndex: 0}
        ]);
      });
    });
  });

  describe('When validating the players section', () => {
    describe('When a required player field is missing', () => {
      it('should reject the save', () => {
        // Arrange
        const {host: _, ...playerWithoutHost} = createPlayer();
        const save = createFakeSaveContent({players: [playerWithoutHost]});

        // Act
        const result = validateSaveContent(save);

        // Assert
        expect(result.isValid).toBe(false);
        expect(result.errors).toContainEqual(expect.objectContaining(
          {code: VALIDATION_ISSUE_CODES.MISSING_FIELD, section: {name: 'players', index: PLAYERS_SECTION_INDEX}, entryIndex: 0}
        ));
      });
    });

    describe('When playerPosition has an invalid format', () => {
      it('should reject the save', () => {
        // Arrange
        const save = createFakeSaveContent({players: [createPlayer({playerPosition: 'bad-format'})]});

        // Act
        const result = validateSaveContent(save);

        // Assert
        expect(result.isValid).toBe(false);
        expect(result.errors).toMatchObject([
          {code: VALIDATION_ISSUE_CODES.VALUE_NOT_MATCHING_PATTERN, section: {name: 'players', index: PLAYERS_SECTION_INDEX}, entryIndex: 0}
        ]);
      });
    });

    describe('When playerGaugeOxygen is negative', () => {
      it('should reject the save', () => {
        // Arrange
        const save = createFakeSaveContent({players: [createPlayer({playerGaugeOxygen: -1})]});

        // Act
        const result = validateSaveContent(save);

        // Assert
        expect(result.isValid).toBe(false);
        expect(result.errors).toMatchObject([
          {code: VALIDATION_ISSUE_CODES.VALUE_BELOW_MINIMUM, section: {name: 'players', index: PLAYERS_SECTION_INDEX}, entryIndex: 0}
        ]);
      });
    });

    describe('When a player comes from an older save without cameraView, totalCraftedObjects and totalTerraTokenEarned', () => {
      it('should accept the save', () => {
        // Arrange
        const {cameraView: _cameraView, totalCraftedObjects: _totalCraftedObjects, totalTerraTokenEarned: _totalTerraTokenEarned, ...legacyPlayer} = createPlayer();
        const save = createFakeSaveContent({players: [legacyPlayer]});

        // Act
        const result = validateSaveContent(save);

        // Assert
        expect(result.isValid).toBe(true);
      });
    });
  });

  describe('When validating the world objects section', () => {
    describe('When a world object breaks a schema rule', () => {
      it('should reject the save, naming the world objects section and the position of the entry, and leave the readable entries around it silent', () => {
        // Arrange
        const {gId: _, ...worldObjectWithoutGameId} = createWorldObject({id: 58524136});
        const save = createFakeSaveContent({
          worldObjects: [
            createWorldObject({id: 79111656, gId: 'Phytoplankton3'}),
            worldObjectWithoutGameId,
            createWorldObject({id: 85274195, gId: 'Backpack4'})
          ]
        });

        // Act
        const result = validateSaveContent(save);

        // Assert
        expect(result.isValid).toBe(false);
        expect(result.errors).toMatchObject([
          {code: VALIDATION_ISSUE_CODES.MISSING_FIELD, section: {name: 'worldObjects', index: WORLD_OBJECTS_SECTION_INDEX}, entryIndex: 1}
        ]);
      });
    });

    describe.each([
      {description: 'the planet of a linked inventory without that inventory', worldObject: createWorldObject({id: 95585241, gId: 'EnergyGenerator1', liPlanet: 1}), missingProperty: 'liId'},
      {description: 'a position without its planet', worldObject: createWorldObject({id: 95585241, gId: 'EnergyGenerator1', pos: '0,0,0'}), missingProperty: 'planet'},
      {description: 'a terraformation contribution without the stage it contributes to', worldObject: createWorldObject({id: 95585241, gId: 'EnergyGenerator1', trtVal: 1}), missingProperty: 'trtInd'}
    ])('When a world object carries $description', ({worldObject, missingProperty}) => {
      it('should reject the save, naming the property it lacks', () => {
        // Arrange
        const save = createFakeSaveContent({worldObjects: [worldObject]});

        // Act
        const result = validateSaveContent(save);

        // Assert
        expect(result.isValid).toBe(false);
        expect(result.errors).toMatchObject([{
          code: VALIDATION_ISSUE_CODES.MISSING_DEPENDENT_FIELD,
          section: {name: 'worldObjects', index: WORLD_OBJECTS_SECTION_INDEX},
          entryIndex: 0,
          missingFieldName: missingProperty
        }]);
      });
    });
  });

  describe('When validating the inventories section', () => {
    describe('When size is missing', () => {
      it('should reject the save', () => {
        // Arrange
        const {size: _, ...inventoryWithoutSize} = createInventory();
        const save = createFakeSaveContent({inventories: [inventoryWithoutSize, createEquipment()]});

        // Act
        const result = validateSaveContent(save);

        // Assert
        expect(result.isValid).toBe(false);
        expect(result.errors).toMatchObject([
          {code: VALIDATION_ISSUE_CODES.MISSING_FIELD, section: {name: 'inventories', index: INVENTORIES_SECTION_INDEX}, entryIndex: 0}
        ]);
      });
    });

    describe('When size is negative', () => {
      it('should reject the save', () => {
        // Arrange
        const save = createFakeSaveContent({inventories: [createInventory({size: -1}), createEquipment()]});

        // Act
        const result = validateSaveContent(save);

        // Assert
        expect(result.isValid).toBe(false);
        expect(result.errors).toMatchObject([
          {code: VALIDATION_ISSUE_CODES.VALUE_BELOW_MINIMUM, section: {name: 'inventories', index: INVENTORIES_SECTION_INDEX}, entryIndex: 0}
        ]);
      });
    });
  });

  describe('When validating the statistics section', () => {
    describe('When craftedObjects is negative', () => {
      it('should reject the save', () => {
        // Arrange
        const save = createFakeSaveContent({statistics: createStatistics({craftedObjects: -5})});

        // Act
        const result = validateSaveContent(save);

        // Assert
        expect(result.isValid).toBe(false);
        expect(result.errors).toMatchObject([
          {code: VALIDATION_ISSUE_CODES.VALUE_BELOW_MINIMUM, section: {name: 'statistics', index: STATISTICS_SECTION_INDEX}, entryIndex: 0}
        ]);
      });
    });
  });

  describe('When validating the save configuration section', () => {
    describe('When saveDisplayName is missing', () => {
      it('should reject the save', () => {
        // Arrange
        const {saveDisplayName: _, ...configWithoutName} = createSaveConfiguration();
        const save = createFakeSaveContent({saveConfiguration: configWithoutName});

        // Act
        const result = validateSaveContent(save);

        // Assert
        expect(result.isValid).toBe(false);
        expect(result.errors).toMatchObject([
          {code: VALIDATION_ISSUE_CODES.MISSING_FIELD, section: {name: 'saveConfiguration', index: SAVE_CONFIGURATION_SECTION_INDEX}, entryIndex: 0}
        ]);
      });
    });

    describe('When modifierTerraformationPace is negative', () => {
      it('should reject the save', () => {
        // Arrange
        const save = createFakeSaveContent({
          saveConfiguration: createSaveConfiguration({modifierTerraformationPace: -1})
        });

        // Act
        const result = validateSaveContent(save);

        // Assert
        expect(result.isValid).toBe(false);
        expect(result.errors).toMatchObject([
          {code: VALIDATION_ISSUE_CODES.VALUE_BELOW_MINIMUM, section: {name: 'saveConfiguration', index: SAVE_CONFIGURATION_SECTION_INDEX}, entryIndex: 0}
        ]);
      });
    });
  });

  describe('When validating the world events section', () => {
    describe('When pos has an invalid format', () => {
      it('should reject the save', () => {
        // Arrange
        const save = createFakeSaveContent({worldEvents: [{planet: 110910045, seed: 42, pos: 'bad-pos'}]});

        // Act
        const result = validateSaveContent(save);

        // Assert
        expect(result.isValid).toBe(false);
        expect(result.errors).toMatchObject([
          {code: VALIDATION_ISSUE_CODES.VALUE_NOT_MATCHING_PATTERN, section: {name: 'worldEvents', index: WORLD_EVENTS_SECTION_INDEX}, entryIndex: 0}
        ]);
      });
    });
  });

  describe('When validating cross-section domain rules', () => {
    describe('When validating decimal notation for gauge and level values', () => {
      describe('When a gauge value is missing its decimal notation', () => {
        it('should reject the save', () => {
          // Arrange
          const saveWithBadFloat = createFakeSaveContent().replace('"playerGaugeOxygen":280.0', '"playerGaugeOxygen":280');

          // Act
          const result = validateSaveContent(saveWithBadFloat);

          // Assert
          expect(result.isValid).toBe(false);
          expect(result.errors).toEqual([{
            code: VALIDATION_ISSUE_CODES.FLOAT_SERIALIZATION,
            fieldName: 'playerGaugeOxygen',
            serializedValue: '280'
          }]);
        });
      });

      describe('When every gauge value carries its decimal notation', () => {
        it('should accept the save', () => {
          // Arrange
          const save = createFakeSaveContent();

          // Act
          const result = validateSaveContent(save);

          // Assert
          expect(result.isValid).toBe(true);
          expect(result.errors).toEqual([]);
        });
      });

      describe('When every gauge value is missing its decimal notation', () => {
        it('should reject the save reporting one error per gauge', () => {
          // Arrange
          const playerWithAllIntegerGauges = createPlayer({
            playerGaugeOxygen: 280,
            playerGaugeThirst: 100,
            playerGaugeHealth: 72,
            playerGaugeToxic: 0
          });
          const saveWithBadFloats = createFakeSaveString({
            globalMetadata: createGlobalMetadata(),
            terraformationLevels: [createTerraformationLevel()],
            players: [playerWithAllIntegerGauges],
            inventories: [createInventory(), createEquipment()],
            statistics: createStatistics(),
            saveConfiguration: createSaveConfiguration()
          }).replace(/"playerGaugeOxygen":280\.0/g, '"playerGaugeOxygen":280')
            .replace(/"playerGaugeThirst":100\.0/g, '"playerGaugeThirst":100')
            .replace(/"playerGaugeHealth":72\.0/g, '"playerGaugeHealth":72')
            .replace(/"playerGaugeToxic":0\.0/g, '"playerGaugeToxic":0');

          // Act
          const result = validateSaveContent(saveWithBadFloats);

          // Assert
          expect(result.isValid).toBe(false);
          expect(result.errors).toEqual([
            {
              code: VALIDATION_ISSUE_CODES.FLOAT_SERIALIZATION,
              fieldName: 'playerGaugeOxygen',
            serializedValue: '280'
            },
            {
              code: VALIDATION_ISSUE_CODES.FLOAT_SERIALIZATION,
              fieldName: 'playerGaugeThirst',
            serializedValue: '100'
            },
            {
              code: VALIDATION_ISSUE_CODES.FLOAT_SERIALIZATION,
              fieldName: 'playerGaugeHealth',
            serializedValue: '72'
            },
            {
              code: VALIDATION_ISSUE_CODES.FLOAT_SERIALIZATION,
              fieldName: 'playerGaugeToxic',
            serializedValue: '0'
            }
          ]);
        });
      });
    });

    describe('When the save designates no host or more than one', () => {
      it('should accept the save, the host count being a business rule and not a technical failure', () => {
        // Arrange
        const firstPlayer = createPlayer();
        const secondPlayer = createPlayer({
          id: '76561190000000030',
          name: 'Chileny',
          inventoryId: 3,
          equipmentId: 4,
          host: true
        });
        const save = createFakeSaveContent({
          players: [firstPlayer, secondPlayer],
          inventories: [createInventory(), createEquipment(), createInventory({id: 3, woIds: '', size: 20}), createEquipment({id: 4, woIds: '', size: 10})]
        });

        // Act
        const result = validateSaveContent(save);

        // Assert
        expect(result).toEqual({isValid: true, errors: [], warnings: [], declaredVersion: '2.004', carriedRelease: '2.004'});
      });
    });

    describe('When validating the consistent planetId rule', () => {
      describe('When two players are on different planets', () => {
        it('should accept the save', () => {
          // Arrange
          const firstPlayer = createPlayer();
          const playerOnOtherPlanet = createPlayer({
            id: '76561190000000030',
            name: 'Chileny',
            inventoryId: 3,
            equipmentId: 4,
            host: false,
            planetId: 'Prime'
          });
          const save = createFakeSaveContent({
            players: [firstPlayer, playerOnOtherPlanet],
            inventories: [createInventory(), createEquipment(), createInventory({id: 3, woIds: '', size: 20}), createEquipment({id: 4, woIds: '', size: 10})]
          });

          // Act
          const result = validateSaveContent(save);

          // Assert
          expect(result.isValid).toBe(true);
        });
      });
    });
  });

  describe('When the save carries the format of 1.618', () => {
    it('should accept the save, reporting only that it was written by 1.618 or earlier', () => {
      // Arrange
      const save = createLegacyFakeSaveContent();

      // Act
      const result = validateSaveContent(save);

      // Assert
      expect(result).toEqual({isValid: true, errors: [], warnings: [{code: 'legacy-save-format'}], declaredVersion: '1.618', carriedRelease: '1.618'});
    });

    describe('When a Terrain Layers entry lacks a property the game writes in every entry', () => {
      it('should reject the save, naming the Terrain Layers section at its legacy index', () => {
        // Arrange
        const {colorCustomLerp: _, ...terrainLayerWithoutCustomLerp} = createTerrainLayer();
        const save = createLegacyFakeSaveContent({terrainLayers: [terrainLayerWithoutCustomLerp]});

        // Act
        const result = validateSaveContent(save);

        // Assert
        expect(result.errors).toMatchObject([
          {code: VALIDATION_ISSUE_CODES.MISSING_FIELD, section: {name: 'terrainLayers', index: LEGACY_TERRAIN_LAYERS_SECTION_INDEX}, entryIndex: 0}
        ]);
      });
    });

    describe('When a Terrain Layers entry carries a property the game never writes', () => {
      it('should reject the save', () => {
        // Arrange
        const save = createLegacyFakeSaveContent({terrainLayers: [{...createTerrainLayer(), opacity: 1}]});

        // Act
        const result = validateSaveContent(save);

        // Assert
        expect(result.errors).toMatchObject([
          {code: VALIDATION_ISSUE_CODES.UNEXPECTED_FIELD, section: {name: 'terrainLayers', index: LEGACY_TERRAIN_LAYERS_SECTION_INDEX}, entryIndex: 0}
        ]);
      });
    });

    describe('When a Terrain Layers colour is not four numbers separated by dashes', () => {
      it('should reject the save', () => {
        // Arrange
        const save = createLegacyFakeSaveContent({terrainLayers: [createTerrainLayer({colorBase: '0.5-0.5-0.5'})]});

        // Act
        const result = validateSaveContent(save);

        // Assert
        expect(result.errors).toMatchObject([
          {code: VALIDATION_ISSUE_CODES.VALUE_NOT_MATCHING_PATTERN, section: {name: 'terrainLayers', index: LEGACY_TERRAIN_LAYERS_SECTION_INDEX}, entryIndex: 0}
        ]);
      });
    });

    describe('When a world event breaks its schema', () => {
      it('should reject the save, naming the world events section at its legacy index', () => {
        // Arrange
        const save = createLegacyFakeSaveContent({worldEvents: [{planet: 110910045, seed: 42, pos: 'bad-pos'}]});

        // Act
        const result = validateSaveContent(save);

        // Assert
        expect(result.errors).toMatchObject([
          {code: VALIDATION_ISSUE_CODES.VALUE_NOT_MATCHING_PATTERN, section: {name: 'worldEvents', index: LEGACY_WORLD_EVENTS_SECTION_INDEX}, entryIndex: 0}
        ]);
      });
    });

    describe('When the global metadata section carries no entry', () => {
      it('should reject the save, naming the global metadata section of that format', () => {
        // Arrange
        const sections = createLegacyFakeSaveContent().split('@');
        sections[GLOBAL_METADATA_SECTION_INDEX] = '';
        const saveWithoutGlobalMetadata = sections.join('@');

        // Act
        const result = validateSaveContent(saveWithoutGlobalMetadata);

        // Assert
        expect(result.errors).toEqual([
          {code: VALIDATION_ISSUE_CODES.TOO_FEW_SECTION_ENTRIES, section: {name: 'globalMetadata', index: GLOBAL_METADATA_SECTION_INDEX}, foundEntryCount: 0, minimumEntryCount: 1}
        ]);
      });
    });
  });

  describe('When a line of the save cannot be read as JSON', () => {
    describe('When the unreadable line is in the world objects section', () => {
      it('should reject the save, naming the world objects section and the position of the line', () => {
        // Arrange
        const readableWorldObject = createWorldObject({id: 101, gId: 'Backpack4'});
        const save = createFakeSaveString({worldObjects: [readableWorldObject]})
          .replace(stringifyEntry(readableWorldObject), '{not valid json');

        // Act
        const result = validateSaveContent(save);

        // Assert
        expect(result.isValid).toBe(false);
        expect(result.errors).toEqual([
          {code: VALIDATION_ISSUE_CODES.INVALID_JSON, section: {name: 'worldObjects', index: WORLD_OBJECTS_SECTION_INDEX}, entryIndex: 0, line: '{not valid json'}
        ]);
      });
    });

    describe('When the unreadable line is surrounded by readable ones', () => {
      it('should reject the save and report only the line it could not read', () => {
        // Arrange
        const unreadableMailboxMessage = createMailboxMessage({stringId: 'Message2', isRead: false});
        const save = createFakeSaveContent({
          mailboxes: [createMailboxMessage({stringId: 'Message1', isRead: true}), unreadableMailboxMessage, createMailboxMessage({stringId: 'Message3', isRead: false})]
        }).replace(JSON.stringify(unreadableMailboxMessage), '{not valid json');

        // Act
        const result = validateSaveContent(save);

        // Assert
        expect(result.isValid).toBe(false);
        expect(result.errors).toEqual([
          {code: VALIDATION_ISSUE_CODES.INVALID_JSON, section: {name: 'mailboxMessages', index: MAILBOX_MESSAGES_SECTION_INDEX}, entryIndex: 1, line: '{not valid json'}
        ]);
      });
    });
  });

  describe('When the section count does not match any supported format', () => {
    it('should report an error', () => {
      // Arrange
      const save = 'This is not @ a valid save string';

      // Act
      const result = validateSaveContent(save);

      // Assert
      expect(result.isValid).toBe(false);
      expect(result.errors).toEqual([
        {code: VALIDATION_ISSUE_CODES.UNEXPECTED_SECTION_COUNT, foundSectionCount: 2, expectedSectionCounts: [11, 12]}
      ]);
    });
  });
  describe('When the save carries the format of 2.210', () => {
    it('should report the save as valid, with no error and no warning', () => {
      // Arrange
      const save = createFakeSaveContentOf2210();

      // Act
      const result = validateSaveContent(save);

      // Assert
      expect(result).toMatchObject({isValid: true, errors: [], warnings: []});
    });

    it('should accept a unit the planet does not have, carried as float.MinValue', () => {
      // Arrange
      const save = createFakeSaveContentOf2210({
        terraformationLevels: [createTerraformationLevelOf2210({
          planetId: 'Prime',
          unitPurificationLevel: -3.4028234663852887e38,
          unitMagneticStabilizationLevel: -3.4028234663852887e38
        })]
      });

      // Act
      const result = validateSaveContent(save);

      // Assert
      expect(result).toMatchObject({isValid: true, errors: []});
    });

    it('should reject a player entry of the format of 2.103', () => {
      // Arrange
      const save = createFakeSaveContentOf2210({players: [createPlayer()]});

      // Act
      const result = validateSaveContent(save);

      // Assert
      expect(result.isValid).toBe(false);
    });

    it('should reject a terraformation level of the format of 2.103 beside one of 2.210', () => {
      // Arrange
      const save = createFakeSaveContentOf2210({
        terraformationLevels: [createTerraformationLevelOf2210(), createTerraformationLevel({planetId: 'Prime'})]
      });

      // Act
      const result = validateSaveContent(save);

      // Assert
      expect(result.isValid).toBe(false);
    });
  });

  describe('When the save carries the format of 2.103 with a player entry of 2.210', () => {
    it('should reject the save', () => {
      // Arrange
      const save = createFakeSaveContent({players: [createPlayerOf2210()]});

      // Act
      const result = validateSaveContent(save);

      // Assert
      expect(result.isValid).toBe(false);
    });
  });
});
