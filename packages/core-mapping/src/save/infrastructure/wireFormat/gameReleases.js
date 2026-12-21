import {selectGameReleaseRows} from 'data-save-format/selectGameReleaseRows';

const gameReleases = selectGameReleaseRows();

/** A save is asked in the format of a release the table of game releases does not hold. */
export class UnknownFormatReleaseError extends Error {
  /** @param {string | undefined} formatRelease */
  constructor(formatRelease) {
    super(`No game release ${formatRelease} writes a known save format`);
    this.name = 'UnknownFormatReleaseError';
  }
}

/**
 * @param {number} splitPartsCount
 * @param {readonly string[]} terraformationLevelFields
 * @returns {string | undefined} undefined when no release writes that count
 */
export function findCarriedRelease(splitPartsCount, terraformationLevelFields) {
  const rowsOfPartsCount = gameReleases.filter((row) => row.splitPartsCount === splitPartsCount);
  const markedRow = rowsOfPartsCount.find(({terraformationLevelMarker}) => terraformationLevelMarker !== undefined && terraformationLevelFields.includes(terraformationLevelMarker));

  return (markedRow ?? rowsOfPartsCount.find(({terraformationLevelMarker}) => terraformationLevelMarker === undefined))?.release;
}

/**
 * @param {string} release
 * @returns {number | undefined} the number of parts the saves of that release split into
 */
export function findSplitPartsCount(release) {
  return gameReleases.find((row) => row.release === release)?.splitPartsCount;
}

/** @returns {number[]} */
export function listSplitPartsCounts() {
  return [...new Set(gameReleases.map((row) => row.splitPartsCount))].sort((countA, countB) => countA - countB);
}
