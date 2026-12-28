import {describe, expect, it} from 'bun:test';
import {type KeptSaves} from './KeptSave';
import {startKeepingSaves} from './startKeepingSaves';

describe('startKeepingSaves', () => {
  describe('When no save is loaded', () => {
    it('should be ready to keep the saves loaded next for the delay chosen', () => {
      // Arrange
      const savesNotKept = undefined;
      const noLoadedSave = null;
      const retentionDelayInDays = 30;

      // Act
      const keptSaves = startKeepingSaves(savesNotKept, noLoadedSave, retentionDelayInDays);

      // Assert
      expect<KeptSaves>(keptSaves).toEqual({retentionDelayInDays: 30, saves: []});
    });
  });

  describe('When a save is loaded', () => {
    it('should keep it at the date it was loaded', () => {
      // Arrange
      const savesNotKept = undefined;
      const loadedSave = {fileName: 'Survival-1.json', fileSize: 10, content: 'first', loadedAt: 1};
      const retentionDelayInDays = 30;

      // Act
      const keptSaves = startKeepingSaves(savesNotKept, loadedSave, retentionDelayInDays);

      // Assert
      expect<KeptSaves>(keptSaves).toEqual({retentionDelayInDays: 30, saves: [{fileName: 'Survival-1.json', fileSize: 10, content: 'first', loadedAt: 1}]});
    });
  });

  describe('When another tab of the browser keeps saves already', () => {
    it('should leave the saves it kept in place, under the delay chosen last', () => {
      // Arrange
      const savesKeptByTheOtherTab: KeptSaves = {retentionDelayInDays: 30, saves: [{fileName: 'Survival-1.json', fileSize: 10, content: 'first', loadedAt: 1}]};
      const noLoadedSave = null;
      const retentionDelayInDays = 7;

      // Act
      const keptSaves = startKeepingSaves(savesKeptByTheOtherTab, noLoadedSave, retentionDelayInDays);

      // Assert
      expect<KeptSaves>(keptSaves).toEqual({retentionDelayInDays: 7, saves: [{fileName: 'Survival-1.json', fileSize: 10, content: 'first', loadedAt: 1}]});
    });
  });
});
