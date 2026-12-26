import {Accessor, createContext, createMemo, createSignal} from "solid-js";
import {type JSX} from "@solidjs/web";
import {SaveValidationMessageViewModel} from "core-mapping/save/presentation/viewModels/SaveValidationMessageViewModel";
import {
  loadConfigurationPageController,
  loadPowerPageController,
  loadPlayersMenuController,
  loadSaveIdentityController,
  loadTerraformationPageController,
  loadPlayersPageController
} from "core-mapping/display/composition/compositionRoot";
import {loadOverviewPageController} from "core-mapping/display/composition/compositionRoot";
import {OverviewPageViewModel} from "core-mapping/display/presentation/viewModels/OverviewPageViewModel";
import {ConfigurationPageViewModel} from "core-mapping/display/presentation/viewModels/ConfigurationPageViewModel";
import {PowerPageViewModel} from "core-mapping/display/presentation/viewModels/PowerPageViewModel";
import {TerraformationPageViewModel} from "core-mapping/display/presentation/viewModels/TerraformationPageViewModel";
import {PlayersPageViewModel} from "core-mapping/display/presentation/viewModels/PlayersPageViewModel";
import {SaveIdentityViewModel} from "core-mapping/display/presentation/viewModels/SaveIdentityViewModel";
import {PlayersMenuViewModel} from "core-mapping/display/presentation/viewModels/PlayersMenuViewModel";

export type LoadedPage<ViewModel> = {status: 'ready'; viewModel: ViewModel} | {status: 'failed'; error: unknown};

export interface LoadedSaveViewModels {
  configurationPage: Accessor<LoadedPage<ConfigurationPageViewModel> | undefined>;
  powerPage: Accessor<LoadedPage<PowerPageViewModel> | undefined>;
  terraformationPage: Accessor<LoadedPage<TerraformationPageViewModel> | undefined>;
  playersPage: Accessor<LoadedPage<PlayersPageViewModel> | undefined>;
  saveIdentity: Accessor<SaveIdentityViewModel | undefined>;
  playersMenu: Accessor<PlayersMenuViewModel | undefined>;
  overviewPage: Accessor<LoadedPage<OverviewPageViewModel> | undefined>;
}
export interface ValidatedSave {
  content: string;
  fileName: string;
  fileSize: number;
  warnings: SaveValidationMessageViewModel[];
}

export interface LoadedSave {
  validatedSave: Accessor<ValidatedSave | null>;
  warnings: Accessor<SaveValidationMessageViewModel[]>;
  isSaveLoaded: Accessor<boolean>;
  loadSave: (save: ValidatedSave) => void;
  unloadSave: () => void;
  viewModels: LoadedSaveViewModels;
}

export const LoadedSaveContext = createContext<LoadedSave>();

interface LoadedSaveProviderProps {
  children: JSX.Element;
}

async function settlePage<ViewModel>(loading: Promise<ViewModel>): Promise<LoadedPage<ViewModel>> {
  try {
    return {status: 'ready', viewModel: await loading};
  } catch (error) {
    return {status: 'failed', error};
  }
}

function createLoadedPage<ViewModel>(
  validatedSave: Accessor<ValidatedSave | null>,
  loadPage: (save: ValidatedSave) => Promise<ViewModel>
): Accessor<LoadedPage<ViewModel> | undefined> {
  return createMemo(() => {
    const save = validatedSave();
    return save ? settlePage(loadPage(save)) : undefined;
  });
}

export function LoadedSaveProvider(props: LoadedSaveProviderProps) {
  const [validatedSave, setValidatedSave] = createSignal<ValidatedSave | null>(null);
  const validatedContent = () => validatedSave()?.content ?? null;

  const configurationPage = createLoadedPage(validatedSave, ({content}) => loadConfigurationPageController.loadConfigurationPage(content));
  const powerPage = createLoadedPage(validatedSave, ({content}) => loadPowerPageController.loadPowerPage(content));
  const terraformationPage = createLoadedPage(validatedSave, ({content}) => loadTerraformationPageController.loadTerraformationPage(content));
  const playersPage = createLoadedPage(validatedSave, ({content}) => loadPlayersPageController.loadPlayersPage(content));
  const overviewPage = createLoadedPage(validatedSave, ({content, fileName, fileSize}) =>
    loadOverviewPageController.loadOverviewPage({content, fileName, fileSize}));
  const saveIdentity = createMemo(() => {
    const save = validatedSave();
    return save ? loadSaveIdentityController.loadSaveIdentity(save.content, save.fileName) : undefined;
  });
  const playersMenu = createMemo(() => {
    const save = validatedSave();
    return save ? loadPlayersMenuController.loadPlayersMenu(save.content) : undefined;
  });

  const loadedSave: LoadedSave = {
    validatedSave,
    warnings: () => validatedSave()?.warnings ?? [],
    isSaveLoaded: () => validatedContent() !== null,
    loadSave: setValidatedSave,
    unloadSave: () => setValidatedSave(null),
    viewModels: {
      configurationPage, powerPage, terraformationPage, playersPage, saveIdentity, playersMenu, overviewPage
    }
  };

  return <LoadedSaveContext value={loadedSave}>{props.children}</LoadedSaveContext>;
}
