import {Show} from 'solid-js';
import Spinner from '~/components/structure/Spinner';
import {type SaveLoad} from '~/hooks/useSaveLoad';
import {displayRouteCallFailedMessage} from '~/messages/displayRouteMessages';

interface SaveLoadProgressProps {
  saveLoad: SaveLoad;
  testId: string;
}

export default function SaveLoadProgress(props: SaveLoadProgressProps) {
  return (
    <>
      <Show when={props.saveLoad.isLoading()}>
        <Spinner testId={`${props.testId}-busy-indicator`}/>
      </Show>
      <Show when={props.saveLoad.hasLoadCallFailed()}>
        <p class="text-color-danger" data-testid={`${props.testId}-failure-message`}>{displayRouteCallFailedMessage}</p>
      </Show>
    </>
  );
}
