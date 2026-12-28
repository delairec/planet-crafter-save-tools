import {describe, expect, it} from 'bun:test';
import {type KeptSaves} from './KeptSave';
import {startKeepingSaves} from './startKeepingSaves';

describe('startKeepingSaves', () => {
  describe('When no save is loaded', () => {
    it('should be ready to keep the saves loaded next', () => {
      // Arrange
      const savesNotKept = undefined;
      const noLoadedSave = null;

      // Act
      const keptSaves = startKeepingSaves(savesNotKept, noLoadedSave);

      // Assert
      expect<KeptSaves>(keptSaves).toEqual([]);
    });
  });

  describe('When a save is loaded', () => {
    it('should keep it at the date it was loaded', () => {
      // Arrange
      const savesNotKept = undefined;
      const loadedSave = {fileName: 'Survival-1.json', fileSize: 10, content: 'first', loadedAt: 1};

      // Act
      const keptSaves = startKeepingSaves(savesNotKept, loadedSave);

      // Assert
      expect<KeptSaves>(keptSaves).toEqual([{fileName: 'Survival-1.json', fileSize: 10, content: 'first', loadedAt: 1}]);
    });
  });

  describe('When another tab of the browser keeps saves already', () => {
    it('should leave the saves it kept in place', () => {
      // Arrange
      const savesKeptByTheOtherTab = [{fileName: 'Survival-1.json', fileSize: 10, content: 'first', loadedAt: 1}];
      const noLoadedSave = null;

      // Act
      const keptSaves = startKeepingSaves(savesKeptByTheOtherTab, noLoadedSave);

      // Assert
      expect<KeptSaves>(keptSaves).toEqual([{fileName: 'Survival-1.json', fileSize: 10, content: 'first', loadedAt: 1}]);
    });
  });
});
