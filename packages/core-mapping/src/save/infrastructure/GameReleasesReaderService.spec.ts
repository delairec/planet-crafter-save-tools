import {describe, expect, it} from 'bun:test';
import {GameReleasesReaderService} from './GameReleasesReaderService';

describe('GameReleasesReaderService', () => {
  it('should read the game releases in release order, the first writing the format of twelve parts', () => {
    // Act
    const gameReleases = new GameReleasesReaderService().readGameReleases();

    // Assert
    expect(gameReleases[0]).toEqual({release: '1.618', splitPartsCount: 12, format: '1.618'});
  });
  it.each([
    ['2.102', '2.004'],
    ['2.210', '2.210']
  ])('should name for release %s the first release writing its format, %s', (release, format) => {
    // Act
    const gameReleases = new GameReleasesReaderService().readGameReleases();

    // Assert
    expect(gameReleases.find((gameRelease) => gameRelease.release === release)?.format).toBe(format);
  });
});
