import {Accessor, createContext, createMemo, createSignal} from "solid-js";
import {type JSX} from "@solidjs/web";
import {SaveValidationMessageViewModel} from "core-mapping/save/presentation/viewModels/SaveValidationMessageViewModel";
import {
  loadConfigurationPageController,
  loadOverviewPageController,
  loadPowerPageController,
  loadPlayersMenuController,
  loadSaveIdentityController,
  loadTerraformationPageController,
  loadPlayersPageController
} from "core-mapping/display/composition/compositionRoot";
import {OverviewPageViewModel} from "core-mapping/display/presentation/viewModels/OverviewPageViewModel";
import {ConfigurationPageViewModel} from "core-mapping/display/presentation/viewModels/ConfigurationPageViewModel";
import {PowerPageViewModel} from "core-mapping/display/presentation/viewModels/PowerPageViewModel";
import {TerraformationPageViewModel} from "core-mapping/display/presentation/viewModels/TerraformationPageViewModel";
import {PlayersPageViewModel} from "core-mapping/display/presentation/viewModels/PlayersPageViewModel";
import {SaveIdentityViewModel} from "core-mapping/display/presentation/viewModels/SaveIdentityViewModel";
import {PlayersMenuViewModel} from "core-mapping/display/presentation/viewModels/PlayersMenuViewModel";
import {type KeptSave} from "~/lib/KeptSave";
import {LoadOutcome, settleLoad} from "~/lib/settleLoad";

export interface LoadedSaveViewModels {
  configurationPage: Accessor<LoadOutcome<ConfigurationPageViewModel> | undefined>;
  powerPage: Accessor<LoadOutcome<PowerPageViewModel> | undefined>;
  terraformationPage: Accessor<LoadOutcome<TerraformationPageViewModel> | undefined>;
  playersPage: Accessor<LoadOutcome<PlayersPageViewModel> | undefined>;
  saveIdentity: Accessor<LoadOutcome<SaveIdentityViewModel> | undefined>;
  playersMenu: Accessor<LoadOutcome<PlayersMenuViewModel> | undefined>;
  overviewPage: Accessor<LoadOutcome<OverviewPageViewModel> | undefined>;
}
export interface ValidatedSave extends KeptSave {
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

function createLoadOutcome<ViewModel>(
  validatedSave: Accessor<ValidatedSave | null>,
  load: (save: ValidatedSave) => Promise<ViewModel>
): Accessor<LoadOutcome<ViewModel> | undefined> {
  return createMemo(() => {
    const save = validatedSave();
    return save ? settleLoad(load(save)) : undefined;
  });
}

export function LoadedSaveProvider(props: LoadedSaveProviderProps) {
  const [validatedSave, setValidatedSave] = createSignal<ValidatedSave | null>(null);
  const validatedContent = () => validatedSave()?.content ?? null;

  const configurationPage = createLoadOutcome(validatedSave, ({content}) => loadConfigurationPageController.loadConfigurationPage(content));
  const powerPage = createLoadOutcome(validatedSave, ({content}) => loadPowerPageController.loadPowerPage(content));
  const terraformationPage = createLoadOutcome(validatedSave, ({content}) => loadTerraformationPageController.loadTerraformationPage(content));
  const playersPage = createLoadOutcome(validatedSave, ({content}) => loadPlayersPageController.loadPlayersPage(content));
  const overviewPage = createLoadOutcome(validatedSave, ({content, fileName, fileSize}) =>
    loadOverviewPageController.loadOverviewPage({content, fileName, fileSize}));
  const saveIdentity = createLoadOutcome(validatedSave, ({content, fileName}) => loadSaveIdentityController.loadSaveIdentity(content, fileName));
  const playersMenu = createLoadOutcome(validatedSave, ({content}) => loadPlayersMenuController.loadPlayersMenu(content));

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
