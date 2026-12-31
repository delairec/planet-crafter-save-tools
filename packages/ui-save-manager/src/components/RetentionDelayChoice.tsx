import {createUniqueId, For} from 'solid-js';
import {RETENTION_DELAYS_IN_DAYS, type RetentionDelayInDays} from '~/lib/retentionDelays';
import {resolveRetentionDelayLabel, retentionDelaysNote, retentionDelaysTitle} from '~/messages/keptSavesMessages';

interface RetentionDelayChoiceProps {
  chosenDelayInDays: RetentionDelayInDays;
  onChoose: (delayInDays: RetentionDelayInDays) => void;
}

export default function RetentionDelayChoice(props: RetentionDelayChoiceProps) {
  const choiceId = createUniqueId();

  return (
    <fieldset class="retention-delays" aria-describedby={`${choiceId}-note`} data-testid="retention-delays">
      <legend>{retentionDelaysTitle}</legend>
      <For each={RETENTION_DELAYS_IN_DAYS}>
        {(delayInDays, index) => (
          <label class="retention-delay" data-testid={`retention-delay-label-${index()}`}>
            <input type="radio" name={choiceId} data-testid={`retention-delay-${index()}`} checked={props.chosenDelayInDays === delayInDays}
                   onChange={() => props.onChoose(delayInDays)}/>
            {resolveRetentionDelayLabel(delayInDays)}
          </label>
        )}
      </For>
      <p id={`${choiceId}-note`} data-testid="retention-delays-note">{retentionDelaysNote}</p>
    </fieldset>
  );
}
