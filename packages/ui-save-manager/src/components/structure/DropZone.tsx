import {createSignal, Show} from 'solid-js';
import {type JSX} from '@solidjs/web';
import {resolveNotJsonFileMessage} from '~/messages/dropZoneMessages';

interface DropZoneProps {
  label: string;
  testId: string;
  maximumFileCount: number;
  tooManyFilesMessage: string;
  onFilesDropped: (files: File[]) => void;
  class?: string;
  holdsAFile?: boolean;
  children: JSX.Element;
}

const JSON_FILE_NAME = /\.json$/i;

export default function DropZone(props: DropZoneProps) {
  const [dragEnterDepth, setDragEnterDepth] = createSignal<number>(0);
  const [rejectionMessage, setRejectionMessage] = createSignal<string | null>(null);

  const findRejectionMessage = (files: File[]): string | null => {
    if (files.length > props.maximumFileCount) {
      return props.tooManyFilesMessage;
    }
    const notJsonFile = files.find((file) => !JSON_FILE_NAME.test(file.name));
    return notJsonFile ? resolveNotJsonFileMessage(notJsonFile.name) : null;
  };

  const takeTheFilesAsACopy = (event: DragEvent) => {
    event.preventDefault();
    if (event.dataTransfer) {
      event.dataTransfer.dropEffect = 'copy';
    }
  };

  const handleDragEnter = (event: DragEvent) => {
    takeTheFilesAsACopy(event);
    setDragEnterDepth((depth) => depth + 1);
  };

  const handleDragOver = (event: DragEvent) => {
    takeTheFilesAsACopy(event);
    event.stopPropagation();
  };

  const isInsideAnotherArea = (area: HTMLElement): boolean => !!area.parentElement?.closest('.drop-zone');

  const handleDrop = (event: DragEvent & {currentTarget: HTMLDivElement}) => {
    event.preventDefault();
    setDragEnterDepth(0);
    const files = Array.from(event.dataTransfer?.files ?? []);
    if (files.length > props.maximumFileCount && isInsideAnotherArea(event.currentTarget)) {
      return;
    }
    event.stopPropagation();
    if (!files.length) {
      return;
    }
    const message = findRejectionMessage(files);
    setRejectionMessage(message);
    if (!message) {
      props.onFilesDropped(files);
    }
  };

  return (
    <div role="group" aria-label={props.label} data-testid={props.testId}
         class={['drop-zone', props.class, {'drop-zone-active': dragEnterDepth() > 0, 'drop-zone-holds-a-file': props.holdsAFile}]}
         onDragEnter={handleDragEnter}
         onDragLeave={() => setDragEnterDepth((depth) => Math.max(depth - 1, 0))}
         onDragOver={handleDragOver}
         onDrop={handleDrop}>
      {props.children}
      <Show when={rejectionMessage()}>
        {(message) => <p class="text-color-danger">{message()}</p>}
      </Show>
    </div>
  );
}
