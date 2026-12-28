import {createUniqueId} from 'solid-js';
import {
  cancelRememberSavesButtonLabel,
  confirmRememberSavesButtonLabel,
  rememberSavesButtonLabel,
  rememberSavesConfirmationTitle,
  rememberSavesWarning
} from '~/messages/keptSavesMessages';

interface RememberSavesProps {
  onConfirm: () => void;
}

export default function RememberSaves(props: RememberSavesProps) {
  let confirmation!: HTMLDialogElement;
  const titleId = createUniqueId();
  const warningId = createUniqueId();

  const handleConfirm = () => {
    confirmation.close();
    props.onConfirm();
  };

  return (
    <>
      <button type="button" data-testid="remember-saves" onClick={() => confirmation.showModal()}>{rememberSavesButtonLabel}</button>
      <dialog ref={confirmation} class="remember-saves-confirmation" aria-labelledby={titleId} aria-describedby={warningId}
              data-testid="remember-saves-confirmation">
        <h4 id={titleId}>{rememberSavesConfirmationTitle}</h4>
        <p id={warningId} data-testid="remember-saves-warning">{rememberSavesWarning}</p>
        <div class="remember-saves-choices">
          <button type="button" data-testid="cancel-remember-saves" onClick={() => confirmation.close()}>{cancelRememberSavesButtonLabel}</button>
          <button type="button" class="button-neon-pink" data-testid="confirm-remember-saves" onClick={handleConfirm}>{confirmRememberSavesButtonLabel}</button>
        </div>
      </dialog>
    </>
  );
}
