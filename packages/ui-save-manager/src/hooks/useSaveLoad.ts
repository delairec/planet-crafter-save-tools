import {Accessor, createSignal, onCleanup} from 'solid-js';
import {loadAndValidateSaveFileController} from 'core-mapping/validation/composition/compositionRoot';
import {SaveValidationMessageViewModel} from 'core-mapping/save/presentation/viewModels/SaveValidationMessageViewModel';
import {yieldToPaint} from '~/lib/yieldToPaint';

export interface SaveToLoad {
  fileName: string;
  fileSize: number;
  readContent: () => string | Promise<string>;
}

export interface LoadSaveResult {
  fileName: string;
  fileSize: number;
  content: string;
  isValid: boolean;
  errors: SaveValidationMessageViewModel[];
  warnings: SaveValidationMessageViewModel[];
}

export interface SaveLoadHandlers {
  onLoadStarted: () => void;
  onLoadResult: (result: LoadSaveResult) => void;
}

export interface SaveLoad {
  isLoading: Accessor<boolean>;
  hasLoadCallFailed: Accessor<boolean>;
  clearLastLoad: () => void;
  loadSave: (save: SaveToLoad) => Promise<void>;
}

export function useSaveLoad(handlers: SaveLoadHandlers): SaveLoad {
  let isDisposed = false;
  onCleanup(() => {
    isDisposed = true;
  });

  const [isLoading, setIsLoading] = createSignal<boolean>(false);
  const [hasLoadCallFailed, setHasLoadCallFailed] = createSignal<boolean>(false);

  const clearLastLoad = () => {
    setHasLoadCallFailed(false);
    handlers.onLoadStarted();
  };

  const loadSave = async ({fileName, fileSize, readContent}: SaveToLoad) => {
    clearLastLoad();
    setIsLoading(true);
    try {
      await yieldToPaint();

      const content = await readContent();
      const viewModel = await loadAndValidateSaveFileController.loadAndValidateSaveFile(fileName, content);

      if (!isDisposed) {
        handlers.onLoadResult({
          fileName,
          fileSize,
          content,
          isValid: viewModel.status === 'valid',
          errors: viewModel.errors,
          warnings: viewModel.warnings
        });
      }
    } catch (error) {
      console.error(error);
      setHasLoadCallFailed(true);
    } finally {
      setIsLoading(false);
    }
  };

  return {isLoading, hasLoadCallFailed, clearLastLoad, loadSave};
}
