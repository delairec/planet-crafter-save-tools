import {createSignal} from 'solid-js';
import {useNavigate} from '@solidjs/router';
import Breadcrumb from '~/components/shell/Breadcrumb';
import KeptSavesSection from '~/components/KeptSavesSection';
import LoadSaveSection from '~/components/LoadSaveSection';
import LoadSaveResultSection from '~/components/LoadSaveResultSection';
import {useKeptSaves} from '~/hooks/useKeptSaves';
import {useLoadedSave} from '~/hooks/useLoadedSave.ts';
import {type LoadSaveResult} from '~/hooks/useSaveLoad';
import {PAGE_PATHS} from '~/lib/pagePaths';
import {resolveLoadSavePageTitle, toolsGroupTitle} from '~/messages/shellMessages';

export default function LoadSavePage() {
  const navigate = useNavigate();
  const loadedSave = useLoadedSave();
  const savesHistory = useKeptSaves();
  const [loadResult, setLoadResult] = createSignal<LoadSaveResult | null>(null);

  const handleLoadResult = (result: LoadSaveResult) => {
    if (!result.isValid) {
      setLoadResult(result);
      return;
    }

    const {fileName, fileSize, content, warnings} = result;
    const save = {fileName, fileSize, content, warnings, loadedAt: Date.now()};
    loadedSave.loadSave(save);
    savesHistory.keepLoadedSave(save);
    navigate(PAGE_PATHS.overviewPath);
  };

  return (
    <>
      <Breadcrumb group={toolsGroupTitle} page={resolveLoadSavePageTitle(loadedSave.isSaveLoaded())}/>
      <LoadSaveSection onLoadStarted={() => setLoadResult(null)} onLoadResult={handleLoadResult}/>
      <LoadSaveResultSection result={loadResult}/>
      <KeptSavesSection onLoadStarted={() => setLoadResult(null)} onLoadResult={handleLoadResult}/>
    </>
  );
}
