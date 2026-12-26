import {Accessor, Loading, Show} from "solid-js";
import {type JSX} from "@solidjs/web";
import {SaveValidationMessageViewModel} from "core-mapping/save/presentation/viewModels/SaveValidationMessageViewModel";
import {LoadOutcome} from "~/lib/settleLoad";
import LoadedContent from "~/components/structure/LoadedContent";
import Spinner from "~/components/structure/Spinner";
import SectionTitle from "~/components/structure/SectionTitle";
import ValidationMessagesList from "~/components/validation/ValidationMessagesList";
import {sectionUnreadableLinesTitle} from "~/messages/sectionStateMessages";

interface SectionViewModel {
  unreadableLines?: SaveValidationMessageViewModel[];
}

interface SectionStateProps<ViewModel extends SectionViewModel> {
  title: string;
  load: Accessor<LoadOutcome<ViewModel> | undefined>;
  children: (viewModel: Accessor<ViewModel>) => JSX.Element;
}

function findUnreadableLines(viewModel: SectionViewModel): SaveValidationMessageViewModel[] | undefined {
  return viewModel.unreadableLines?.length ? viewModel.unreadableLines : undefined;
}

export default function SectionState<ViewModel extends SectionViewModel>(props: SectionStateProps<ViewModel>) {
  return (
    <Loading fallback={<><SectionTitle testId="section-state-title">{props.title}</SectionTitle><Spinner/></>}>
      <LoadedContent load={props.load} failureTestId="section-failure"
                     heading={<SectionTitle testId="section-state-title">{props.title}</SectionTitle>}>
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
      </LoadedContent>
    </Loading>
  );
}
