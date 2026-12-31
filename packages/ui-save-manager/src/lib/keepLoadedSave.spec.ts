import {describe, expect, it} from 'bun:test';
import {type KeptSaves} from './KeptSave';
import {keepLoadedSave} from './keepLoadedSave';

describe('keepLoadedSave', () => {
  describe('When saves are not kept', () => {
    it('should keep nothing', () => {
      // Arrange
      const savesNotKept = undefined;
      const loadedSave = {fileName: 'Survival-1.json', fileSize: 10, content: 'first', loadedAt: 1};

      // Act
      const keptSaves = keepLoadedSave(savesNotKept, loadedSave);

      // Assert
      expect<KeptSaves>(keptSaves).toBeUndefined();
    });
  });

  describe('When another save is loaded', () => {
    it('should place it above the saves kept before', () => {
      // Arrange
      const savesKeptBefore: KeptSaves = {retentionDelayInDays: 30, saves: [{fileName: 'Survival-1.json', fileSize: 10, content: 'first', loadedAt: 1}]};
      const loadedSave = {fileName: 'Survival-2.json', fileSize: 20, content: 'second', loadedAt: 2};

      // Act
      const keptSaves = keepLoadedSave(savesKeptBefore, loadedSave);

      // Assert
      expect<KeptSaves>(keptSaves).toEqual({retentionDelayInDays: 30, saves: [
        {fileName: 'Survival-2.json', fileSize: 20, content: 'second', loadedAt: 2},
        {fileName: 'Survival-1.json', fileSize: 10, content: 'first', loadedAt: 1}
      ]});
    });
  });

  describe('When the loaded save carries its validation warnings', () => {
    it('should keep the save without them', () => {
      // Arrange
      const noSaveKeptBefore: KeptSaves = {retentionDelayInDays: 30, saves: []};
      const loadedSave = {fileName: 'Survival-1.json', fileSize: 10, content: 'first', loadedAt: 1, warnings: ['legacy format']};

      // Act
      const keptSaves = keepLoadedSave(noSaveKeptBefore, loadedSave);

      // Assert
      expect<KeptSaves>(keptSaves).toEqual({retentionDelayInDays: 30, saves: [{fileName: 'Survival-1.json', fileSize: 10, content: 'first', loadedAt: 1}]});
    });
  });

  describe('When a sixth save is loaded', () => {
    it('should drop the oldest', () => {
      // Arrange
      const fiveSavesKeptBefore: KeptSaves = {retentionDelayInDays: 30, saves: [
        {fileName: 'Survival-5.json', fileSize: 10, content: 'fifth', loadedAt: 5},
        {fileName: 'Survival-4.json', fileSize: 10, content: 'fourth', loadedAt: 4},
        {fileName: 'Survival-3.json', fileSize: 10, content: 'third', loadedAt: 3},
        {fileName: 'Survival-2.json', fileSize: 10, content: 'second', loadedAt: 2},
        {fileName: 'Survival-1.json', fileSize: 10, content: 'first', loadedAt: 1}
      ]};
      const loadedSave = {fileName: 'Survival-6.json', fileSize: 10, content: 'sixth', loadedAt: 6};

      // Act
      const keptSaves = keepLoadedSave(fiveSavesKeptBefore, loadedSave);

      // Assert
      expect<KeptSaves>(keptSaves).toEqual({retentionDelayInDays: 30, saves: [
        {fileName: 'Survival-6.json', fileSize: 10, content: 'sixth', loadedAt: 6},
        {fileName: 'Survival-5.json', fileSize: 10, content: 'fifth', loadedAt: 5},
        {fileName: 'Survival-4.json', fileSize: 10, content: 'fourth', loadedAt: 4},
        {fileName: 'Survival-3.json', fileSize: 10, content: 'third', loadedAt: 3},
        {fileName: 'Survival-2.json', fileSize: 10, content: 'second', loadedAt: 2}
      ]});
    });
  });

  describe('When a kept save is loaded again', () => {
    it('should move it to the top at its new load date instead of giving it a second place', () => {
      // Arrange
      const savesKeptBefore: KeptSaves = {retentionDelayInDays: 30, saves: [
        {fileName: 'Survival-2.json', fileSize: 20, content: 'second', loadedAt: 2},
        {fileName: 'Survival-1.json', fileSize: 10, content: 'first', loadedAt: 1}
      ]};
      const loadedSave = {fileName: 'Survival-1.json', fileSize: 10, content: 'first', loadedAt: 3};

      // Act
      const keptSaves = keepLoadedSave(savesKeptBefore, loadedSave);

      // Assert
      expect<KeptSaves>(keptSaves).toEqual({retentionDelayInDays: 30, saves: [
        {fileName: 'Survival-1.json', fileSize: 10, content: 'first', loadedAt: 3},
        {fileName: 'Survival-2.json', fileSize: 20, content: 'second', loadedAt: 2}
      ]});
    });
  });

  describe('When the loaded save has the file name of a kept save and another content', () => {
    it('should keep both', () => {
      // Arrange
      const savesKeptBefore: KeptSaves = {retentionDelayInDays: 30, saves: [{fileName: 'Survival-1.json', fileSize: 10, content: 'of Salengor', loadedAt: 1}]};
      const loadedSave = {fileName: 'Survival-1.json', fileSize: 20, content: 'of Chileny', loadedAt: 2};

      // Act
      const keptSaves = keepLoadedSave(savesKeptBefore, loadedSave);

      // Assert
      expect<KeptSaves>(keptSaves).toEqual({retentionDelayInDays: 30, saves: [
        {fileName: 'Survival-1.json', fileSize: 20, content: 'of Chileny', loadedAt: 2},
        {fileName: 'Survival-1.json', fileSize: 10, content: 'of Salengor', loadedAt: 1}
      ]});
    });
  });

  describe('When the loaded save has the content of a kept save and another file name', () => {
    it('should keep both', () => {
      // Arrange
      const savesKeptBefore: KeptSaves = {retentionDelayInDays: 30, saves: [{fileName: 'Survival-1.json', fileSize: 10, content: 'first', loadedAt: 1}]};
      const loadedSave = {fileName: 'Backup-1.json', fileSize: 10, content: 'first', loadedAt: 2};

      // Act
      const keptSaves = keepLoadedSave(savesKeptBefore, loadedSave);

      // Assert
      expect<KeptSaves>(keptSaves).toEqual({retentionDelayInDays: 30, saves: [
        {fileName: 'Backup-1.json', fileSize: 10, content: 'first', loadedAt: 2},
        {fileName: 'Survival-1.json', fileSize: 10, content: 'first', loadedAt: 1}
      ]});
    });
  });
});
