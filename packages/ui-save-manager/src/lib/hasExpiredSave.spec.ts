import {describe, expect, it} from 'bun:test';
import {hasExpiredSave} from './hasExpiredSave';
import {type KeptSaves} from './KeptSave';

describe('hasExpiredSave', () => {
  describe('When one of the kept saves is past its delay', () => {
    it('should tell that a save has expired', () => {
      // Arrange
      const keptSaves: KeptSaves = {
        retentionDelayInDays: 7,
        saves: [
          {fileName: 'Survival-2.json', fileSize: 20, content: 'second', loadedAt: Date.parse('2026-12-27T14:00:00Z')},
          {fileName: 'Survival-1.json', fileSize: 10, content: 'first', loadedAt: Date.parse('2026-12-21T13:59:59Z')}
        ]
      };
      const currentTime = Date.parse('2026-12-28T14:00:00Z');

      // Act
      const hasExpired = hasExpiredSave(keptSaves, currentTime);

      // Assert
      expect(hasExpired).toBe(true);
    });
  });

  describe('When every kept save is within its delay', () => {
    it('should tell that none has expired', () => {
      // Arrange
      const keptSaves: KeptSaves = {
        retentionDelayInDays: 7,
        saves: [{fileName: 'Survival-1.json', fileSize: 10, content: 'first', loadedAt: Date.parse('2026-12-27T14:00:00Z')}]
      };
      const currentTime = Date.parse('2026-12-28T14:00:00Z');

      // Act
      const hasExpired = hasExpiredSave(keptSaves, currentTime);

      // Assert
      expect(hasExpired).toBe(false);
    });
  });

  describe('When saves are not kept', () => {
    it('should tell that none has expired', () => {
      // Arrange
      const savesNotKept = undefined;
      const currentTime = Date.parse('2026-12-28T14:00:00Z');

      // Act
      const hasExpired = hasExpiredSave(savesNotKept, currentTime);

      // Assert
      expect(hasExpired).toBe(false);
    });
  });
});
