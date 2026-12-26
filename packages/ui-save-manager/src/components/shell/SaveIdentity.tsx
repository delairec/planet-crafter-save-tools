import {Accessor, Loading, Show} from 'solid-js';
import {type JSX} from '@solidjs/web';
import {SaveIdentityViewModel} from 'core-mapping/display/presentation/viewModels/SaveIdentityViewModel';
import LoadedContent from '~/components/structure/LoadedContent';
import Surface from '~/components/structure/Surface';
import {LoadOutcome} from '~/lib/settleLoad';
import {saveIdentityLabel} from '~/messages/shellMessages';

interface SaveIdentityProps {
  load: Accessor<LoadOutcome<SaveIdentityViewModel> | undefined>;
  testId: string;
  children?: JSX.Element;
}

export default function SaveIdentity(props: SaveIdentityProps) {
  return (
    <Loading>
      <section class="menu-identity" aria-label={saveIdentityLabel} data-testid={props.testId}>
        <Surface bordered>
          <LoadedContent load={props.load} failureTestId={`${props.testId}-failure`}>
            {(saveIdentity) => (<>
              <p class="menu-identity-file" data-testid="save-identity-file-name">{saveIdentity().fileName}</p>
              <Show when={saveIdentity().displayName}>
                {(displayName) => <p class="menu-identity-detail" data-testid="save-identity-display-name">{displayName()}</p>}
              </Show>
              <Show when={saveIdentity().mode}>
                {(mode) => <p class="menu-identity-detail" data-testid="save-identity-mode">{mode()}</p>}
              </Show>
              <Show when={saveIdentity().gameRelease}>
                {(gameRelease) => <p class="menu-identity-detail" data-testid="save-identity-game-release">{gameRelease()}</p>}
              </Show>
            </>)}
          </LoadedContent>
          {props.children}
        </Surface>
      </section>
    </Loading>
  );
}
