import {afterEach, describe, expect, it} from 'bun:test';
import {rm} from 'node:fs/promises';
import {join} from 'node:path';
import {createFakeGameInstall, type FakeGameInstall} from './testing/createFakeGameInstall.ts';

const REPOSITORY_ROOT = join(import.meta.dir, '../..');

describe('detect:game-release as a process', () => {
  let install: FakeGameInstall;

  function runCommand() {
    const {exitCode, stdout, stderr} = Bun.spawnSync([process.execPath, 'scripts/game-release/detect-game-release.ts'], {
      cwd: REPOSITORY_ROOT,
      env: {...process.env, HOME: install.homeDirectory, TMPDIR: install.temporaryDirectory},
      stdout: 'pipe',
      stderr: 'pipe'
    });
    return {exitCode, stdout: stdout.toString(), stderr: stderr.toString()};
  }

  afterEach(async () => {
    await install.remove();
  });

  describe('When the installed release is declared nowhere', () => {
    it('should print it on the standard output', async () => {
      // Arrange
      install = await createFakeGameInstall({
        release: '9.999',
        sources: {
          'Exporter.cs': 'public static class Exporter\n{\n\tpublic static void SaveToJson(SavedWorld _world)\n\t{\n\t}\n}',
          'SavedWorld.cs': '[Serializable]\npublic class SavedWorld\n{\n\tpublic int credits;\n}'
        }
      });

      // Act
      const run = runCommand();

      // Assert
      expect(run.stdout).toStartWith('undeclared-release/9.999: the corpus declares no GAME_RELEASE 9.999 (installed release 9.999, Steam build 30000001)\n');
    });
  });

  describe('When the game is not installed', () => {
    it('should leave the standard output empty and succeed', async () => {
      // Arrange
      install = await createFakeGameInstall();
      await rm(install.manifestPath);

      // Act
      const run = runCommand();

      // Assert
      expect(run).toEqual({
        exitCode: 0,
        stdout: '',
        stderr: 'detect:game-release: the game is not installed in a Steam library of this machine.\n'
      });
    });
  });
});
