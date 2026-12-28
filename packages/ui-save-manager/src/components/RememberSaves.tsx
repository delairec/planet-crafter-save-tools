import {createSignal} from 'solid-js';
import RetentionDelayChoice from '~/components/RetentionDelayChoice';
import Confirmation from '~/components/structure/Confirmation';
import {PRESELECTED_RETENTION_DELAY_IN_DAYS, type RetentionDelayInDays} from '~/lib/retentionDelays';
import {
  cancelButtonLabel,
  confirmButtonLabel,
  rememberSavesButtonLabel,
  rememberSavesConfirmationTitle,
  rememberSavesWarning
} from '~/messages/keptSavesMessages';

interface RememberSavesProps {
  onConfirm: (retentionDelayInDays: RetentionDelayInDays) => void;
}

export default function RememberSaves(props: RememberSavesProps) {
  let confirmation!: HTMLDialogElement;
  const [chosenDelayInDays, setChosenDelayInDays] = createSignal<RetentionDelayInDays>(PRESELECTED_RETENTION_DELAY_IN_DAYS);

  const holdTheDialog = (dialog: HTMLDialogElement) => {
    confirmation = dialog;
    dialog.addEventListener('close', () => setChosenDelayInDays(PRESELECTED_RETENTION_DELAY_IN_DAYS));
  };

  const handleConfirm = () => {
    props.onConfirm(chosenDelayInDays());
    confirmation.close();
  };

  return (
    <>
      <button type="button" data-testid="remember-saves" onClick={() => confirmation.showModal()}>{rememberSavesButtonLabel}</button>
      <Confirmation ref={holdTheDialog} title={rememberSavesConfirmationTitle} warning={rememberSavesWarning} testId="remember-saves">
        <RetentionDelayChoice chosenDelayInDays={chosenDelayInDays()} onChoose={setChosenDelayInDays}/>
        <div class="confirmation-choices">
          <button type="button" autofocus data-testid="cancel-remember-saves" onClick={() => confirmation.close()}>{cancelButtonLabel}</button>
          <button type="button" class="button-neon-pink" data-testid="confirm-remember-saves" onClick={handleConfirm}>{confirmButtonLabel}</button>
        </div>
      </Confirmation>
    </>
  );
}
