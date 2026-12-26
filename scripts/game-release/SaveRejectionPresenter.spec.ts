import {describe, expect, it} from 'bun:test';
import {SaveRejectionPresenter} from './SaveRejectionPresenter.ts';

describe('SaveRejectionPresenter', () => {
  describe('When the save is valid', () => {
    it('should hold no reason', () => {
      // Arrange
      const presenter = new SaveRejectionPresenter();

      // Act
      presenter.presentValidSaveFile();

      // Assert
      expect(presenter.reasons).toEqual([]);
    });
  });

  describe('When the save breaks constraints of its format', () => {
    it('should hold the description of each', () => {
      // Arrange
      const presenter = new SaveRejectionPresenter();

      // Act
      presenter.presentInvalidSaveFile({
        errors: [
          {code: 'missing-field', section: {name: 'players', index: 2}, entryIndex: 0, fieldPath: '', missingFieldName: 'host'},
          {code: 'invalid-json', section: {name: 'worldObjects', index: 3}, entryIndex: 0, line: '{"text":"Sakia"'}
        ],
        warnings: []
      });

      // Assert
      expect(presenter.reasons).toEqual(['players: the field host is missing', 'worldObjects: an entry is not valid JSON']);
    });
  });

  describe('When entries of the save cannot be decoded', () => {
    it('should hold the description of each', () => {
      // Arrange
      const presenter = new SaveRejectionPresenter();

      // Act
      presenter.presentSaveFileWithUnreadableLines({
        unreadableLines: [{code: 'undecodable-entry', section: {name: 'players', index: 2}, entryIndex: 0, line: '{"name":"Anya"}'}],
        warnings: []
      });

      // Assert
      expect(presenter.reasons).toEqual(['players: an entry cannot be decoded']);
    });
  });

  describe('When the save has no unique host', () => {
    it('should hold that reason', () => {
      // Arrange
      const presenter = new SaveRejectionPresenter();

      // Act
      presenter.presentSaveFileWithoutUniqueHost();

      // Assert
      expect(presenter.reasons).toEqual(['players: not exactly one host']);
    });
  });

  describe('When the file is not named as a save', () => {
    it('should hold that reason', () => {
      // Arrange
      const presenter = new SaveRejectionPresenter();

      // Act
      presenter.presentFileWithoutJsonExtension();

      // Assert
      expect(presenter.reasons).toEqual(['the file has no .json extension']);
    });
  });
});
