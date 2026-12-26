import {afterEach, describe, expect, it} from 'bun:test';
import {mkdir, readdir, rm} from 'node:fs/promises';
import {join} from 'node:path';
import {createFakeSaveContent} from '../../packages/core-mapping/src/save/infrastructure/wireFormat/testing/createFakeSaveContent.js';
import {createPlayer} from '../../packages/core-mapping/src/save/infrastructure/wireFormat/testing/createSaveRecords.js';
import {createFakeScriptIo} from '../common/testing/createFakeScriptIo.ts';
import {detectGameRelease} from './detect-game-release.ts';
import {createFakeGameInstall, type FakeGameInstall, type FakeGameInstallOptions} from './testing/createFakeGameInstall.ts';

const FINGERPRINT_PATH = 'scripts/game-release/saveFields.json';
const SAVE_TYPE_SOURCES = {
  'Exporter.cs': 'public static class Exporter\n{\n\tpublic static void SaveToJson(string _name, SavedWorld _world)\n\t{\n\t}\n}',
  'SavedWorld.cs': '[Serializable]\npublic class SavedWorld\n{\n\tpublic int credits;\n}'
};
const REPOSITORY_FILES = {
  'docs/sources.awawa': 'GAME_RELEASE 2.210\n\tDESC "a release"\n',
  [FINGERPRINT_PATH]: '{"SavedWorld": {"credits": "int"}}'
};
const VALID_SAVE = createFakeSaveContent({}, '2.210');
const REJECTED_SAVE = createFakeSaveContent({players: [{...createPlayer({name: 'Salengor'}, '2.210'), cameraView: 'Chileny'}]}, '2.210');

describe('detectGameRelease', () => {
  let install: FakeGameInstall;

  async function installGame(options: FakeGameInstallOptions = {}): Promise<void> {
    install = await createFakeGameInstall({sources: SAVE_TYPE_SOURCES, saves: {'Survival-1.json': VALID_SAVE}, ...options});
  }

  async function runDetection({commandLineArguments = [], files = REPOSITORY_FILES}: {commandLineArguments?: string[]; files?: Record<string, string>} = {}) {
    const {io, printed, printedErrors, writtenFiles, exitCodes} = createFakeScriptIo({commandLineArguments, files});
    await detectGameRelease(io, {homeDirectory: install.homeDirectory, temporaryDirectory: install.temporaryDirectory});
    return {printed, printedErrors, writtenFiles, exitCodes};
  }

  afterEach(async () => {
    await install.remove();
  });

  describe('When the repository follows the installed game', () => {
    it('should print nothing and succeed', async () => {
      // Arrange
      await installGame();

      // Act
      const run = await runDetection();

      // Assert
      expect(run).toEqual({printed: [], printedErrors: [], writtenFiles: {}, exitCodes: [0]});
    });
  });

  describe('When Steam delivers a new build of a declared release', () => {
    it('should print nothing', async () => {
      // Arrange
      await installGame({build: '30000002'});

      // Act
      const run = await runDetection();

      // Assert
      expect(run.printed).toEqual([]);
    });
  });

  describe('When the corpus does not declare the installed release', () => {
    it('should print a finding naming the release and the build, and succeed', async () => {
      // Arrange
      await installGame({release: '2.300', build: '30000001'});

      // Act
      const run = await runDetection();

      // Assert
      expect(run).toEqual({
        printed: ['undeclared-release/2.300: the corpus declares no GAME_RELEASE 2.300 (installed release 2.300, Steam build 30000001)'],
        printedErrors: [],
        writtenFiles: {},
        exitCodes: [0]
      });
    });
  });

  describe('When a field written into a save changes and the validator rejects saves', () => {
    it('should print one line per finding, holding no file name, path, player name or value', async () => {
      // Arrange
      await installGame({
        sources: {...SAVE_TYPE_SOURCES, 'SavedWorld.cs': '[Serializable]\npublic class SavedWorld\n{\n\tpublic ulong credits;\n}'},
        saves: {'Sakia-1.json': REJECTED_SAVE, 'Sakia-2.json': REJECTED_SAVE, 'Survival-1.json': VALID_SAVE}
      });

      // Act
      const run = await runDetection();

      // Assert
      expect(run.printed).toEqual([
        'save-field-retyped/SavedWorld.credits/ulong: the field credits of SavedWorld goes from type int to type ulong (installed release 2.210, Steam build 30000001)',
        expect.stringMatching(/^rejected-saves\/2\.210\/[0-9a-f]{12}: 2 save\(s\) of release 2\.210 rejected: players\/cameraView: not of type integer \(installed release 2\.210, Steam build 30000001\)$/)
      ]);
    });
  });

  describe('When the save directory holds other files than saves', () => {
    it('should leave them out', async () => {
      // Arrange
      await installGame({saves: {'Survival-1.json': VALID_SAVE, 'Player.log': 'not a save'}});

      // Act
      const run = await runDetection();

      // Assert
      expect(run.printed).toEqual([]);
    });
  });

  describe('When the installed game has no save', () => {
    it.each([
      ['an empty save directory', () => rm(join(install.saveDirectory, 'Survival-1.json'))],
      ['no save directory', () => rm(install.saveDirectory, {recursive: true})]
    ])('should say that none was validated, and succeed, with %s', async (_kind, removeSaves) => {
      // Arrange
      await installGame();
      await removeSaves();

      // Act
      const run = await runDetection();

      // Assert
      expect(run).toEqual({printed: [], printedErrors: ['detect:game-release: no save of the game was found, none is validated.'], writtenFiles: {}, exitCodes: [0]});
    });
  });

  describe('When the game is not installed', () => {
    it('should say so outside of the findings, and succeed', async () => {
      // Arrange
      await installGame();
      await rm(install.manifestPath);

      // Act
      const run = await runDetection();

      // Assert
      expect(run).toEqual({printed: [], printedErrors: ['detect:game-release: the game is not installed in a Steam library of this machine.'], writtenFiles: {}, exitCodes: [0]});
    });
  });

  describe('When what the detection needs cannot be read', () => {
    it.each<[string, FakeGameInstallOptions, string]>([
      ['a missing decompiler', {decompiler: 'missing'}, 'ilspycmd is not installed: dotnet tool install -g ilspycmd'],
      ['an unreadable release', {release: 'none'}, 'the release of the installed game cannot be read'],
      ['an assembly without any save type', {sources: {'Workshop.cs': 'public class Workshop\n{\n}'}}, 'no type the game writes into a save was found in its assembly']
    ])('should fail naming %s, printing no finding', async (_cause, options, expectedCause) => {
      // Arrange
      await installGame({saves: {'Survival-1.json': REJECTED_SAVE}, ...options});

      // Act
      const run = await runDetection();

      // Assert
      expect(run).toEqual({printed: [], printedErrors: [`detect:game-release failed: ${expectedCause}.`], writtenFiles: {}, exitCodes: [1]});
    });

    it('should leave nothing in the temporary directory', async () => {
      // Arrange
      await installGame({sources: {}});

      // Act
      await runDetection();

      // Assert
      expect(await readdir(install.temporaryDirectory)).toEqual([]);
    });
  });

  describe('When the detection fails on an error whose message holds a path of the machine', () => {
    it('should name the error without its message', async () => {
      // Arrange
      await installGame();
      await mkdir(join(install.saveDirectory, 'Salengor.json'));

      // Act
      const run = await runDetection();

      // Assert
      expect(run).toEqual({printed: [], printedErrors: ['detect:game-release failed: unexpected error EISDIR.'], writtenFiles: {}, exitCodes: [1]});
    });
  });

  describe('When the detection fails on an error that carries no code', () => {
    it('should name the type of the error', async () => {
      // Arrange
      await installGame();

      // Act
      const run = await runDetection({files: {...REPOSITORY_FILES, [FINGERPRINT_PATH]: 'no JSON'}});

      // Assert
      expect(run).toEqual({printed: [], printedErrors: ['detect:game-release failed: unexpected error SyntaxError.'], writtenFiles: {}, exitCodes: [1]});
    });
  });

  describe('When the fingerprint is asked to be rewritten', () => {
    it('should write the fields of the installed game, one per line, and print no finding', async () => {
      // Arrange
      await installGame({
        sources: {...SAVE_TYPE_SOURCES, 'SavedWorld.cs': '[Serializable]\npublic class SavedWorld\n{\n\tpublic ulong credits;\n\n\tpublic string label;\n}'}
      });

      // Act
      const run = await runDetection({commandLineArguments: ['--update-fingerprint']});

      // Assert
      expect(run).toEqual({
        printed: [],
        printedErrors: ['detect:game-release: scripts/game-release/saveFields.json holds the fields of release 2.210, Steam build 30000001.'],
        writtenFiles: {[FINGERPRINT_PATH]: '{\n  "SavedWorld": {\n    "credits": "ulong",\n    "label": "string"\n  }\n}\n'},
        exitCodes: [0]
      });
    });
  });

  describe('When an argument is unknown', () => {
    it('should refuse it with the usage', async () => {
      // Arrange
      await installGame();

      // Act
      const run = await runDetection({commandLineArguments: ['--update-fingerprint', '--update']});

      // Assert
      expect(run).toEqual({
        printed: [],
        printedErrors: ['detect:game-release failed: unknown argument --update, only --update-fingerprint is known.'],
        writtenFiles: {},
        exitCodes: [1]
      });
    });
  });
});
