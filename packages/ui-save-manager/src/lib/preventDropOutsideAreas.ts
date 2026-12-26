import {onSettled} from 'solid-js';

export function preventDropOutsideAreas(): void {
  const refuseWithoutOpening = (event: DragEvent) => {
    if (event.defaultPrevented) {
      return;
    }
    event.preventDefault();
    if (event.dataTransfer) {
      event.dataTransfer.dropEffect = 'none';
    }
  };
  const eventTypes = ['dragenter', 'dragover', 'drop'] as const;
  onSettled(() => {
    eventTypes.forEach((type) => window.addEventListener(type, refuseWithoutOpening));

    return () => eventTypes.forEach((type) => window.removeEventListener(type, refuseWithoutOpening));
  });
}
