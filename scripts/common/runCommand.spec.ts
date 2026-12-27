import {describe, expect, it} from 'bun:test';
import {runCommand, type CommandOutcome} from './runCommand.ts';

describe('runCommand', () => {
  describe('When the command ends', () => {
    it('should hand over its exit code and what it wrote on each output', () => {
      // Act
      const outcome = runCommand(['sh', '-c', 'echo found; echo "a cause" >&2; exit 3']);

      // Assert
      expect(outcome).toEqual({exitCode: 3, stdout: 'found\n', stderr: 'a cause\n'});
    });
  });

  describe('When the command is killed', () => {
    it('should hand over no exit code', () => {
      // Act
      const outcome = runCommand(['sh', '-c', 'kill -9 $$']);

      // Assert
      expect<CommandOutcome>(outcome).toEqual({exitCode: null, stdout: '', stderr: ''});
    });
  });

  describe('When the program is not installed', () => {
    it('should fail naming it', () => {
      // Act
      const runMissingProgram = () => runCommand(['no-such-program-of-the-watch']);

      // Assert
      expect(runMissingProgram).toThrow('no-such-program-of-the-watch');
    });
  });
});
