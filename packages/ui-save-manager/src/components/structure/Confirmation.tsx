import {createUniqueId} from 'solid-js';
import {type JSX} from '@solidjs/web';

interface ConfirmationProps {
  title: string;
  warning: string;
  testId: string;
  ref: HTMLDialogElement | ((dialog: HTMLDialogElement) => void);
  children: JSX.Element;
}

export default function Confirmation(props: ConfirmationProps) {
  const titleId = createUniqueId();
  const warningId = createUniqueId();

  return (
    <dialog ref={props.ref} class="confirmation" aria-labelledby={titleId} aria-describedby={warningId}
            data-testid={`${props.testId}-confirmation`}>
      <h4 id={titleId}>{props.title}</h4>
      <p id={warningId} data-testid={`${props.testId}-warning`}>{props.warning}</p>
      {props.children}
    </dialog>
  );
}
