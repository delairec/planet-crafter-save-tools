import {describe, expect, it} from 'bun:test';
import {formatLoadDate} from './formatLoadDate';

describe('formatLoadDate', () => {
  describe('When a save was loaded', () => {
    it('should give the day and the time it was loaded', () => {
      // Arrange
      const loadedAt = Date.UTC(2026, 11, 28, 14, 5);

      // Act
      const loadDate = formatLoadDate(loadedAt);

      // Assert
      expect(loadDate).toBe('28 Dec 2026, 14:05');
    });
  });
});
