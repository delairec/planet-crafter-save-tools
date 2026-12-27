import type {CommandOutcome, CommandRunner} from '../../common/runCommand.ts';

const DETECTION = `${process.execPath} scripts/game-release/detect-game-release.ts`;
const NO_OUTPUT: CommandOutcome = {exitCode: 0, stdout: '', stderr: ''};

export interface FakeWatchMachineOptions {
  detection?: Partial<CommandOutcome>;
  requestTexts?: Record<string, string>;
  brigadeRefusals?: Partial<Record<'list' | 'show' | 'new', string>>;
}

export interface FakeWatchMachine {
  runCommand: CommandRunner;
  commandLines: string[][];
}

export function createFakeWatchMachine({detection = {}, requestTexts = {}, brigadeRefusals = {}}: FakeWatchMachineOptions = {}): FakeWatchMachine {
  const commandLines: string[][] = [];

  function answerForBrigade(action: string, argument: string, text: string): CommandOutcome {
    const refusal = brigadeRefusals[action] ?? (text.includes('\n') ? 'awawa lint --strict refused the change' : undefined);
    if (refusal !== undefined) {
      return {exitCode: 1, stdout: '', stderr: `brigade: error: ${refusal}\n`};
    }
    const documents = {
      list: {schema_version: 1, requests: Object.keys(requestTexts).map(name => ({name, project: 'shop', status: 'cancelled'}))},
      show: {schema_version: 1, request: argument, text: requestTexts[argument]},
      new: {schema_version: 1, request: 'shop_r7', run: '20261227T090000Z-0a1b2c'}
    };
    return {...NO_OUTPUT, stdout: `${JSON.stringify(documents[action])}\n`};
  }

  return {
    runCommand: commandLine => {
      commandLines.push(commandLine);
      if (commandLine.join(' ') === DETECTION) {
        return {...NO_OUTPUT, ...detection};
      }
      const [, , action, argument, text] = commandLine;
      return answerForBrigade(action, argument, text);
    },
    commandLines
  };
}
