import {createUniqueId, For, Show} from 'solid-js';
import {type JSX} from '@solidjs/web';
import Card from '~/components/structure/Card';
import IconButton from '~/components/structure/IconButton';
import {formatLoadDate} from '~/lib/formatLoadDate';
import {type KeptSave} from '~/lib/KeptSave';
import {
  keptSavesTitle,
  loadKeptSaveAgainButtonLabel,
  noKeptSaveMessage,
  resolveKeptSaveLoadDateLabel,
  resolveRemoveKeptSaveButtonLabel
} from '~/messages/keptSavesMessages';
import {crossIcon} from '~/messages/shellMessages';

interface KeptSavesListProps {
  keptSaves: KeptSave[];
  isLoading: boolean;
  onLoadAgain: (keptSave: KeptSave) => void;
  onRemove: (keptSave: KeptSave) => void;
  children: JSX.Element;
}

export default function KeptSavesList(props: KeptSavesListProps) {
  const listId = createUniqueId();

  return (
    <Card title={keptSavesTitle} testId="kept-saves">
      <Show when={props.keptSaves.length > 0} fallback={<p class="text-color-muted" data-testid="kept-saves-empty">{noKeptSaveMessage}</p>}>
        <ul class="saves-list kept-saves-list">
          <For each={props.keptSaves}>
            {(keptSave, index) => (
              <li class="saves-list-item">
                <code id={`${listId}-file-name-${index()}`} class="kept-save-file-name" data-testid={`kept-save-file-name-${index()}`}>{keptSave.fileName}</code>
                <span id={`${listId}-load-date-${index()}`} data-testid={`kept-save-load-date-${index()}`}>{resolveKeptSaveLoadDateLabel(formatLoadDate(keptSave.loadedAt))}</span>
                <span class="kept-save-actions">
                  <button type="button" id={`${listId}-load-again-${index()}`} class="button-compact" data-testid={`kept-save-load-again-${index()}`}
                          aria-labelledby={`${listId}-load-again-${index()} ${listId}-file-name-${index()} ${listId}-load-date-${index()}`}
                          disabled={props.isLoading} onClick={() => props.onLoadAgain(keptSave)}>{loadKeptSaveAgainButtonLabel}</button>
                  <IconButton icon={crossIcon} label={resolveRemoveKeptSaveButtonLabel(keptSave.fileName, formatLoadDate(keptSave.loadedAt))} testId={`kept-save-remove-${index()}`}
                              onClick={() => props.onRemove(keptSave)} disabled={false}/>
                </span>
              </li>
            )}
          </For>
        </ul>
      </Show>
      {props.children}
    </Card>
  );
}
