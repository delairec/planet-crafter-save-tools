import {describe, expect, it} from 'bun:test';
import {parseSerializableTypes, type SerializableType} from './parseSerializableTypes.ts';

describe('parseSerializableTypes', () => {
  describe('When a type is marked serializable', () => {
    it('should read its public fields with their types', () => {
      // Arrange
      const source = [
        'using System;',
        '',
        'namespace Colony;',
        '',
        '[Serializable]',
        'public class SavedCrew',
        '{',
        '\tpublic ulong id;',
        '',
        '\tpublic List<SavedTool> tools = new List<SavedTool>();',
        '',
        '\tpublic Dictionary<int, string> labels;',
        '',
        '\tpublic Colony.Mood mood = Colony.Mood.Calm;',
        '}'
      ].join('\n');

      // Act
      const types = parseSerializableTypes(source);

      // Assert
      expect<SerializableType[]>(types).toEqual([{
        name: 'SavedCrew',
        baseTypes: [],
        fields: {id: 'ulong', tools: 'List<SavedTool>', labels: 'Dictionary<int, string>', mood: 'Colony.Mood'}
      }]);
    });

    it.each([
      ['a private field', '\tprivate int hidden;'],
      ['a static field', '\tpublic static int hidden;'],
      ['a constant', '\tpublic const int hidden = 3;'],
      ['a read-only field', '\tpublic readonly int hidden;'],
      ['an event', '\tpublic event Action hidden;'],
      ['a property', '\tpublic int hidden { get; set; }'],
      ['an abstract method', '\tpublic abstract int hidden();'],
      ['a field marked as not serialized', '\t[NonSerialized]\n\tpublic int hidden;'],
      ['a local variable of a method', '\tpublic void Count()\n\t{\n\t\tint hidden = 3;\n\t}']
    ])('should leave out %s', (_kind, member) => {
      // Arrange
      const source = `[Serializable]\npublic class SavedCrew\n{\n\tpublic ulong id;\n\n${member}\n}`;

      // Act
      const types = parseSerializableTypes(source);

      // Assert
      expect<SerializableType[]>(types).toEqual([{name: 'SavedCrew', baseTypes: [], fields: {id: 'ulong'}}]);
    });

    it.each([
      ['a private field marked for serialization', '\t[SerializeField]\n\tprivate int shown;'],
      ['a public field carrying another attribute', '\t[HideInInspector]\n\tpublic int shown;'],
      ['a public field following a field marked as not serialized', '\t[NonSerialized]\n\tpublic int hidden;\n\n\tpublic int shown;']
    ])('should keep %s', (_kind, member) => {
      // Arrange
      const source = `[Serializable]\npublic class SavedCrew\n{\n${member}\n}`;

      // Act
      const types = parseSerializableTypes(source);

      // Assert
      expect<SerializableType[]>(types).toEqual([{name: 'SavedCrew', baseTypes: [], fields: {shown: 'int'}}]);
    });
  });

  describe('When a field is named as a keyword of the language', () => {
    it('should read it under the name written into the save', () => {
      // Arrange
      const source = '[Serializable]\npublic class SavedCrew\n{\n\tpublic int @event;\n}';

      // Act
      const types = parseSerializableTypes(source);

      // Assert
      expect<SerializableType[]>(types).toEqual([{name: 'SavedCrew', baseTypes: [], fields: {event: 'int'}}]);
    });
  });

  describe('When a serializable type carries another attribute and derives from other types', () => {
    it('should name the types it derives from', () => {
      // Arrange
      const source = '[Serializable]\n[CreateAssetMenu(fileName = "Crew", order = 0)]\npublic sealed class SavedCrew : SavedGroup, IComparable<SavedCrew>\n{\n\tpublic ulong id;\n}';

      // Act
      const types = parseSerializableTypes(source);

      // Assert
      expect<SerializableType[]>(types).toEqual([{
        name: 'SavedCrew',
        baseTypes: ['SavedGroup', 'IComparable<SavedCrew>'],
        fields: {id: 'ulong'}
      }]);
    });
  });

  describe('When a serializable structure is nested in a type that is not serializable', () => {
    it('should read the nested structure alone', () => {
      // Arrange
      const source = 'public class Workshop\n{\n\t[Serializable]\n\tpublic struct SavedTool\n\t{\n\t\tpublic int wear;\n\t}\n\n\tpublic int size;\n}';

      // Act
      const types = parseSerializableTypes(source);

      // Assert
      expect<SerializableType[]>(types).toEqual([{name: 'SavedTool', baseTypes: [], fields: {wear: 'int'}}]);
    });
  });

  describe('When a serializable type holds a nested one', () => {
    it('should keep the fields of each apart', () => {
      // Arrange
      const source = '[Serializable]\npublic class SavedCrew\n{\n\t[Serializable]\n\tpublic class SavedTool\n\t{\n\t\tpublic int wear;\n\t}\n\n\tpublic SavedTool tool;\n}';

      // Act
      const types = parseSerializableTypes(source);

      // Assert
      expect<SerializableType[]>(types).toEqual([
        {name: 'SavedCrew', baseTypes: [], fields: {tool: 'SavedTool'}},
        {name: 'SavedTool', baseTypes: [], fields: {wear: 'int'}}
      ]);
    });
  });

  describe('When a type is not marked serializable', () => {
    it('should read none', () => {
      // Arrange
      const source = 'public class Workshop\n{\n\tpublic int size;\n}';

      // Act
      const types = parseSerializableTypes(source);

      // Assert
      expect<SerializableType[]>(types).toEqual([]);
    });
  });
});
