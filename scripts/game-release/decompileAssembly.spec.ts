import {afterEach, describe, expect, it} from 'bun:test';
import {readdir} from 'node:fs/promises';
import {join} from 'node:path';
import {GameReleaseDetectionError} from './GameReleaseDetectionError.ts';
import {decompileAssembly} from './decompileAssembly.ts';
import {createFakeGameInstall, type FakeGameInstall, type FakeGameInstallOptions} from './testing/createFakeGameInstall.ts';

describe('decompileAssembly', () => {
  let install: FakeGameInstall;

  async function installGame(options: FakeGameInstallOptions): Promise<void> {
    install = await createFakeGameInstall(options);
  }

  function decompile(): Promise<string[]> {
    return decompileAssembly({
      assemblyPath: join(install.dataDirectory, 'Managed/Assembly-CSharp.dll'),
      homeDirectory: install.homeDirectory,
      temporaryDirectory: install.temporaryDirectory
    });
  }

  afterEach(async () => {
    await install.remove();
  });

  describe('When the decompiler reads the assembly', () => {
    it('should hand over the source of every type, whatever its folder', async () => {
      // Arrange
      await installGame({sources: {'Colony/SavedCrew.cs': 'class SavedCrew', 'Colony/SavedWorld.cs': 'class SavedWorld', 'Game.csproj': '<Project/>'}});

      // Act
      const sources = await decompile();

      // Assert
      expect(sources).toEqual(['class SavedCrew', 'class SavedWorld']);
    });

    it('should leave nothing in the temporary directory', async () => {
      // Arrange
      await installGame({sources: {'SavedCrew.cs': 'class SavedCrew'}});

      // Act
      await decompile();

      // Assert
      expect(await readdir(install.temporaryDirectory)).toEqual([]);
    });
  });

  describe('When the decompiler is not installed', () => {
    it('should fail naming the cause', async () => {
      // Arrange
      await installGame({decompiler: 'missing'});

      // Act
      const decompilation = decompile();

      // Assert
      await expect(decompilation).rejects.toThrow(new GameReleaseDetectionError('ilspycmd is not installed: dotnet tool install -g ilspycmd'));
    });
  });

  describe('When the decompiler fails', () => {
    it('should fail naming the cause without the message of the decompiler, which holds paths', async () => {
      // Arrange
      await installGame({decompiler: 'failing'});

      // Act
      const decompilation = decompile();

      // Assert
      await expect(decompilation).rejects.toThrow(new GameReleaseDetectionError('ilspycmd failed on the assembly of the game with exit code 70'));
    });

    it('should leave nothing in the temporary directory', async () => {
      // Arrange
      await installGame({decompiler: 'failing'});

      // Act
      await decompile().catch(() => undefined);

      // Assert
      expect(await readdir(install.temporaryDirectory)).toEqual([]);
    });
  });
});
