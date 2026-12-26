import {describe, expect, it} from 'bun:test';
import {GameReleaseDetectionError} from './GameReleaseDetectionError.ts';
import type {SaveFields} from './SaveFields.ts';
import {readSaveFields} from './readSaveFields.ts';

const EXPORTER = 'public static class Exporter\n{\n\tpublic static void SaveToJson(string _name, SavedWorld _world, List<SavedCrew> _crews)\n\t{\n\t}\n}';
const SAVED_WORLD = '[Serializable]\npublic class SavedWorld\n{\n\tpublic int credits;\n}';
const SAVED_CREW = '[Serializable]\npublic class SavedCrew\n{\n\tpublic string name;\n}';

describe('readSaveFields', () => {
  describe('When the game writes several types into a save', () => {
    it('should read the fields of each, and of no other type', () => {
      // Arrange
      const sources = ['[Serializable]\npublic class Shortcut\n{\n\tpublic int key;\n}', SAVED_CREW, EXPORTER, SAVED_WORLD];

      // Act
      const fields = readSaveFields(sources);

      // Assert
      expect<SaveFields>(fields).toEqual({SavedWorld: {credits: 'int'}, SavedCrew: {name: 'string'}});
    });
  });

  describe('When a saved type holds another serializable type of the game', () => {
    it.each([
      ['the type of a field', '[Serializable]\npublic class SavedWorld\n{\n\tpublic Weather weather;\n}', {weather: 'Weather'}],
      ['the items of a list', '[Serializable]\npublic class SavedWorld\n{\n\tpublic List<Weather> weathers;\n}', {weathers: 'List<Weather>'}],
      ['the items of an array', '[Serializable]\npublic class SavedWorld\n{\n\tpublic Weather[] weathers;\n}', {weathers: 'Weather[]'}],
      ['a type nested in another', '[Serializable]\npublic class SavedWorld\n{\n\tpublic Sky.Weather weather;\n}', {weather: 'Sky.Weather'}],
      ['the type it derives from', '[Serializable]\npublic class SavedWorld : Weather\n{\n\tpublic int credits;\n}', {credits: 'int'}]
    ])('should read the fields of %s', (_kind, savedWorld, savedWorldFields) => {
      // Arrange
      const sources = [EXPORTER, savedWorld, '[Serializable]\npublic class Weather\n{\n\tpublic float wind;\n}'];

      // Act
      const fields = readSaveFields(sources);

      // Assert
      expect<SaveFields>(fields).toEqual({SavedWorld: savedWorldFields, Weather: {wind: 'float'}});
    });
  });

  describe('When two saved types refer to each other', () => {
    it('should read each once', () => {
      // Arrange
      const sources = [
        EXPORTER,
        '[Serializable]\npublic class SavedWorld\n{\n\tpublic SavedCrew crew;\n}',
        '[Serializable]\npublic class SavedCrew\n{\n\tpublic SavedWorld world;\n}'
      ];

      // Act
      const fields = readSaveFields(sources);

      // Assert
      expect<SaveFields>(fields).toEqual({SavedWorld: {crew: 'SavedCrew'}, SavedCrew: {world: 'SavedWorld'}});
    });
  });

  describe('When a saved type declares no field', () => {
    it('should leave the type out', () => {
      // Arrange
      const sources = [EXPORTER, SAVED_WORLD, '[Serializable]\npublic class SavedCrew\n{\n}'];

      // Act
      const fields = readSaveFields(sources);

      // Assert
      expect<SaveFields>(fields).toEqual({SavedWorld: {credits: 'int'}});
    });
  });

  describe('When no save type is found', () => {
    it.each([
      ['no method writes a save', [SAVED_WORLD, SAVED_CREW]],
      ['the types the save method names are declared nowhere', [EXPORTER]]
    ])('should fail naming the cause: %s', (_cause, sources) => {
      // Act
      const readFields = () => readSaveFields(sources);

      // Assert
      expect(readFields).toThrow(new GameReleaseDetectionError('no type the game writes into a save was found in its assembly'));
    });
  });
});
