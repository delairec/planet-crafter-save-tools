export const rememberSavesButtonLabel = 'Remember saves';
export const rememberSavesConfirmationTitle = 'Remember saves in this browser?';
export const rememberSavesWarning = 'The saves you load, player names included, will stay in this browser, where anyone using this computer can open them.';
export const confirmRememberSavesButtonLabel = 'Confirm';
export const cancelRememberSavesButtonLabel = 'Cancel';
export const keptSavesTitle = 'Saves kept in this browser';
export const noKeptSaveMessage = 'No save is kept yet. The next saves you load will be listed here.';
export const loadKeptSaveAgainButtonLabel = 'Load again';
export const keptSavesStorageFailedMessage = 'The saves kept in this browser are out of reach.';

/** @param {string} loadDate */
export const resolveKeptSaveLoadDateLabel = (loadDate) => `Loaded on ${loadDate}`;

/** @param {string} fileName */
export const resolveRemoveKeptSaveButtonLabel = (fileName) => `Remove ${fileName} from this browser`;
