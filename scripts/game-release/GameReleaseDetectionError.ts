export class GameReleaseDetectionError extends Error {
  constructor(cause: string) {
    super(cause);
    this.name = 'GameReleaseDetectionError';
  }
}
