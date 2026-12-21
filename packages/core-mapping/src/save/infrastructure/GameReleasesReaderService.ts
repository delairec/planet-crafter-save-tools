import {selectGameReleaseRows} from "data-save-format/selectGameReleaseRows";
import type {GameReleaseRow} from "data-save-format/GameReleaseRow";
import terraformationLevelsSchema from "./wireFormat/schemas/section1-terraformation-levels.schema.json" with {type: 'json'};
import terraformationLevelsOf2210Schema from "./wireFormat/schemas/section1-terraformation-levels-2210.schema.json" with {type: 'json'};
import playersSchema from "./wireFormat/schemas/section2-players.schema.json" with {type: 'json'};
import playersOf2210Schema from "./wireFormat/schemas/section2-players-2210.schema.json" with {type: 'json'};
import {findSaveFileSchema} from "./validateSchemas.js";
import {resolveSectionIndexes} from "./wireFormat/sectionIndexes.js";
import {GameReleasesReaderPort} from "../application/ports/GameReleasesReaderPort";
import {GameReleaseValueObject} from "../domain/valueObjects/GameReleaseValueObject";
import {SaveFormatFields} from "../domain/save/SaveFormatFields";
import {TerraformationLevelEntry} from "../domain/save/TerraformationLevelEntry";
import {PlayerEntry} from "../domain/save/PlayerEntry";

interface SectionEntrySchema {
  readonly $id: string;
  readonly properties: object;
}

const SECTION_ENTRY_SCHEMAS: readonly SectionEntrySchema[] = [terraformationLevelsSchema, terraformationLevelsOf2210Schema, playersSchema, playersOf2210Schema];

export class GameReleasesReaderService implements GameReleasesReaderPort {
  readGameReleases(): readonly GameReleaseValueObject[] {
    return selectGameReleaseRows().map(mapGameReleaseRow);
  }
}

function mapGameReleaseRow({release, splitPartsCount, terraformationLevelMarker}: GameReleaseRow, _index: number, gameReleaseRows: readonly GameReleaseRow[]): GameReleaseValueObject {
  const firstRowOfFormat = gameReleaseRows.find((row) => row.splitPartsCount === splitPartsCount && row.terraformationLevelMarker === terraformationLevelMarker);
  const format = (firstRowOfFormat as GameReleaseRow).release;

  return {release, format, formatFields: readFormatFields(format)};
}

function readFormatFields(format: string): SaveFormatFields {
  const sectionIndexes = resolveSectionIndexes(format);

  return {
    terraformationLevels: readSectionEntryFields(format, sectionIndexes.terraformationLevels) as (keyof TerraformationLevelEntry)[],
    players: readSectionEntryFields(format, sectionIndexes.players) as (keyof PlayerEntry)[]
  };
}

function readSectionEntryFields(format: string, sectionIndex: number): string[] {
  const {$ref} = findSaveFileSchema(format).items[sectionIndex].items as {$ref: string};
  const sectionEntrySchema = SECTION_ENTRY_SCHEMAS.find((schema) => schema.$id === $ref) as SectionEntrySchema;

  return Object.keys(sectionEntrySchema.properties);
}
