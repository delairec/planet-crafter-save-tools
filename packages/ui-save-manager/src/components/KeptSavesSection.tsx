import {Show} from 'solid-js';
import KeptSavesList from '~/components/KeptSavesList';
import RememberSaves from '~/components/RememberSaves';
import SaveLoadProgress from '~/components/SaveLoadProgress';
import {useHistoryClearing} from '~/hooks/useHistoryClearing';
import {useKeptSaves} from '~/hooks/useKeptSaves';
import {useLoadedSave} from '~/hooks/useLoadedSave.ts';
import {type SaveLoadHandlers, useSaveLoad} from '~/hooks/useSaveLoad';
import {type KeptSave} from '~/lib/KeptSave';
import {clearHistoryButtonLabel} from '~/messages/keptSavesMessages';

export default function KeptSavesSection(props: SaveLoadHandlers) {
  const savesHistory = useKeptSaves();
  const loadedSave = useLoadedSave();
  const historyClearing = useHistoryClearing();
  const saveLoad = useSaveLoad(props);

  const loadAgain = (keptSave: KeptSave) => {
    if (!savesHistory.hideExpiredSaves()?.saves.includes(keptSave)) {
      return;
    }

    const {fileName, fileSize, content} = keptSave;
    void saveLoad.loadSave({fileName, fileSize, readContent: () => content});
  };

  return (
    <section class="kept-saves-section">
      <Show when={savesHistory.isKeepingOffered()}>
        <RememberSaves onConfirm={(retentionDelayInDays) => savesHistory.startKeepingSaves(loadedSave.validatedSave(), retentionDelayInDays)}/>
      </Show>
      <Show when={savesHistory.keptSaves()}>
        {(keptSaves) => (
          <KeptSavesList keptSaves={keptSaves().saves} isLoading={saveLoad.isLoading()} onLoadAgain={loadAgain} onRemove={savesHistory.removeKeptSave}>
            <button type="button" class="button-compact kept-saves-clear-history" data-testid="kept-saves-clear-history"
                    onClick={historyClearing.askForConfirmation}>{clearHistoryButtonLabel}</button>
            <SaveLoadProgress saveLoad={saveLoad} testId="kept-saves"/>
          </KeptSavesList>
        )}
      </Show>
      <Show when={savesHistory.storageFailureMessage()}>
        {(storageFailureMessage) => (
          <p class="text-color-danger" data-testid="kept-saves-storage-failure-message">{storageFailureMessage()}</p>
        )}
      </Show>
    </section>
  );
}
