import {createSignal, Show} from 'solid-js';
import Confirmation from '~/components/structure/Confirmation';
import {useKeptSaves} from '~/hooks/useKeptSaves';
import {useLoadedSave} from '~/hooks/useLoadedSave.ts';
import {
  cancelButtonLabel,
  clearHistoryAndCloseTheSaveButtonLabel,
  clearHistoryAndLeaveTheSaveOpenButtonLabel,
  clearHistoryConfirmationTitle,
  clearHistoryWarning,
  confirmButtonLabel,
  keptSavesNotRemovedMessage,
  stopStoringSavesLabel
} from '~/messages/keptSavesMessages';

interface ClearHistoryConfirmationProps {
  ref: (dialog: HTMLDialogElement) => void;
}

export default function ClearHistoryConfirmation(props: ClearHistoryConfirmationProps) {
  let confirmation!: HTMLDialogElement;
  const savesHistory = useKeptSaves();
  const loadedSave = useLoadedSave();
  const [isStorageStopped, setIsStorageStopped] = createSignal<boolean>(false);
  const [hasRemovalFailed, setHasRemovalFailed] = createSignal<boolean>(false);

  const forgetTheAnswer = () => {
    setIsStorageStopped(false);
    setHasRemovalFailed(false);
  };

  const holdTheDialog = (dialog: HTMLDialogElement) => {
    confirmation = dialog;
    dialog.addEventListener('close', forgetTheAnswer);
    props.ref(dialog);
  };

  const clearHistory = async (onCleared: () => void) => {
    try {
      await savesHistory.clearKeptSaves(isStorageStopped());
      onCleared();
      confirmation.close();
    } catch (error) {
      console.error(error);
      setHasRemovalFailed(true);
    }
  };

  const clearHistoryAlone = () => void clearHistory(() => {});
  const clearHistoryAndCloseTheSave = () => void clearHistory(loadedSave.unloadSave);

  return (
    <Confirmation ref={holdTheDialog} title={clearHistoryConfirmationTitle} warning={clearHistoryWarning} testId="clear-history">
      <label class="checkbox-field" data-testid="stop-storing-saves-label">
        <input type="checkbox" data-testid="stop-storing-saves" checked={isStorageStopped()}
               onChange={(event) => setIsStorageStopped(event.currentTarget.checked)}/>
        {stopStoringSavesLabel}
      </label>
      <div class="confirmation-choices">
        <button type="button" autofocus data-testid="cancel-clear-history" onClick={() => confirmation.close()}>{cancelButtonLabel}</button>
        <Show when={loadedSave.isSaveLoaded()} fallback={
          <button type="button" class="button-neon-pink" data-testid="confirm-clear-history" onClick={clearHistoryAlone}>{confirmButtonLabel}</button>
        }>
          <button type="button" class="button-neon-pink" data-testid="clear-history-and-leave-the-save-open"
                  onClick={clearHistoryAlone}>{clearHistoryAndLeaveTheSaveOpenButtonLabel}</button>
          <button type="button" class="button-neon-pink" data-testid="clear-history-and-close-the-save"
                  onClick={clearHistoryAndCloseTheSave}>{clearHistoryAndCloseTheSaveButtonLabel}</button>
        </Show>
      </div>
      <Show when={hasRemovalFailed()}>
        <p class="text-color-danger" data-testid="clear-history-failure-message">{keptSavesNotRemovedMessage}</p>
      </Show>
    </Confirmation>
  );
}
