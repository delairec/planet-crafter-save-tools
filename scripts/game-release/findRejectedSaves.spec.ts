import {describe, expect, it} from 'bun:test';
import {createFakeSaveContent} from '../../packages/core-mapping/src/save/infrastructure/wireFormat/testing/createFakeSaveContent.js';
import {createPlayer, createSaveConfiguration, createTerraformationLevel, createWorldObject} from '../../packages/core-mapping/src/save/infrastructure/wireFormat/testing/createSaveRecords.js';
import type {Finding} from './Finding.ts';
import {findRejectedSaves} from './findRejectedSaves.ts';

const PLAYER_WITH_AN_UNEXPECTED_FIELD = {...createPlayer({name: 'Salengor'}, '2.210'), Chileny: 987654};

describe('findRejectedSaves', () => {
  describe('When every save is valid', () => {
    it('should find nothing', async () => {
      // Arrange
      const saves = [createFakeSaveContent(), createFakeSaveContent({}, '2.210')];

      // Act
      const findings = await findRejectedSaves(saves);

      // Assert
      expect<Finding[]>(findings).toEqual([]);
    });
  });

  describe('When a save is rejected', () => {
    it('should find it by its release and its errors, without a name or a value it holds', async () => {
      // Arrange
      const saves = [createFakeSaveContent({
        players: [PLAYER_WITH_AN_UNEXPECTED_FIELD],
        worldObjects: [createWorldObject({text: 'Base of Sovagoz'}), {...createWorldObject(), id: 'Nikowa'}]
      }, '2.210')];

      // Act
      const findings = await findRejectedSaves(saves);

      // Assert
      expect<Finding[]>(findings).toEqual([{
        key: expect.stringMatching(/^rejected-saves\/2\.210\/[0-9a-f]{12}$/),
        description: '1 save(s) of release 2.210 rejected: players: an unexpected field; worldObjects/id: not of type integer'
      }]);
    });
  });

  describe('When several saves of one release are rejected for the same errors', () => {
    it('should make one finding of them, however many entries of each break the constraint', async () => {
      // Arrange
      const saves = [
        createFakeSaveContent({players: [PLAYER_WITH_AN_UNEXPECTED_FIELD]}, '2.210'),
        createFakeSaveContent({players: [createPlayer({}, '2.210'), PLAYER_WITH_AN_UNEXPECTED_FIELD, PLAYER_WITH_AN_UNEXPECTED_FIELD]}, '2.210')
      ];

      // Act
      const findings = await findRejectedSaves(saves);

      // Assert
      expect<Finding[]>(findings).toEqual([{
        key: expect.stringMatching(/^rejected-saves\/2\.210\/[0-9a-f]{12}$/),
        description: '2 save(s) of release 2.210 rejected: players: an unexpected field'
      }]);
    });
  });

  describe('When the same errors reject one save, then two in another order', () => {
    it('should keep the same key', async () => {
      // Arrange
      const save = createFakeSaveContent({
        players: [PLAYER_WITH_AN_UNEXPECTED_FIELD, {...createPlayer({}, '2.210'), cameraView: 'Sakia'}]
      }, '2.210');
      const saveInAnotherOrder = createFakeSaveContent({
        players: [{...createPlayer({}, '2.210'), cameraView: 'Anya'}, PLAYER_WITH_AN_UNEXPECTED_FIELD]
      }, '2.210');
      const [firstRunFinding] = await findRejectedSaves([save]);

      // Act
      const [secondRunFinding] = await findRejectedSaves([saveInAnotherOrder, save]);

      // Assert
      expect(secondRunFinding.key).toBe(firstRunFinding.key);
    });
  });

  describe('When the saves are rejected for different errors or belong to different releases', () => {
    it('should make a finding of each', async () => {
      // Arrange
      const saves = [
        createFakeSaveContent({players: [PLAYER_WITH_AN_UNEXPECTED_FIELD]}, '2.210'),
        createFakeSaveContent({terraformationLevels: [{...createTerraformationLevel({}, '2.210'), specificUnlocks: 'Sakia'}]}, '2.210'),
        createFakeSaveContent({
          players: [PLAYER_WITH_AN_UNEXPECTED_FIELD],
          saveConfiguration: createSaveConfiguration({version: '2.300'})
        }, '2.210')
      ];

      // Act
      const findings = await findRejectedSaves(saves);

      // Assert
      expect<Finding[]>(findings).toEqual([
        {
          key: expect.stringMatching(/^rejected-saves\/2\.210\/[0-9a-f]{12}$/),
          description: '1 save(s) of release 2.210 rejected: players: an unexpected field'
        },
        {
          key: expect.stringMatching(/^rejected-saves\/2\.210\/[0-9a-f]{12}$/),
          description: '1 save(s) of release 2.210 rejected: terraformationLevels/specificUnlocks: not of type boolean'
        },
        {
          key: expect.stringMatching(/^rejected-saves\/2\.300\/[0-9a-f]{12}$/),
          description: '1 save(s) of release 2.300 rejected: players: an unexpected field'
        }
      ]);
    });
  });

  describe('When a release adds a section to the save', () => {
    it('should still name the release', async () => {
      // Arrange
      const saves = [`${createFakeSaveContent({}, '2.210')}\n{}\n@\n{}\n@`];

      // Act
      const [finding] = await findRejectedSaves(saves);

      // Assert
      expect(finding.description).toBe('1 save(s) of release 2.210 rejected: the save holds 13 sections instead of 11 or 12');
    });
  });

  describe('When a save declares something else than a release', () => {
    it('should call its release unknown and leave out what it declares', async () => {
      // Arrange
      const saves = [createFakeSaveContent({
        players: [PLAYER_WITH_AN_UNEXPECTED_FIELD],
        saveConfiguration: createSaveConfiguration({version: 'Salengor'})
      }, '2.210')];

      // Act
      const findings = await findRejectedSaves(saves);

      // Assert
      expect<Finding[]>(findings).toEqual([{
        key: expect.stringMatching(/^rejected-saves\/unknown\/[0-9a-f]{12}$/),
        description: '1 save(s) of release unknown rejected: players: an unexpected field'
      }]);
    });
  });
});
