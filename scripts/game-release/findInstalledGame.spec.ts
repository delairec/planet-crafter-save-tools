import {afterEach, beforeEach, describe, expect, it} from 'bun:test';
import {rm, writeFile} from 'node:fs/promises';
import {join} from 'node:path';
import {GameReleaseDetectionError} from './GameReleaseDetectionError.ts';
import {findInstalledGame, type InstalledGame} from './findInstalledGame.ts';
import {createFakeGameInstall, type FakeGameInstall} from './testing/createFakeGameInstall.ts';

describe('findInstalledGame', () => {
  let install: FakeGameInstall;

  beforeEach(async () => {
    install = await createFakeGameInstall({build: '30000001'});
  });

  afterEach(async () => {
    await install.remove();
  });

  describe('When a Steam library holds the game', () => {
    it('should locate its files, its saves and its build', async () => {
      // Act
      const game = await findInstalledGame(install.homeDirectory);

      // Assert
      expect<InstalledGame | null>(game).toEqual({
        build: '30000001',
        releaseFilePath: join(install.dataDirectory, 'globalgamemanagers'),
        assemblyPath: join(install.dataDirectory, 'Managed/Assembly-CSharp.dll'),
        saveDirectory: install.saveDirectory
      });
    });
  });

  describe('When no Steam library holds the game', () => {
    it('should find none', async () => {
      // Arrange
      await rm(install.manifestPath);

      // Act
      const game = await findInstalledGame(install.homeDirectory);

      // Assert
      expect(game).toBeNull();
    });
  });

  describe('When Steam is not installed', () => {
    it('should find none', async () => {
      // Arrange
      await rm(join(install.homeDirectory, '.steam'), {recursive: true});

      // Act
      const game = await findInstalledGame(install.homeDirectory);

      // Assert
      expect(game).toBeNull();
    });
  });

  describe('When the manifest of the game gives no build', () => {
    it('should fail naming the cause', async () => {
      // Arrange
      await writeFile(install.manifestPath, '"AppState"\n{\n}\n');

      // Act
      const search = findInstalledGame(install.homeDirectory);

      // Assert
      await expect(search).rejects.toThrow(new GameReleaseDetectionError('the Steam build of the installed game cannot be read'));
    });
  });
});
