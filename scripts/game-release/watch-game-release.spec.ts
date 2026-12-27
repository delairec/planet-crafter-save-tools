import {describe, expect, it} from 'bun:test';
import {createFakeScriptIo} from '../common/testing/createFakeScriptIo.ts';
import {createFakeWatchMachine, type FakeWatchMachineOptions} from './testing/createFakeWatchMachine.ts';
import {watchGameRelease} from './watch-game-release.ts';

const DETECTION = [process.execPath, 'scripts/game-release/detect-game-release.ts'];
const UNDECLARED_RELEASE = 'undeclared-release/2.300: the corpus declares no GAME_RELEASE 2.300 (installed release 2.300, Steam build 30000001)';
const ADDED_FIELD = 'save-field-added/SavedWorld.routes/int: SavedWorld gains the field routes of type int (installed release 2.300, Steam build 30000001)';

async function runWatch({commandLineArguments = ['shop'], ...options}: FakeWatchMachineOptions & {commandLineArguments?: string[]} = {}) {
  const {io, printed, printedErrors, writtenFiles, exitCodes} = createFakeScriptIo({commandLineArguments});
  const {runCommand, commandLines} = createFakeWatchMachine(options);
  await watchGameRelease(io, runCommand);
  return {printed, printedErrors, writtenFiles, exitCodes, commandLines};
}

describe('watchGameRelease', () => {
  describe('When the detection finds nothing', () => {
    it('should run nothing else and succeed', async () => {
      // Act
      const run = await runWatch();

      // Assert
      expect(run).toEqual({
        printed: ['watch:game-release: no finding.'],
        printedErrors: [],
        writtenFiles: {},
        exitCodes: [0],
        commandLines: [DETECTION]
      });
    });
  });

  describe('When the detection says why it had nothing to look at', () => {
    it('should repeat it outside of the outcome', async () => {
      // Act
      const run = await runWatch({detection: {stderr: 'detect:game-release: the game is not installed in a Steam library of this machine.\n'}});

      // Assert
      expect(run.printedErrors).toEqual(['detect:game-release: the game is not installed in a Steam library of this machine.']);
      expect(run.exitCodes).toEqual([0]);
    });
  });

  describe('When the detection finds what no request carries', () => {
    it('should record one request holding every finding, running nothing but the detection and brigade and writing no file', async () => {
      // Act
      const run = await runWatch({detection: {stdout: `${UNDECLARED_RELEASE}\n${ADDED_FIELD}\n`}});

      // Assert
      expect(run).toEqual({
        printed: ['watch:game-release: shop_r7 recorded for undeclared-release/2.300, save-field-added/SavedWorld.routes/int.'],
        printedErrors: [],
        writtenFiles: {},
        exitCodes: [0],
        commandLines: [
          DETECTION,
          ['brigade', 'request', 'list', '--project', 'shop', '--json'],
          ['brigade', 'request', 'new', 'shop', expect.stringContaining(`\`${UNDECLARED_RELEASE}\`; \`${ADDED_FIELD}\``), '--json']
        ]
      });
    });
  });

  describe('When a request already carries every finding', () => {
    it('should record none, even though the request was cancelled', async () => {
      // Act
      const run = await runWatch({
        detection: {stdout: `${UNDECLARED_RELEASE}\n`},
        requestTexts: {shop_r1: `Adapt the code to release 2.300 of the game: \`${UNDECLARED_RELEASE}\`.`}
      });

      // Assert
      expect(run).toEqual({
        printed: ['watch:game-release: every finding is already carried by a request.'],
        printedErrors: [],
        writtenFiles: {},
        exitCodes: [0],
        commandLines: [
          DETECTION,
          ['brigade', 'request', 'list', '--project', 'shop', '--json'],
          ['brigade', 'request', 'show', 'shop_r1', '--json']
        ]
      });
    });
  });

  describe('When a request already carries some of the findings', () => {
    it('should record a request for the others alone', async () => {
      // Act
      const run = await runWatch({
        detection: {stdout: `${UNDECLARED_RELEASE}\n${ADDED_FIELD}\n`},
        requestTexts: {shop_r1: UNDECLARED_RELEASE}
      });

      // Assert
      expect(run.printed).toEqual(['watch:game-release: shop_r7 recorded for save-field-added/SavedWorld.routes/int.']);
      expect(run.commandLines.at(-1)).toEqual(['brigade', 'request', 'new', 'shop', expect.not.stringContaining('undeclared-release/2.300'), '--json']);
    });
  });

  describe('When a request carries a finding whose key opens on the key of another', () => {
    it('should not take the one for the other', async () => {
      // Arrange
      const findingOnRelease = 'undeclared-release/2.30: the corpus declares no GAME_RELEASE 2.30 (installed release 2.30, Steam build 30000002)';

      // Act
      const run = await runWatch({detection: {stdout: `${findingOnRelease}\n`}, requestTexts: {shop_r1: UNDECLARED_RELEASE}});

      // Assert
      expect(run.printed).toEqual(['watch:game-release: shop_r7 recorded for undeclared-release/2.30.']);
    });
  });

  describe('When the watch cannot conclude', () => {
    it.each<[string, FakeWatchMachineOptions & {commandLineArguments?: string[]}, string]>([
      [
        'a detection that fails',
        {detection: {exitCode: 1, stderr: 'detect:game-release failed: ilspycmd is not installed.\n'}},
        'detect:game-release failed: ilspycmd is not installed.'
      ],
      ['a detection killed before it says why', {detection: {exitCode: null}}, 'detect:game-release ended without saying why'],
      [
        'a detection that prints a line that is no finding',
        {detection: {stdout: 'nothing new\n'}},
        'the detection printed a line that is no finding: nothing new'
      ],
      [
        'requests brigade does not list',
        {detection: {stdout: `${UNDECLARED_RELEASE}\n`}, brigadeRefusals: {list: 'no registry'}},
        'brigade request list failed: brigade: error: no registry'
      ],
      [
        'a request brigade does not record',
        {detection: {stdout: `${UNDECLARED_RELEASE}\n`}, brigadeRefusals: {new: '@PROJECT.shop is paused'}},
        'brigade request new failed: brigade: error: @PROJECT.shop is paused'
      ],
      ['no project', {commandLineArguments: []}, 'expected one argument, the name of the project in brigade'],
      ['more than a project', {commandLineArguments: ['shop', '--once']}, 'expected one argument, the name of the project in brigade']
    ])('should fail naming the cause, with %s', async (_defect, options, cause) => {
      // Act
      const run = await runWatch(options);

      // Assert
      expect(run.printed).toEqual([]);
      expect(run.printedErrors).toEqual([`watch:game-release failed: ${cause}`]);
      expect(run.exitCodes).toEqual([1]);
    });
  });
});
