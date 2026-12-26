import {Accessor, For, Loading, Show} from 'solid-js';
import {PlayersMenuViewModel} from 'core-mapping/display/presentation/viewModels/PlayersMenuViewModel';
import HostBadge from '~/components/players/HostBadge';
import LoadedContent from '~/components/structure/LoadedContent';
import Surface from '~/components/structure/Surface';
import {LoadOutcome} from '~/lib/settleLoad';

interface PlayersMenuProps {
  load: Accessor<LoadOutcome<PlayersMenuViewModel> | undefined>;
}

export default function PlayersMenu(props: PlayersMenuProps) {
  return (
    <Loading>
      <LoadedContent load={props.load} failureTestId="players-menu-failure">
        {(playersMenu) => (
          <ul class="menu-players">
            <For each={playersMenu().players}>
              {(player, index) => (
                <li data-testid={`player-summary-${index()}`}>
                  <Surface>
                    <div class="menu-player">
                      <span class="menu-player-name">{player.name}</span>
                      <Show when={player.hostBadge}>
                        {(hostBadge) => <HostBadge label={hostBadge()}/>}
                      </Show>
                      <Show when={player.planet}>
                        {(planet) => <span class="menu-player-planet">{planet()}</span>}
                      </Show>
                    </div>
                  </Surface>
                </li>
              )}
            </For>
          </ul>
        )}
      </LoadedContent>
    </Loading>
  );
}
