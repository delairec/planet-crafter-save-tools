import {describe, expect, it} from 'bun:test';
import {composeAdaptationRequest} from './composeAdaptationRequest.ts';

describe('composeAdaptationRequest', () => {
  describe('When the detection found that the game moved ahead of the code', () => {
    it('should ask for a plan of the adaptation the owner ratifies by merging it', () => {
      // Arrange
      const undeclaredRelease = {
        key: 'undeclared-release/2.300',
        release: '2.300',
        build: '30000001',
        line: 'undeclared-release/2.300: the corpus declares no GAME_RELEASE 2.300 (installed release 2.300, Steam build 30000001)'
      };
      const addedField = {
        key: 'save-field-added/SavedWorld.routes/List<int>',
        release: '2.300',
        build: '30000001',
        line: 'save-field-added/SavedWorld.routes/List<int>: SavedWorld gains the field routes of type List<int> (installed release 2.300, Steam build 30000001)'
      };

      // Act
      const request = composeAdaptationRequest([undeclaredRelease, addedField]);

      // Assert
      expect(request).toBe(`Adapt the code to release 2.300 of the game, Steam build 30000001.

The game release watch found, one finding per line, each opening on its key:

\`\`\`
undeclared-release/2.300: the corpus declares no GAME_RELEASE 2.300 (installed release 2.300, Steam build 30000001)
save-field-added/SavedWorld.routes/List<int>: SavedWorld gains the field routes of type List<int> (installed release 2.300, Steam build 30000001)
\`\`\`

The plan asked for:

- One \`MILESTONE\` of \`STATUS active\`, its \`TITLE\` being \`game-release-2.300\`, followed by \`-2\`, \`-3\` and so on when a milestone of the corpus already bears it.
- Its tasks, all of \`STATUS todo\` with their \`TYPE\`, a task of \`TYPE fix\` with its \`CORRECTS\`. Each names in a \`SOURCE\` the key of every finding it answers, and every finding is answered by a task.
- A choice the findings do not settle, such as how a new field merges, is neither assumed nor left out of the plan: a \`RATIONALE\` of the task that depends on it states it, opening on "To rule before the merge:", with the options and the one recommended.

\`agents/jeu-lire.md\` says how the game is read and which task delivers the fingerprint of the release.

The owner rules the choices in the pull request of the plan. Its merge ratifies the tasks, which brigade then delivers.`);
    });
  });
});
