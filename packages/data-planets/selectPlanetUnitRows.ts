import type {PlanetUnitRow} from './PlanetUnitRow';
import planetUnits from './planetUnits.json' with {type: 'json'};

export function selectPlanetUnitRows(): readonly PlanetUnitRow[] {
  return planetUnits;
}
