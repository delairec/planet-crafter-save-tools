import {createContext} from "solid-js";
import {type JSX} from "@solidjs/web";
import ClearHistoryConfirmation from "~/components/ClearHistoryConfirmation";

export interface HistoryClearing {
  askForConfirmation: () => void;
}

export const HistoryClearingContext = createContext<HistoryClearing>();

interface HistoryClearingProviderProps {
  children: JSX.Element;
}

export function HistoryClearingProvider(props: HistoryClearingProviderProps) {
  let confirmation!: HTMLDialogElement;
  const historyClearing: HistoryClearing = {askForConfirmation: () => confirmation.showModal()};

  return (
    <HistoryClearingContext value={historyClearing}>
      {props.children}
      <ClearHistoryConfirmation ref={(dialog) => { confirmation = dialog; }}/>
    </HistoryClearingContext>
  );
}
