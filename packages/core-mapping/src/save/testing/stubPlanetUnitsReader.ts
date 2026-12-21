import {PlanetUnitsReaderPort} from '../application/ports/PlanetUnitsReaderPort';
import {PLANET_UNITS} from './planetUnitsFixture';

export function stubPlanetUnitsReader(): PlanetUnitsReaderPort {
  return {readPlanetUnits: () => PLANET_UNITS};
}
