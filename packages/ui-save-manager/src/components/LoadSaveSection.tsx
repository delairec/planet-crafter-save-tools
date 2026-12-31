import {createSignal, onSettled, Show} from 'solid-js';
import SaveLoadProgress from '~/components/SaveLoadProgress';
import DropZone from '~/components/structure/DropZone';
import SaveFileField from '~/components/structure/SaveFileField';
import SectionTitle from '~/components/structure/SectionTitle';
import {type SaveLoadHandlers, useSaveLoad} from '~/hooks/useSaveLoad';
import {selectFileInInput} from '~/lib/selectFileInInput';
import {
  displayRouteDisplayTitle,
  displayRouteFileInputLabel,
  displayRouteHint,
  displayRouteLoadingLabel,
  displayRouteSubmitButtonLabel
} from '~/messages/displayRouteMessages';
import {saveDropHint, tooManyFilesForOneSaveMessage} from '~/messages/dropZoneMessages';

export default function LoadSaveSection(props: SaveLoadHandlers) {
  let fileInputElement!: HTMLInputElement;

  const [isReady, setIsReady] = createSignal<boolean>(false);
  onSettled(() => {
    setIsReady(true);
  });

  const [file, setFile] = createSignal<File | null>(null);
  const saveLoad = useSaveLoad(props);

  const handleFileChange = (event: Event & {currentTarget: HTMLInputElement}) => {
    saveLoad.clearLastLoad();
    setFile(event.currentTarget.files?.[0] ?? null);
  };

  const handleVisualize = async () => {
    const selectedFile = file();
    if (!selectedFile) {
      return;
    }

    await saveLoad.loadSave({fileName: selectedFile.name, fileSize: selectedFile.size, readContent: () => selectedFile.text()});
  };

  return (
    <>
      <SectionTitle testId="display-title" hint={displayRouteHint}>{displayRouteDisplayTitle}</SectionTitle>
      <Show when={isReady()} fallback={<p class="text-color-muted">{displayRouteLoadingLabel}</p>}>
        <div class="card save-form">
          <DropZone label={displayRouteDisplayTitle} testId="display-area" maximumFileCount={1}
                    tooManyFilesMessage={tooManyFilesForOneSaveMessage} class="save-drop-area" holdsAFile={!!file()}
                    onFilesDropped={(files) => selectFileInInput(fileInputElement, files[0])}>
            <SaveFileField label={displayRouteFileInputLabel} testId="save-file" ref={fileInputElement} onChange={handleFileChange}/>
            <p class="text-color-muted" data-testid="display-drop-hint">{saveDropHint}</p>
          </DropZone>
          <div class="save-form-actions">
            <button class="button-neon-pink save-form-submit" data-testid="visualize" onClick={handleVisualize}
                    disabled={!file() || saveLoad.isLoading()}>{displayRouteSubmitButtonLabel}</button>
          </div>
          <SaveLoadProgress saveLoad={saveLoad} testId="display"/>
        </div>
      </Show>
    </>
  );
}
