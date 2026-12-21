import {describe, expect, it} from 'bun:test';
import {formatNumberByTeslaThresholds} from './tesla.strategy';

const nbsp = '\u00A0';

describe('formatNumberByTeslaThresholds', () => {
  it('should format the value with the base nanotesla unit below the first threshold', () => {
    // Act
    const result = formatNumberByTeslaThresholds(800);

    // Assert
    expect(result).toBe(`800${nbsp}nT`);
  });

  it.each([
    [1_000, `1${nbsp}μT`],
    [1_000_000, `1${nbsp}mT`],
    [1_000_000_000, `1${nbsp}T`],
    [1e12, `1${nbsp}kT`],
    [1e15, `1${nbsp}MT`],
    [1e18, `1${nbsp}GT`]
  ])('should format %p with the largest matching unit, %p', (value, formatted) => {
    // Act
    const result = formatNumberByTeslaThresholds(value);

    // Assert
    expect(result).toBe(formatted);
  });
});
