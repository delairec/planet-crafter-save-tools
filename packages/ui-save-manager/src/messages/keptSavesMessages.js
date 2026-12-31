export const rememberSavesButtonLabel = 'Remember saves';
export const rememberSavesConfirmationTitle = 'Remember saves in this browser?';
export const rememberSavesWarning = 'The saves you load, player names included, will stay in this browser, where anyone using this computer can open them.';
export const retentionDelaysTitle = 'Keep each save for';
export const retentionDelaysNote = 'A kept save is removed once this delay has passed since you last loaded it. Your browser may remove it sooner.';
export const confirmButtonLabel = 'Confirm';
export const cancelButtonLabel = 'Cancel';
export const keptSavesTitle = 'Saves kept in this browser';
export const noKeptSaveMessage = 'No save is kept yet. The next saves you load will be listed here.';
export const loadKeptSaveAgainButtonLabel = 'Load again';
export const keptSavesStorageFailedMessage = 'The saves kept in this browser are out of reach.';
export const loadedSaveNotKeptMessage = 'The last save you loaded could not be kept in this browser.';
export const keptSaveNotRemovedMessage = 'The save could not be removed from this browser.';
export const expiredSaveNotRemovedMessage = 'A save kept past its delay could not be removed from this browser.';
export const clearHistoryButtonLabel = 'Clear history';
export const clearHistoryConfirmationTitle = 'Clear the saves kept in this browser?';
export const clearHistoryWarning = 'Every save kept in this browser will be removed. The save files on this computer are left untouched.';
export const stopStoringSavesLabel = 'Stop storing saves in this browser';
export const clearHistoryAndCloseTheSaveButtonLabel = 'Clear and close the loaded save';
export const clearHistoryAndLeaveTheSaveOpenButtonLabel = 'Clear and leave the loaded save open';
export const keptSavesNotRemovedMessage = 'The saves could not be removed from this browser.';

/** @param {number} delayInDays */
export const resolveRetentionDelayLabel = (delayInDays) => `${delayInDays} days`;

/** @param {string} loadDate */
export const resolveKeptSaveLoadDateLabel = (loadDate) => `Loaded on ${loadDate}`;

/**
 * @param {string} fileName
 * @param {string} loadDate
 */
export const resolveRemoveKeptSaveButtonLabel = (fileName, loadDate) => `Remove ${fileName}, loaded on ${loadDate}, from this browser`;
