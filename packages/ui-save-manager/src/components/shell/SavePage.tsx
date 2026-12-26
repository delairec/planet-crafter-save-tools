import {Show} from 'solid-js';
import {type JSX} from '@solidjs/web';
import {useNavigate} from '@solidjs/router';
import Breadcrumb from '~/components/shell/Breadcrumb';
import {useLoadedSave} from '~/hooks/useLoadedSave.ts';
import {PAGE_PATHS} from '~/lib/pagePaths';

interface SavePageProps {
  group?: string;
  page: string;
  subject?: string;
  children: JSX.Element;
}

function LoadSavePageRedirect() {
  useNavigate()(PAGE_PATHS.loadSavePath, {replace: true});

  return null;
}

export default function SavePage(props: SavePageProps) {
  const loadedSave = useLoadedSave();

  return (
    <Show when={loadedSave.isSaveLoaded()} fallback={<LoadSavePageRedirect/>}>
      <Breadcrumb group={props.group} page={props.page} subject={props.subject}/>
      {props.children}
    </Show>
  );
}
