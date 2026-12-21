/** @import { SaveSectionNameResponse } from '../../../save/application/responses/SaveSectionNameResponse' */
import {saveSectionLabels} from '../../../save/presentation/messages/saveSectionLabels.js';

export const unknownMergeWarningMessage = 'The merge raised a warning that has no description.';

/**
 * @param {{formatRelease: string}} mergedSaveFormat
 * @returns {string}
 */
export function formatMergedSaveFormatWarningMessage({formatRelease}) {
  return `The two saves carry different formats; the merged save is written in the format of release ${formatRelease}.`;
}

/**
 * @param {{section: SaveSectionNameResponse}} droppedSection
 * @returns {string}
 */
export function formatMergedSaveSectionDroppedWarningMessage({section}) {
  return `Writing that format dropped the ${saveSectionLabels[section]} section.`;
}

/**
 * @param {{section: SaveSectionNameResponse, fields: readonly string[]}} droppedFields
 * @returns {string}
 */
export function formatMergedSaveFieldsDroppedWarningMessage({section, fields}) {
  return `Writing that format dropped from the ${saveSectionLabels[section]} section the fields it does not carry: ${fields.join(', ')}.`;
}

/**
 * @param {{section: SaveSectionNameResponse, fields: readonly string[]}} defaultedFields
 * @returns {string}
 */
export function formatMergedSaveFieldsDefaultedWarningMessage({section, fields}) {
  return `Writing that format set in the ${saveSectionLabels[section]} section the fields the other save lacks to the value the game starts them at: ${fields.join(', ')}.`;
}

/**
 * @param {{formatRelease: string, contentRelease: string}} newerContent
 * @returns {string}
 */
export function formatMergedSaveContentNewerThanFormatWarningMessage({formatRelease, contentRelease}) {
  return `The merged save carries content of a save written in the format of release ${contentRelease} or a later one; the tool dropped none of it, but a game of release ${formatRelease} may not know every object, item or planet it names and may drop them when it loads the save.`;
}
