import {Accessor, createEffect, Loading, Show} from "solid-js";
import {type JSX} from "@solidjs/web";
import {SaveValidationMessageViewModel} from "core-mapping/save/presentation/viewModels/SaveValidationMessageViewModel";
import {LoadedPage} from "~/providers/LoadedSaveProvider.tsx";
import Spinner from "~/components/structure/Spinner";
import SectionTitle from "~/components/structure/SectionTitle";
import ValidationMessagesList from "~/components/validation/ValidationMessagesList";
import {sectionLoadingErrorMessage, sectionUnreadableLinesTitle} from "~/messages/sectionStateMessages";

interface SectionViewModel {
  unreadableLines?: SaveValidationMessageViewModel[];
}

interface SectionStateProps<ViewModel extends SectionViewModel> {
  title: string;
  page: Accessor<LoadedPage<ViewModel> | undefined>;
  children: (viewModel: Accessor<ViewModel>) => JSX.Element;
}

function findUnreadableLines(viewModel: SectionViewModel): SaveValidationMessageViewModel[] | undefined {
  return viewModel.unreadableLines?.length ? viewModel.unreadableLines : undefined;
}

export default function SectionState<ViewModel extends SectionViewModel>(props: SectionStateProps<ViewModel>) {
  const failure = () => {
    const page = props.page();
    return page?.status === 'failed' ? page : undefined;
  };
  const readyViewModel = () => {
    const page = props.page();
    return page?.status === 'ready' ? page.viewModel : undefined;
  };

  createEffect(failure, (failedPage) => {
    if (failedPage) {
      console.error(failedPage.error);
    }
  });

  return (
    <Loading fallback={<><SectionTitle testId="section-state-title">{props.title}</SectionTitle><Spinner/></>}>
      <Show when={!failure()}
            fallback={<><SectionTitle testId="section-state-title">{props.title}</SectionTitle><p class="message-group-title text-color-danger">{sectionLoadingErrorMessage}</p></>}>
        <Show when={readyViewModel()}>
          {(viewModel) => (
            <Show when={findUnreadableLines(viewModel())}
                  fallback={props.children(viewModel)}>
              {(unreadableLines) => <>
                <SectionTitle testId="section-state-title">{props.title}</SectionTitle>
                <ValidationMessagesList title={sectionUnreadableLinesTitle} severity="danger"
                                        messages={unreadableLines()} testId="section-unreadable-lines"/>
              </>}
            </Show>
          )}
        </Show>
      </Show>
    </Loading>
  );
}
