import {readFile} from 'node:fs/promises';
import {GameReleaseDetectionError} from './GameReleaseDetectionError.ts';

const RELEASE_BETWEEN_UNPRINTABLE_BYTES = /(?<![\t\x20-\x7e])\d+\.\d{3}(?![\t\x20-\x7e])/;

export async function readGameRelease(releaseFilePath: string): Promise<string> {
  const content = await readFile(releaseFilePath, 'latin1').catch(() => '');
  const release = RELEASE_BETWEEN_UNPRINTABLE_BYTES.exec(content);
  if (release === null) {
    throw new GameReleaseDetectionError('the release of the installed game cannot be read');
  }
  return release[0];
}
