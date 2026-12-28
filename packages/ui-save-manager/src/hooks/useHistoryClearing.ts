import {useContext} from 'solid-js';
import {HistoryClearing, HistoryClearingContext} from "~/providers/HistoryClearingProvider.tsx";

export function useHistoryClearing(): HistoryClearing {
  const historyClearing = useContext(HistoryClearingContext);
  if (!historyClearing) {
    throw new Error('useHistoryClearing is called outside of a HistoryClearingProvider.');
  }

  return historyClearing;
}
