import {Accessor, createEffect, Show} from "solid-js";
import {type JSX} from "@solidjs/web";
import {LoadOutcome} from "~/lib/settleLoad";
import {sectionLoadingErrorMessage} from "~/messages/sectionStateMessages";

interface LoadedContentProps<ViewModel> {
  load: Accessor<LoadOutcome<ViewModel> | undefined>;
  heading?: JSX.Element;
  failureTestId: string;
  children: (viewModel: Accessor<ViewModel>) => JSX.Element;
}

export default function LoadedContent<ViewModel>(props: LoadedContentProps<ViewModel>) {
  const failure = () => {
    const outcome = props.load();
    return outcome?.status === 'failed' ? outcome : undefined;
  };
  const readyViewModel = () => {
    const outcome = props.load();
    return outcome?.status === 'ready' ? outcome.viewModel : undefined;
  };

  createEffect(failure, (failedLoad) => {
    if (failedLoad) {
      console.error(failedLoad.error);
    }
  });

  return (
    <Show when={!failure()}
          fallback={<>{props.heading}<p class="message-group-title text-color-danger" data-testid={props.failureTestId}>{sectionLoadingErrorMessage}</p></>}>
      <Show when={readyViewModel()}>
        {(viewModel) => props.children(viewModel)}
      </Show>
    </Show>
  );
}
