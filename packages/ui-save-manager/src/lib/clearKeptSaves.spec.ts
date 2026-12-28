import {describe, expect, it} from 'bun:test';
import {clearKeptSaves} from './clearKeptSaves';
import {type KeptSaves} from './KeptSave';

describe('clearKeptSaves', () => {
  describe('When the reader still wants saves to be stored', () => {
    it('should remove every kept save and be ready to keep the saves loaded next for the same delay', () => {
      // Arrange
      const savesKeptBefore: KeptSaves = {retentionDelayInDays: 30, saves: [
        {fileName: 'Survival-2.json', fileSize: 20, content: 'second', loadedAt: 2},
        {fileName: 'Survival-1.json', fileSize: 10, content: 'first', loadedAt: 1}
      ]};
      const isStorageStopped = false;

      // Act
      const keptSaves = clearKeptSaves(savesKeptBefore, isStorageStopped);

      // Assert
      expect<KeptSaves>(keptSaves).toEqual({retentionDelayInDays: 30, saves: []});
    });
  });

  describe('When the reader stops the storage of saves', () => {
    it('should remove every kept save and no longer keep the saves loaded next', () => {
      // Arrange
      const savesKeptBefore: KeptSaves = {retentionDelayInDays: 30, saves: [{fileName: 'Survival-1.json', fileSize: 10, content: 'first', loadedAt: 1}]};
      const isStorageStopped = true;

      // Act
      const keptSaves = clearKeptSaves(savesKeptBefore, isStorageStopped);

      // Assert
      expect<KeptSaves>(keptSaves).toBeUndefined();
    });
  });

  describe('When another tab of the browser stopped the storage already', () => {
    it('should not start keeping saves again', () => {
      // Arrange
      const savesNotKept = undefined;
      const isStorageStopped = false;

      // Act
      const keptSaves = clearKeptSaves(savesNotKept, isStorageStopped);

      // Assert
      expect<KeptSaves>(keptSaves).toBeUndefined();
    });
  });
});
