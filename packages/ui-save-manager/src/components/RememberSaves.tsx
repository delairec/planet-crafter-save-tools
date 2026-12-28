import Confirmation from '~/components/structure/Confirmation';
import {
  cancelButtonLabel,
  confirmButtonLabel,
  rememberSavesButtonLabel,
  rememberSavesConfirmationTitle,
  rememberSavesWarning
} from '~/messages/keptSavesMessages';

interface RememberSavesProps {
  onConfirm: () => void;
}

export default function RememberSaves(props: RememberSavesProps) {
  let confirmation!: HTMLDialogElement;

  const handleConfirm = () => {
    confirmation.close();
    props.onConfirm();
  };

  return (
    <>
      <button type="button" data-testid="remember-saves" onClick={() => confirmation.showModal()}>{rememberSavesButtonLabel}</button>
      <Confirmation ref={confirmation} title={rememberSavesConfirmationTitle} warning={rememberSavesWarning} testId="remember-saves">
        <div class="confirmation-choices">
          <button type="button" data-testid="cancel-remember-saves" onClick={() => confirmation.close()}>{cancelButtonLabel}</button>
          <button type="button" class="button-neon-pink" data-testid="confirm-remember-saves" onClick={handleConfirm}>{confirmButtonLabel}</button>
        </div>
      </Confirmation>
    </>
  );
}
