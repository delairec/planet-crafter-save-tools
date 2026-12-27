import type {CommandRunner} from '../common/runCommand.ts';

export class BrigadeRequestKeeper {
  private readonly runCommand: CommandRunner;
  private readonly project: string;

  constructor(runCommand: CommandRunner, project: string) {
    this.runCommand = runCommand;
    this.project = project;
  }

  readTexts(): string[] {
    const {requests} = this.runRequestCommand('list', '--project', this.project);
    return requests.map(({name}) => this.runRequestCommand('show', name).text);
  }

  record(text: string): string {
    return this.runRequestCommand('new', this.project, text).request;
  }

  private runRequestCommand(action: string, ...actionArguments: string[]) {
    const {exitCode, stdout, stderr} = this.runCommand(['brigade', 'request', action, ...actionArguments, '--json']);
    if (exitCode !== 0) {
      throw new Error(`brigade request ${action} failed: ${stderr.trim()}`);
    }
    return JSON.parse(stdout);
  }
}
