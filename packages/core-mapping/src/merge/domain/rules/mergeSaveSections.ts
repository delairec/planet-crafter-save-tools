import {mergeGlobalMetadata} from './mergeGlobalMetadata';
import {mergeTerraformationLevels} from './mergeTerraformationLevels';
import {mergePlayers} from './mergePlayers';
import {mergeWorldObjects} from './mergeWorldObjects';
import {mergeInventories} from './mergeInventories';
import {mergeStatistics} from './mergeStatistics';
import {mergeMailboxes} from './mergeMailboxes';
import {mergeStoryEvents} from './mergeStoryEvents';
import {mergeSaveConfigurations} from './mergeSaveConfigurations';
import {mergeWorldEvents} from './mergeWorldEvents';
import {determineSaveOrder} from './determineSaveOrder';
import {collectEjectedPlayerInventoryIds} from './collectEjectedPlayerInventoryIds';
import {selectWrittenFormatSave} from './selectWrittenFormatSave';
import {mergeTerrainLayers} from './mergeTerrainLayers';
import {conformEntryToFormat, FormatConversion} from './conformEntryToFormat';
import {MergedSaveSections} from './MergedSaveSections';
import {MergeWarning} from './MergeWarning';
import {SaveSectionsMerge} from './SaveSectionsMerge';
import {NoGameReleaseOfFormatReleaseError} from '../errors/NoGameReleaseOfFormatReleaseError';
import {compareGameReleases} from '../../../save/domain/rules/compareGameReleases';
import {SaveSections} from '../../../save/domain/save/SaveSections';
import {TerraformationLevelEntry} from '../../../save/domain/save/TerraformationLevelEntry';
import {PlayerEntry} from '../../../save/domain/save/PlayerEntry';
import {SaveFormatFields} from '../../../save/domain/save/SaveFormatFields';
import {GameReleaseValueObject} from '../../../save/domain/valueObjects/GameReleaseValueObject';
import {PlanetUnitsValueObject} from '../../../save/domain/valueObjects/PlanetUnitsValueObject';
import type {SaveSectionName} from '../../../save/domain/save/SaveSectionLocation';

const TERRAFORMATION_LEVEL_FORMAT_FIELDS_AT_GAME_START: Partial<TerraformationLevelEntry> = {unitMagneticStabilizationLevel: 0, specificUnlocks: false};
const PLAYER_FORMAT_FIELDS_AT_GAME_START: Partial<PlayerEntry> = {playerGaugeToxic: 0, playerGaugeDamages: 0};

const NO_FIELD_ADDED = {};

interface FieldsConversion<Entry> extends FormatConversion<Entry> {
  readonly fieldsDropped: readonly (keyof Entry)[];
}

interface FieldsReport {
  readonly droppedFields: readonly string[];
  readonly defaultedFields: readonly string[];
}

interface FormatFieldsReport {
  readonly terraformationLevels: FieldsReport;
  readonly players: FieldsReport;
}

export interface MergeOptions {
  saveDisplayName: string;
  preferLegacyFormat: boolean;
  gameReleases: readonly GameReleaseValueObject[];
  planetUnits: readonly PlanetUnitsValueObject[];
}

export function mergeSaveSections(sectionsA: SaveSections, sectionsB: SaveSections, {saveDisplayName, preferLegacyFormat, gameReleases, planetUnits}: MergeOptions): SaveSectionsMerge {
  const [mainSave, secondarySave] = determineSaveOrder(sectionsA, sectionsB);
  const writtenFormatSave = selectWrittenFormatSave(mainSave, secondarySave, preferLegacyFormat);
  const otherFormatIsMainSave = writtenFormatSave !== mainSave;
  const otherFormatSave = otherFormatIsMainSave ? mainSave : secondarySave;
  const writtenFormatFields = findFormatFields(writtenFormatSave.formatRelease, gameReleases);
  const otherFormatFields = findFormatFields(otherFormatSave.formatRelease, gameReleases);
  const levelsConversion = convertFormatFields(TERRAFORMATION_LEVEL_FORMAT_FIELDS_AT_GAME_START, writtenFormatFields.terraformationLevels, otherFormatFields.terraformationLevels);
  const playersConversion = convertFormatFields(PLAYER_FORMAT_FIELDS_AT_GAME_START, writtenFormatFields.players, otherFormatFields.players);

  const ejectedPlayerIds = collectEjectedPlayerInventoryIds(mainSave.players, secondarySave.players, secondarySave.inventories);
  const mergedPlayers = mergePlayers(mainSave.players, secondarySave.players);
  const mergedLevels = mergeTerraformationLevels(mainSave.terraformationLevels, secondarySave.terraformationLevels);
  const levelsOfOtherFormatOnly = mergedLevels.filter(level => !writtenFormatSave.terraformationLevels.some(writtenLevel => writtenLevel.planetId === level.planetId));
  const playersOfOtherFormat = otherFormatIsMainSave ? mergedPlayers.fromSaveA : mergedPlayers.fromSaveB;

  const sections: MergedSaveSections = {
    formatRelease: writtenFormatSave.formatRelease,
    globalMetadata: mergeGlobalMetadata(mainSave.globalMetadata, secondarySave.globalMetadata),
    terraformationLevels: mergedLevels.map(level => conformEntryToFormat(level, selectConversion(leaveOutUnitsThePlanetLacks(levelsConversion, level.planetId, planetUnits), levelsOfOtherFormatOnly.includes(level)))),
    players: {
      fromSaveA: mergedPlayers.fromSaveA.map(player => conformEntryToFormat(player, selectConversion(playersConversion, otherFormatIsMainSave))),
      fromSaveB: mergedPlayers.fromSaveB.map(player => conformEntryToFormat(player, selectConversion(playersConversion, !otherFormatIsMainSave)))
    },
    worldObjects: mergeWorldObjects(mainSave.worldObjects, secondarySave.worldObjects, ejectedPlayerIds.orphanWorldObjectIds),
    inventories: mergeInventories(mainSave.inventories, secondarySave.inventories, ejectedPlayerIds.orphanInventoryIds),
    statistics: mergeStatistics(mainSave.statistics, secondarySave.statistics),
    mailboxes: mergeMailboxes(mainSave.mailboxes, secondarySave.mailboxes),
    storyEvents: mergeStoryEvents(mainSave.storyEvents, secondarySave.storyEvents),
    saveConfiguration: mergeSaveConfigurations(mainSave.saveConfigurations, secondarySave.saveConfigurations, {
      saveDisplayName,
      declaredVersion: writtenFormatSave.saveConfigurations[0]?.version
    }),
    terrainLayers: mergeTerrainLayers(mainSave, secondarySave, writtenFormatSave),
    worldEvents: mergeWorldEvents(mainSave.worldEvents, secondarySave.worldEvents)
  };

  if (mainSave.formatRelease === secondarySave.formatRelease) {
    return {sections, warnings: [], legacyFormatCouldBeKept: false};
  }

  const formatFieldsReport: FormatFieldsReport = {
    terraformationLevels: reportConversion(levelsConversion, otherFormatSave.terraformationLevels.length > 0, levelsOfOtherFormatOnly.length > 0),
    players: reportConversion(playersConversion, otherFormatSave.players.length > 0, playersOfOtherFormat.length > 0)
  };

  return {
    sections,
    warnings: reportWrittenFormat(sections, otherFormatSave, formatFieldsReport),
    legacyFormatCouldBeKept: !preferLegacyFormat
  };
}

function findFormatFields(formatRelease: string, gameReleases: readonly GameReleaseValueObject[]): SaveFormatFields {
  const gameRelease = gameReleases.find(release => release.release === formatRelease);

  if (gameRelease === undefined) {
    throw new NoGameReleaseOfFormatReleaseError(formatRelease);
  }

  return gameRelease.formatFields;
}

function convertFormatFields<Entry>(
  formatFieldsAtGameStart: Partial<Entry>,
  writtenFormatFields: readonly (keyof Entry)[],
  otherFormatFields: readonly (keyof Entry)[]
): FieldsConversion<Entry> {
  const formatFields = Object.keys(formatFieldsAtGameStart) as (keyof Entry)[];
  const fieldsLeftOut = formatFields.filter(field => !writtenFormatFields.includes(field));
  const fieldsAdded = formatFields.filter(field => writtenFormatFields.includes(field) && !otherFormatFields.includes(field));

  return {
    fieldsLeftOut,
    fieldsAdded: Object.fromEntries(fieldsAdded.map(field => [field, formatFieldsAtGameStart[field]])) as Partial<Entry>,
    fieldsDropped: fieldsLeftOut.filter(field => otherFormatFields.includes(field))
  };
}

function leaveOutUnitsThePlanetLacks(
  conversion: FieldsConversion<TerraformationLevelEntry>,
  planetId: string,
  planetUnits: readonly PlanetUnitsValueObject[]
): FieldsConversion<TerraformationLevelEntry> {
  const isUnitLevel = (field: string) => planetUnits.some(({unitLevelFields}) => unitLevelFields.includes(field as keyof TerraformationLevelEntry));
  const planetHasUnit = (field: string) => planetUnits.some(planet => planet.planetId === planetId && planet.unitLevelFields.includes(field as keyof TerraformationLevelEntry));
  const fieldsAdded = Object.entries(conversion.fieldsAdded).map(([field, value]) => [field, isUnitLevel(field) && !planetHasUnit(field) ? undefined : value]);

  return {...conversion, fieldsAdded: Object.fromEntries(fieldsAdded) as Partial<TerraformationLevelEntry>};
}

function selectConversion<Entry>({fieldsLeftOut, fieldsAdded}: FieldsConversion<Entry>, contributedByOtherFormat: boolean): FormatConversion<Entry> {
  return {fieldsLeftOut, fieldsAdded: contributedByOtherFormat ? fieldsAdded : NO_FIELD_ADDED};
}

function reportConversion<Entry>({fieldsDropped, fieldsAdded}: FieldsConversion<Entry>, otherFormatHasEntries: boolean, entriesReceivedFields: boolean): FieldsReport {
  return {
    droppedFields: otherFormatHasEntries ? fieldsDropped.map(String) : [],
    defaultedFields: entriesReceivedFields ? Object.keys(fieldsAdded) : []
  };
}

function reportWrittenFormat(sections: MergedSaveSections, otherFormatSave: SaveSections, formatFieldsReport: FormatFieldsReport): MergeWarning[] {
  const warnings: MergeWarning[] = [{code: 'merged-save-format', formatRelease: sections.formatRelease}];

  if (sections.terrainLayers === undefined && otherFormatSave.terrainLayers !== undefined) {
    warnings.push({code: 'merged-save-section-dropped', section: 'terrainLayers'});
  }
  warnings.push(
    ...reportFields('merged-save-fields-dropped', 'terraformationLevels', formatFieldsReport.terraformationLevels.droppedFields),
    ...reportFields('merged-save-fields-dropped', 'players', formatFieldsReport.players.droppedFields),
    ...reportFields('merged-save-fields-defaulted', 'terraformationLevels', formatFieldsReport.terraformationLevels.defaultedFields),
    ...reportFields('merged-save-fields-defaulted', 'players', formatFieldsReport.players.defaultedFields)
  );
  if (compareGameReleases(sections.formatRelease, otherFormatSave.formatRelease) < 0) {
    warnings.push({code: 'merged-save-content-newer-than-format', formatRelease: sections.formatRelease, contentRelease: otherFormatSave.formatRelease});
  }

  return warnings;
}

function reportFields(code: 'merged-save-fields-dropped' | 'merged-save-fields-defaulted', section: SaveSectionName, fields: readonly string[]): MergeWarning[] {
  return fields.length === 0 ? [] : [{code, section, fields}];
}
