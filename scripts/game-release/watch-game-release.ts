import {runCommand, type CommandRunner} from '../common/runCommand.ts';
import {runAsEntryPoint, type ScriptIo} from '../common/scriptIo.ts';
import {BrigadeRequestKeeper} from './BrigadeRequestKeeper.ts';
import {composeAdaptationRequest} from './composeAdaptationRequest.ts';
import {parseReportedFinding, type ReportedFinding} from './parseReportedFinding.ts';

const COMMAND_NAME = 'watch:game-release';
const DETECTION_COMMAND_LINE = [process.execPath, 'scripts/game-release/detect-game-release.ts'];

function readProject(commandLineArguments: string[]): string {
  if (commandLineArguments.length !== 1) {
    throw new Error('expected one argument, the name of the project in brigade');
  }
  return commandLineArguments[0];
}

function detectFindings(io: ScriptIo, runCommand: CommandRunner): ReportedFinding[] {
  const {exitCode, stdout, stderr} = runCommand(DETECTION_COMMAND_LINE);
  const remarks = stderr.trim();
  if (exitCode !== 0) {
    throw new Error(remarks || 'detect:game-release ended without saying why');
  }
  if (remarks !== '') {
    io.printError(remarks);
  }
  return stdout.split('\n').filter(line => line !== '').map(parseReportedFinding);
}

function selectUncarriedFindings(findings: ReportedFinding[], requestTexts: string[]): ReportedFinding[] {
  const carriedWords = new Set(requestTexts.flatMap(text => text.split(/[\s`]+/)));
  return findings.filter(({key}) => !carriedWords.has(`${key}:`));
}

function requestAdaptation(io: ScriptIo, runCommand: CommandRunner): string {
  const project = readProject(io.commandLineArguments);
  const findings = detectFindings(io, runCommand);
  if (findings.length === 0) {
    return 'no finding';
  }
  const requestKeeper = new BrigadeRequestKeeper(runCommand, project);
  const uncarriedFindings = selectUncarriedFindings(findings, requestKeeper.readTexts());
  if (uncarriedFindings.length === 0) {
    return 'every finding is already carried by a request';
  }
  const requestName = requestKeeper.record(composeAdaptationRequest(uncarriedFindings));
  return `${requestName} recorded for ${uncarriedFindings.map(({key}) => key).join(', ')}`;
}

export async function watchGameRelease(io: ScriptIo, runCommand: CommandRunner): Promise<void> {
  let exitCode = 0;
  try {
    io.print(`${COMMAND_NAME}: ${requestAdaptation(io, runCommand)}.`);
  } catch (error) {
    io.printError(`${COMMAND_NAME} failed: ${(error as Error).message}`);
    exitCode = 1;
  }
  io.exit(exitCode);
}

await runAsEntryPoint(import.meta.main, io => watchGameRelease(io, runCommand));
