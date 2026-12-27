import {afterEach, describe, expect, it} from 'bun:test';
import {chmod, writeFile} from 'node:fs/promises';
import {join} from 'node:path';
import {createFakeGameInstall, type FakeGameInstall} from './testing/createFakeGameInstall.ts';

const REPOSITORY_ROOT = join(import.meta.dir, '../..');

describe('watch:game-release as a process', () => {
  let install: FakeGameInstall;

  async function installBrigade(recordedRequestPath: string): Promise<void> {
    const programPath = join(install.homeDirectory, 'brigade');
    await writeFile(programPath, `#!/bin/sh
case "$2" in
  list) echo '{"schema_version": 1, "requests": []}' ;;
  new) printf '%s' "$4" > "${recordedRequestPath}"; echo '{"schema_version": 1, "request": "shop_r1"}' ;;
esac
`);
    await chmod(programPath, 0o755);
  }

  function runCommand() {
    const {exitCode, stdout} = Bun.spawnSync([process.execPath, 'run', '--silent', 'watch:game-release', 'shop'], {
      cwd: REPOSITORY_ROOT,
      env: {
        ...process.env,
        HOME: install.homeDirectory,
        TMPDIR: install.temporaryDirectory,
        PATH: `${install.homeDirectory}:${process.env.PATH}`
      },
      stdout: 'pipe',
      stderr: 'inherit'
    });
    return {exitCode, stdout: stdout.toString()};
  }

  afterEach(async () => {
    await install.remove();
  });

  describe('When the installed release is declared nowhere', () => {
    it('should hand brigade the finding of the detection', async () => {
      // Arrange
      install = await createFakeGameInstall({
        release: '9.999',
        sources: {
          'Exporter.cs': 'public static class Exporter\n{\n\tpublic static void SaveToJson(SavedWorld _world)\n\t{\n\t}\n}',
          'SavedWorld.cs': '[Serializable]\npublic class SavedWorld\n{\n\tpublic int credits;\n}'
        }
      });
      const recordedRequestPath = join(install.homeDirectory, 'request.txt');
      await installBrigade(recordedRequestPath);

      // Act
      const run = runCommand();

      // Assert
      expect(run.exitCode).toBe(0);
      expect(run.stdout).toStartWith('watch:game-release: shop_r1 recorded for undeclared-release/9.999');
      expect(await Bun.file(recordedRequestPath).text()).toContain('\nundeclared-release/9.999: the corpus declares no GAME_RELEASE 9.999 (installed release 9.999, Steam build 30000001)\n');
    });
  });
});
