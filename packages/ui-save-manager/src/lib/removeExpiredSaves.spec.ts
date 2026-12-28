import {describe, expect, it} from 'bun:test';
import {type KeptSaves} from './KeptSave';
import {removeExpiredSaves} from './removeExpiredSaves';

describe('removeExpiredSaves', () => {
  describe('When a save was last loaded longer ago than a delay of 7 days', () => {
    it('should remove it and leave the others under the same delay', () => {
      // Arrange
      const savesKeptBefore: KeptSaves = {
        retentionDelayInDays: 7,
        saves: [
          {fileName: 'Survival-2.json', fileSize: 20, content: 'second', loadedAt: Date.parse('2026-12-27T14:00:00Z')},
          {fileName: 'Survival-1.json', fileSize: 10, content: 'first', loadedAt: Date.parse('2026-12-21T13:59:59Z')}
        ]
      };
      const currentTime = Date.parse('2026-12-28T14:00:00Z');

      // Act
      const keptSaves = removeExpiredSaves(savesKeptBefore, currentTime);

      // Assert
      expect<KeptSaves>(keptSaves).toEqual({
        retentionDelayInDays: 7,
        saves: [{fileName: 'Survival-2.json', fileSize: 20, content: 'second', loadedAt: Date.parse('2026-12-27T14:00:00Z')}]
      });
    });
  });

  describe('When a save was last loaded longer ago than a delay of 30 days', () => {
    it('should remove it and leave the one loaded within the 30 days', () => {
      // Arrange
      const savesKeptBefore: KeptSaves = {
        retentionDelayInDays: 30,
        saves: [
          {fileName: 'Survival-2.json', fileSize: 20, content: 'second', loadedAt: Date.parse('2026-12-01T14:00:00Z')},
          {fileName: 'Survival-1.json', fileSize: 10, content: 'first', loadedAt: Date.parse('2026-11-28T13:59:59Z')}
        ]
      };
      const currentTime = Date.parse('2026-12-28T14:00:00Z');

      // Act
      const keptSaves = removeExpiredSaves(savesKeptBefore, currentTime);

      // Assert
      expect<KeptSaves>(keptSaves).toEqual({
        retentionDelayInDays: 30,
        saves: [{fileName: 'Survival-2.json', fileSize: 20, content: 'second', loadedAt: Date.parse('2026-12-01T14:00:00Z')}]
      });
    });
  });

  describe('When a save was last loaded exactly one delay ago', () => {
    it('should still keep it', () => {
      // Arrange
      const savesKeptBefore: KeptSaves = {
        retentionDelayInDays: 7,
        saves: [{fileName: 'Survival-1.json', fileSize: 10, content: 'first', loadedAt: Date.parse('2026-12-21T14:00:00Z')}]
      };
      const currentTime = Date.parse('2026-12-28T14:00:00Z');

      // Act
      const keptSaves = removeExpiredSaves(savesKeptBefore, currentTime);

      // Assert
      expect<KeptSaves>(keptSaves).toEqual({
        retentionDelayInDays: 7,
        saves: [{fileName: 'Survival-1.json', fileSize: 10, content: 'first', loadedAt: Date.parse('2026-12-21T14:00:00Z')}]
      });
    });
  });

  describe('When saves are not kept', () => {
    it('should not start keeping them', () => {
      // Arrange
      const savesNotKept = undefined;
      const currentTime = Date.parse('2026-12-28T14:00:00Z');

      // Act
      const keptSaves = removeExpiredSaves(savesNotKept, currentTime);

      // Assert
      expect<KeptSaves>(keptSaves).toBeUndefined();
    });
  });
});
