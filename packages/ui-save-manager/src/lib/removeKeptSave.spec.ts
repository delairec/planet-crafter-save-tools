import {describe, expect, it} from 'bun:test';
import {type KeptSaves} from './KeptSave';
import {removeKeptSave} from './removeKeptSave';

describe('removeKeptSave', () => {
  describe('When one of the kept saves is removed', () => {
    it('should leave the others, one of the same file name included', () => {
      // Arrange
      const savesKeptBefore: KeptSaves = {retentionDelayInDays: 30, saves: [
        {fileName: 'Survival-1.json', fileSize: 20, content: 'of Chileny', loadedAt: 3},
        {fileName: 'Survival-1.json', fileSize: 10, content: 'of Salengor', loadedAt: 2},
        {fileName: 'Survival-2.json', fileSize: 10, content: 'of Salengor', loadedAt: 1}
      ]};
      const removedSave = {fileName: 'Survival-1.json', fileSize: 10, content: 'of Salengor', loadedAt: 2};

      // Act
      const keptSaves = removeKeptSave(savesKeptBefore, removedSave);

      // Assert
      expect<KeptSaves>(keptSaves).toEqual({retentionDelayInDays: 30, saves: [
        {fileName: 'Survival-1.json', fileSize: 20, content: 'of Chileny', loadedAt: 3},
        {fileName: 'Survival-2.json', fileSize: 10, content: 'of Salengor', loadedAt: 1}
      ]});
    });
  });

  describe('When the last kept save is removed', () => {
    it('should still be ready to keep the saves loaded next', () => {
      // Arrange
      const savesKeptBefore: KeptSaves = {retentionDelayInDays: 30, saves: [{fileName: 'Survival-1.json', fileSize: 10, content: 'first', loadedAt: 1}]};
      const removedSave = {fileName: 'Survival-1.json', fileSize: 10, content: 'first', loadedAt: 1};

      // Act
      const keptSaves = removeKeptSave(savesKeptBefore, removedSave);

      // Assert
      expect<KeptSaves>(keptSaves).toEqual({retentionDelayInDays: 30, saves: []});
    });
  });

  describe('When saves are no longer kept', () => {
    it('should not start keeping them again', () => {
      // Arrange
      const savesNotKept = undefined;
      const removedSave = {fileName: 'Survival-1.json', fileSize: 10, content: 'first', loadedAt: 1};

      // Act
      const keptSaves = removeKeptSave(savesNotKept, removedSave);

      // Assert
      expect<KeptSaves>(keptSaves).toBeUndefined();
    });
  });
});
