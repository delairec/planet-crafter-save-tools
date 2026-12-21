import {PlanetUnitsValueObject} from "../../domain/valueObjects/PlanetUnitsValueObject";

export interface PlanetUnitsReaderPort {
  readPlanetUnits(): readonly PlanetUnitsValueObject[];
}
