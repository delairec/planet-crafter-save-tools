import {createSignal, Show} from 'solid-js';
import Confirmation from '~/components/structure/Confirmation';
import {useKeptSaves} from '~/hooks/useKeptSaves';
import {useLoadedSave} from '~/hooks/useLoadedSave.ts';
import {
  cancelButtonLabel,
  clearHistoryConfirmationTitle,
  clearHistoryWarning,
  closeTheLoadedSaveLabel,
  confirmClearHistoryButtonLabel,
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
  const [isLoadedSaveToClose, setIsLoadedSaveToClose] = createSignal<boolean>(false);
  const [isStorageStopped, setIsStorageStopped] = createSignal<boolean>(false);
  const [hasRemovalFailed, setHasRemovalFailed] = createSignal<boolean>(false);

  const forgetTheAnswer = () => {
    setIsLoadedSaveToClose(false);
    setIsStorageStopped(false);
    setHasRemovalFailed(false);
  };

  const holdTheDialog = (dialog: HTMLDialogElement) => {
    confirmation = dialog;
    dialog.addEventListener('close', forgetTheAnswer);
    props.ref(dialog);
  };

  const clearHistory = async () => {
    try {
      await savesHistory.clearKeptSaves(isStorageStopped());
      if (isLoadedSaveToClose()) {
        loadedSave.unloadSave();
      }
      confirmation.close();
    } catch (error) {
      console.error(error);
      setHasRemovalFailed(true);
    }
  };

  return (
    <Confirmation ref={holdTheDialog} title={clearHistoryConfirmationTitle} warning={clearHistoryWarning} testId="clear-history">
      <div class="confirmation-options">
        <Show when={loadedSave.isSaveLoaded()}>
          <label class="checkbox-field" data-testid="close-the-loaded-save-label">
            <input type="checkbox" data-testid="close-the-loaded-save" checked={isLoadedSaveToClose()}
                   onChange={(event) => setIsLoadedSaveToClose(event.currentTarget.checked)}/>
            {closeTheLoadedSaveLabel}
          </label>
        </Show>
        <label class="checkbox-field" data-testid="stop-storing-saves-label">
          <input type="checkbox" data-testid="stop-storing-saves" checked={isStorageStopped()}
                 onChange={(event) => setIsStorageStopped(event.currentTarget.checked)}/>
          {stopStoringSavesLabel}
        </label>
      </div>
      <div class="confirmation-choices">
        <button type="button" autofocus data-testid="cancel-clear-history" onClick={() => confirmation.close()}>{cancelButtonLabel}</button>
        <button type="button" class="button-neon-pink" data-testid="confirm-clear-history" onClick={clearHistory}>{confirmClearHistoryButtonLabel}</button>
      </div>
      <Show when={hasRemovalFailed()}>
        <p class="text-color-danger" data-testid="clear-history-failure-message">{keptSavesNotRemovedMessage}</p>
      </Show>
    </Confirmation>
  );
}
