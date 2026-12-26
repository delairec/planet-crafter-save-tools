import {describe, expect, it} from 'bun:test';
import type {Finding} from './Finding.ts';
import {compareSaveFields} from './compareSaveFields.ts';

describe('compareSaveFields', () => {
  describe('When the installed game declares the versioned fields', () => {
    it('should find nothing, whatever their order', () => {
      // Arrange
      const versioned = {SavedWorld: {credits: 'int', seed: 'uint'}, SavedCrew: {name: 'string'}};
      const installed = {SavedCrew: {name: 'string'}, SavedWorld: {seed: 'uint', credits: 'int'}};

      // Act
      const findings = compareSaveFields({versioned, installed});

      // Assert
      expect<Finding[]>(findings).toEqual([]);
    });
  });

  describe('When a type gains a field', () => {
    it('should find the added field', () => {
      // Arrange
      const versioned = {SavedWorld: {credits: 'int'}};
      const installed = {SavedWorld: {credits: 'int', labels: 'Dictionary<int, string>'}};

      // Act
      const findings = compareSaveFields({versioned, installed});

      // Assert
      expect<Finding[]>(findings).toEqual([{
        key: 'save-field-added/SavedWorld.labels/Dictionary<int,string>',
        description: 'SavedWorld gains the field labels of type Dictionary<int, string>'
      }]);
    });
  });

  describe('When a type loses a field', () => {
    it('should find the removed field', () => {
      // Arrange
      const versioned = {SavedWorld: {credits: 'int', seed: 'uint'}};
      const installed = {SavedWorld: {credits: 'int'}};

      // Act
      const findings = compareSaveFields({versioned, installed});

      // Assert
      expect<Finding[]>(findings).toEqual([{
        key: 'save-field-removed/SavedWorld.seed',
        description: 'SavedWorld loses the field seed of type uint'
      }]);
    });
  });

  describe('When a field changes type', () => {
    it('should find the retyped field', () => {
      // Arrange
      const versioned = {SavedWorld: {credits: 'int'}};
      const installed = {SavedWorld: {credits: 'ulong'}};

      // Act
      const findings = compareSaveFields({versioned, installed});

      // Assert
      expect<Finding[]>(findings).toEqual([{
        key: 'save-field-retyped/SavedWorld.credits/ulong',
        description: 'the field credits of SavedWorld goes from type int to type ulong'
      }]);
    });
  });

  describe('When a whole type replaces another', () => {
    it('should find every field of both', () => {
      // Arrange
      const versioned = {SavedCrew: {name: 'string'}};
      const installed = {SavedTeam: {name: 'string'}};

      // Act
      const findings = compareSaveFields({versioned, installed});

      // Assert
      expect<Finding[]>(findings).toEqual([
        {key: 'save-field-added/SavedTeam.name/string', description: 'SavedTeam gains the field name of type string'},
        {key: 'save-field-removed/SavedCrew.name', description: 'SavedCrew loses the field name of type string'}
      ]);
    });
  });

  describe('When a type gains a field named as a member every object inherits', () => {
    it('should find the added field', () => {
      // Arrange
      const versioned = {SavedWorld: {credits: 'int'}};
      const installed = {SavedWorld: {credits: 'int', constructor: 'string'}};

      // Act
      const findings = compareSaveFields({versioned, installed});

      // Assert
      expect<Finding[]>(findings).toEqual([{
        key: 'save-field-added/SavedWorld.constructor/string',
        description: 'SavedWorld gains the field constructor of type string'
      }]);
    });
  });
});
