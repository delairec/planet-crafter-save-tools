export interface CommandOutcome {
  exitCode: number | null;
  stdout: string;
  stderr: string;
}

export type CommandRunner = (commandLine: string[]) => CommandOutcome;

export function runCommand(commandLine: string[]): CommandOutcome {
  const {exitCode, stdout, stderr} = Bun.spawnSync(commandLine, {stdout: 'pipe', stderr: 'pipe'});
  return {exitCode, stdout: stdout.toString(), stderr: stderr.toString()};
}
