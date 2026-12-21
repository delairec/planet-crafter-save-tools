import {selectGameReleaseRows} from "data-save-format/selectGameReleaseRows";
import type {GameReleaseRow} from "data-save-format/GameReleaseRow";
import {GameReleasesReaderPort} from "../application/ports/GameReleasesReaderPort";
import {GameReleaseValueObject} from "../domain/valueObjects/GameReleaseValueObject";

export class GameReleasesReaderService implements GameReleasesReaderPort {
  readGameReleases(): readonly GameReleaseValueObject[] {
    return selectGameReleaseRows().map(mapGameReleaseRow);
  }
}

function mapGameReleaseRow({release, splitPartsCount, terraformationLevelMarker}: GameReleaseRow, _index: number, gameReleaseRows: readonly GameReleaseRow[]): GameReleaseValueObject {
  const firstRowOfFormat = gameReleaseRows.find((row) => row.splitPartsCount === splitPartsCount && row.terraformationLevelMarker === terraformationLevelMarker);

  return {release, splitPartsCount, format: (firstRowOfFormat as GameReleaseRow).release};
}
