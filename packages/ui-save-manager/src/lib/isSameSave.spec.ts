import {describe, expect, it} from 'bun:test';
import {isSameSave} from './isSameSave';

describe('isSameSave', () => {
  describe('When two saves are compared', () => {
    it.each([
      {comparison: 'the same file name and content', otherSave: {fileName: 'Survival-1.json', content: 'first'}, isSame: true},
      {comparison: 'another content', otherSave: {fileName: 'Survival-1.json', content: 'second'}, isSame: false},
      {comparison: 'another file name', otherSave: {fileName: 'Survival-2.json', content: 'first'}, isSame: false}
    ])('should take $comparison for the same save: $isSame', ({otherSave, isSame}) => {
      // Arrange
      const save = {fileName: 'Survival-1.json', content: 'first'};

      // Act
      const areTheSame = isSameSave(save, otherSave);

      // Assert
      expect(areTheSame).toBe(isSame);
    });
  });
});
