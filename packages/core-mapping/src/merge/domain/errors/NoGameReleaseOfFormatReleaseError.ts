export class NoGameReleaseOfFormatReleaseError extends Error {
  constructor(formatRelease: string) {
    super(`No game release ${formatRelease} in the table of game releases: the parser should have refused the save before the merge.`);
    this.name = 'NoGameReleaseOfFormatReleaseError';
  }
}
