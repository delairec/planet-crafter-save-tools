import {Accessor, createContext, createSignal} from "solid-js";
import {type JSX} from "@solidjs/web";

export type PowerDisplayForm = 'bars' | 'share' | 'table';

export interface PowerDisplayFormChoice {
  form: Accessor<PowerDisplayForm>;
  chooseForm: (form: PowerDisplayForm) => void;
}

export const PowerDisplayFormContext = createContext<PowerDisplayFormChoice>();

interface PowerDisplayFormProviderProps {
  children: JSX.Element;
}

export function PowerDisplayFormProvider(props: PowerDisplayFormProviderProps) {
  const [form, setForm] = createSignal<PowerDisplayForm>('bars');

  const displayFormChoice: PowerDisplayFormChoice = {
    form,
    chooseForm: (chosenForm) => setForm(chosenForm)
  };

  return <PowerDisplayFormContext value={displayFormChoice}>{props.children}</PowerDisplayFormContext>;
}
