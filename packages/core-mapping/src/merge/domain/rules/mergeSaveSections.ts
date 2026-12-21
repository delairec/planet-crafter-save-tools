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
import {ConformedEntries, conformEntriesToFormat} from './conformEntriesToFormat';
import {MergedSaveSections} from './MergedSaveSections';
import {MergeWarning} from './MergeWarning';
import {SaveSectionsMerge} from './SaveSectionsMerge';
import {compareGameReleases} from '../../../save/domain/rules/compareGameReleases';
import {SaveSections} from '../../../save/domain/save/SaveSections';
import {TerraformationLevelEntry} from '../../../save/domain/save/TerraformationLevelEntry';
import {PlayerEntry} from '../../../save/domain/save/PlayerEntry';
import type {SaveSectionName} from '../../../save/domain/save/SaveSectionLocation';

const TERRAFORMATION_LEVEL_FORMAT_FIELDS_AT_GAME_START: Partial<TerraformationLevelEntry> = {unitMagneticStabilizationLevel: 0, specificUnlocks: false};
const PLAYER_FORMAT_FIELDS_AT_GAME_START: Partial<PlayerEntry> = {playerGaugeToxic: 0, playerGaugeDamages: 0};

interface ConformedSections {
  readonly terraformationLevels: ConformedEntries<TerraformationLevelEntry>;
  readonly players: ConformedEntries<PlayerEntry>;
}

export interface MergeOptions {
  saveDisplayName: string;
  preferLegacyFormat: boolean;
}

export function mergeSaveSections(sectionsA: SaveSections, sectionsB: SaveSections, {saveDisplayName, preferLegacyFormat}: MergeOptions): SaveSectionsMerge {
  const [mainSave, secondarySave] = determineSaveOrder(sectionsA, sectionsB);
  const writtenFormatSave = selectWrittenFormatSave(mainSave, secondarySave, preferLegacyFormat);

  const ejectedPlayerIds = collectEjectedPlayerInventoryIds(mainSave.players, secondarySave.players, secondarySave.inventories);
  const mergedPlayers = mergePlayers(mainSave.players, secondarySave.players);
  const conformedSections: ConformedSections = {
    terraformationLevels: conformEntriesToFormat(
      mergeTerraformationLevels(mainSave.terraformationLevels, secondarySave.terraformationLevels),
      writtenFormatSave.terraformationLevels[0],
      TERRAFORMATION_LEVEL_FORMAT_FIELDS_AT_GAME_START
    ),
    players: conformEntriesToFormat([...mergedPlayers.fromSaveA, ...mergedPlayers.fromSaveB], writtenFormatSave.players[0], PLAYER_FORMAT_FIELDS_AT_GAME_START)
  };

  const sections: MergedSaveSections = {
    formatRelease: writtenFormatSave.formatRelease,
    globalMetadata: mergeGlobalMetadata(mainSave.globalMetadata, secondarySave.globalMetadata),
    terraformationLevels: conformedSections.terraformationLevels.entries,
    players: {
      fromSaveA: conformedSections.players.entries.slice(0, mergedPlayers.fromSaveA.length),
      fromSaveB: conformedSections.players.entries.slice(mergedPlayers.fromSaveA.length)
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

  const otherFormatSave = writtenFormatSave === mainSave ? secondarySave : mainSave;

  return {
    sections,
    warnings: reportWrittenFormat(sections, otherFormatSave, conformedSections),
    legacyFormatCouldBeKept: !preferLegacyFormat
  };
}

function reportWrittenFormat(sections: MergedSaveSections, otherFormatSave: SaveSections, conformedSections: ConformedSections): MergeWarning[] {
  const warnings: MergeWarning[] = [{code: 'merged-save-format', formatRelease: sections.formatRelease}];

  if (sections.terrainLayers === undefined && otherFormatSave.terrainLayers !== undefined) {
    warnings.push({code: 'merged-save-section-dropped', section: 'terrainLayers'});
  }
  warnings.push(
    ...reportFields('merged-save-fields-dropped', 'terraformationLevels', conformedSections.terraformationLevels.droppedFields),
    ...reportFields('merged-save-fields-dropped', 'players', conformedSections.players.droppedFields),
    ...reportFields('merged-save-fields-defaulted', 'terraformationLevels', conformedSections.terraformationLevels.defaultedFields),
    ...reportFields('merged-save-fields-defaulted', 'players', conformedSections.players.defaultedFields)
  );
  if (compareGameReleases(sections.formatRelease, otherFormatSave.formatRelease) < 0) {
    warnings.push({code: 'merged-save-content-newer-than-format', formatRelease: sections.formatRelease, contentRelease: otherFormatSave.formatRelease});
  }

  return warnings;
}

function reportFields(code: 'merged-save-fields-dropped' | 'merged-save-fields-defaulted', section: SaveSectionName, fields: readonly string[]): MergeWarning[] {
  return fields.length === 0 ? [] : [{code, section, fields}];
}
