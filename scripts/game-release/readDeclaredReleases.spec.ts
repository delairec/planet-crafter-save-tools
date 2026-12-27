import {describe, expect, it} from 'bun:test';
import {createFakeScriptIo} from '../common/testing/createFakeScriptIo.ts';
import {readDeclaredReleases} from './readDeclaredReleases.ts';

describe('readDeclaredReleases', () => {
  it('should read the game releases the corpus declares, and no reference to one', async () => {
    // Arrange
    const {io} = createFakeScriptIo({
      files: {
        'docs/methodology/sources.awawa': 'GAME_RELEASE 2.103\n\tDESC "a release"\n\nGAME_RELEASE 2.210\n\tDESC "the next one"\n',
        'docs/methodology/tasks.awawa': 'TASK FEAT1\n\tDESC "reads the next release"\n\t\tREF @GAME_RELEASE.2.300\n',
        'docs/_schema.awawa': 'SCHEMA GAME_RELEASE\n\tDESC "a release of the game"\n'
      }
    });

    // Act
    const releases = await readDeclaredReleases(io);

    // Assert
    expect(releases).toEqual(new Set(['2.103', '2.210']));
  });
});
