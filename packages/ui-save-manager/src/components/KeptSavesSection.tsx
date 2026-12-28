import {Show} from 'solid-js';
import KeptSavesList from '~/components/KeptSavesList';
import RememberSaves from '~/components/RememberSaves';
import SaveLoadProgress from '~/components/SaveLoadProgress';
import {useKeptSaves} from '~/hooks/useKeptSaves';
import {useLoadedSave} from '~/hooks/useLoadedSave.ts';
import {type SaveLoadHandlers, useSaveLoad} from '~/hooks/useSaveLoad';
import {type KeptSave} from '~/lib/KeptSave';

export default function KeptSavesSection(props: SaveLoadHandlers) {
  const savesHistory = useKeptSaves();
  const loadedSave = useLoadedSave();
  const saveLoad = useSaveLoad(props);

  const loadAgain = ({fileName, fileSize, content}: KeptSave) => {
    void saveLoad.loadSave({fileName, fileSize, readContent: () => content});
  };

  return (
    <section class="kept-saves-section">
      <Show when={savesHistory.isKeepingOffered()}>
        <RememberSaves onConfirm={() => savesHistory.startKeepingSaves(loadedSave.validatedSave())}/>
      </Show>
      <Show when={savesHistory.keptSaves()}>
        {(keptSaves) => (
          <KeptSavesList keptSaves={keptSaves()} isLoading={saveLoad.isLoading()} onLoadAgain={loadAgain} onRemove={savesHistory.removeKeptSave}>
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
