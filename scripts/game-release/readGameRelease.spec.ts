import {afterEach, beforeEach, describe, expect, it} from 'bun:test';
import {mkdtemp, rm, writeFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {GameReleaseDetectionError} from './GameReleaseDetectionError.ts';
import {readGameRelease} from './readGameRelease.ts';

describe('readGameRelease', () => {
  let directory: string;

  beforeEach(async () => {
    directory = await mkdtemp(join(tmpdir(), 'read-game-release-'));
  });

  afterEach(async () => {
    await rm(directory, {recursive: true, force: true});
  });

  describe('When the file of the game holds a release among other data', () => {
    it.each([
      ['longer numbers', '\0v6000.0.123f1\0' + '12.3456\0\u0005\0\0\0' + '2.300\0\0\0'],
      ['a text ending as a release does', '\0patch2.100\0' + '2.300\0\0\0'],
      ['bytes that are no text', '\u00ff\u00fe\u0005\0\0\0' + '2.300\u00ff\0']
    ])('should read it beside %s', async (_neighbour, content) => {
      // Arrange
      const releaseFilePath = join(directory, 'globalgamemanagers');
      await writeFile(releaseFilePath, content, 'latin1');

      // Act
      const release = await readGameRelease(releaseFilePath);

      // Assert
      expect(release).toBe('2.300');
    });
  });

  describe('When the release cannot be read', () => {
    it('should fail naming the cause for a file holding none', async () => {
      // Arrange
      const releaseFilePath = join(directory, 'globalgamemanagers');
      await writeFile(releaseFilePath, '\0v6000.0.123f1\0');

      // Act
      const reading = readGameRelease(releaseFilePath);

      // Assert
      await expect(reading).rejects.toThrow(new GameReleaseDetectionError('the release of the installed game cannot be read'));
    });

    it('should fail naming the cause for a missing file', async () => {
      // Arrange
      const releaseFilePath = join(directory, 'missing');

      // Act
      const reading = readGameRelease(releaseFilePath);

      // Assert
      await expect(reading).rejects.toThrow(new GameReleaseDetectionError('the release of the installed game cannot be read'));
    });
  });
});
