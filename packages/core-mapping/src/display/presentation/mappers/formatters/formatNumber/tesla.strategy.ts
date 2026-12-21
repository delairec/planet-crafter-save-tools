import {formatNumberByThresholds, Threshold} from "./threshold.strategy";

const thresholds: Threshold[] = [
  {value: 1e18, suffix: "GT"},
  {value: 1e15, suffix: "MT"},
  {value: 1e12, suffix: "kT"},
  {value: 1_000_000_000, suffix: "T"},
  {value: 1_000_000, suffix: "mT"},
  {value: 1_000, suffix: "μT"},
  {value: 1, suffix: "nT"},
];

export function formatNumberByTeslaThresholds(value: number | bigint): string {
  return formatNumberByThresholds(value, thresholds);
}
