import {describe, expect, it} from 'bun:test';
import {createFakeScriptIo} from '../../common/testing/createFakeScriptIo.ts';
import {isOwnSourceFile, readOwnSourceFiles} from './specSources.ts';

describe('isOwnSourceFile', () => {

  describe('When a source file lives outside the packages directory', () => {
    it('should be checked, wherever it is written in the repository', () => {
      // Act
      const checkedPaths = ['testIsolation.spec.ts', 'scripts/node/hooks.spec.js', 'packages/cli-merge/cli/merge-cli.spec.js']
        .filter(isOwnSourceFile);

      // Assert
      expect(checkedPaths).toEqual(['testIsolation.spec.ts', 'scripts/node/hooks.spec.js', 'packages/cli-merge/cli/merge-cli.spec.js']);
    });
  });

  describe('When a source file is a scenario rather than a spec', () => {
    it('should be checked too, the filter reading every file of ours', () => {
      // Act
      const checkedPaths = ['packages/ui-save-manager/e2e/merge.e2e.ts'].filter(isOwnSourceFile);

      // Assert
      expect(checkedPaths).toEqual(['packages/ui-save-manager/e2e/merge.e2e.ts']);
    });
  });

  describe('When a source file comes from a dependency or a build output', () => {
    it('should be left out, that file not being ours', () => {
      // Act
      const checkedPaths = ['node_modules/some-lib/index.spec.js', 'packages/ui-save-manager/dist/bundle.spec.js']
        .filter(isOwnSourceFile);

      // Assert
      expect(checkedPaths).toEqual([]);
    });
  });
});

describe('readOwnSourceFiles', () => {

  describe('When the pattern matches a file of ours and one of an installed dependency', () => {
    it('should read ours alone', async () => {
      // Arrange
      const {io} = createFakeScriptIo({
        files: {
          'node_modules/some-lib/index.spec.js': 'expect(library).toBeDefined();',
          'scripts/node/hooks.spec.js': 'expect(hooks).toEqual([]);'
        }
      });

      // Act
      const sources = await Array.fromAsync(readOwnSourceFiles(io, '**/*.spec.js'));

      // Assert
      expect(sources).toEqual([{filePath: 'scripts/node/hooks.spec.js', source: 'expect(hooks).toEqual([]);'}]);
    });
  });
});
