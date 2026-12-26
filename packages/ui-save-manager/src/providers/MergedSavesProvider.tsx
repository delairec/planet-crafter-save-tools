import {Accessor, createContext, createSignal, onCleanup} from "solid-js";
import {type JSX} from "@solidjs/web";
import {MergeResultViewModel} from "core-mapping/merge/presentation/viewModels/MergeResultViewModel";

const KEPT_MERGED_SAVES_LIMIT = 5;

export interface KeptMergedSave {
  fileName: string;
  downloadUrl: string;
}

export interface MergedSaves {
  lastMergeResult: Accessor<MergeResultViewModel | null>;
  lastMergedSave: Accessor<KeptMergedSave | null>;
  earlierMergedSaves: Accessor<KeptMergedSave[]>;
  keptMergedSaves: Accessor<KeptMergedSave[]>;
  startMerge: () => void;
  keepMergeResult: (result: MergeResultViewModel) => void;
  removeMergedSave: (mergedSave: KeptMergedSave) => void;
}

export const MergedSavesContext = createContext<MergedSaves>();

interface MergedSavesProviderProps {
  children: JSX.Element;
}

function keepMergedSave(result: MergeResultViewModel): KeptMergedSave {
  return {
    fileName: result.fileName,
    downloadUrl: URL.createObjectURL(new Blob([result.content], {type: 'application/json'}))
  };
}

function releaseMergedSaves(mergedSaves: KeptMergedSave[]): void {
  for (const mergedSave of mergedSaves) {
    URL.revokeObjectURL(mergedSave.downloadUrl);
  }
}

export function MergedSavesProvider(props: MergedSavesProviderProps) {
  const [lastMergeResult, setLastMergeResult] = createSignal<MergeResultViewModel | null>(null);
  const [keptMergedSaves, setKeptMergedSaves] = createSignal<KeptMergedSave[]>([]);
  const lastMergedSave = () => lastMergeResult()?.status === 'success' ? keptMergedSaves()[0] ?? null : null;

  const keepMergeResult = (result: MergeResultViewModel) => {
    if (result.status === 'success') {
      const mergedSaves = [keepMergedSave(result), ...keptMergedSaves()];
      releaseMergedSaves(mergedSaves.slice(KEPT_MERGED_SAVES_LIMIT));
      setKeptMergedSaves(mergedSaves.slice(0, KEPT_MERGED_SAVES_LIMIT));
    }
    setLastMergeResult(result);
  };

  const removeMergedSave = (removedMergedSave: KeptMergedSave) => {
    if (lastMergedSave() === removedMergedSave) {
      setLastMergeResult(null);
    }
    releaseMergedSaves([removedMergedSave]);
    setKeptMergedSaves(keptMergedSaves().filter((mergedSave) => mergedSave !== removedMergedSave));
  };

  onCleanup(() => releaseMergedSaves(keptMergedSaves()));

  const mergedSaves: MergedSaves = {
    lastMergeResult,
    lastMergedSave,
    earlierMergedSaves: () => lastMergedSave() ? keptMergedSaves().slice(1) : keptMergedSaves(),
    keptMergedSaves,
    startMerge: () => setLastMergeResult(null),
    keepMergeResult,
    removeMergedSave
  };

  return <MergedSavesContext value={mergedSaves}>{props.children}</MergedSavesContext>;
}
