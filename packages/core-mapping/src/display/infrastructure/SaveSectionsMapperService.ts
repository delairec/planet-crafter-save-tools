import {SaveSectionsMapperPort} from '../application/ports/SaveSectionsMapperPort';
import {InventoryEntry} from '../../save/domain/save/InventoryEntry';
import {PlayerEntry} from '../../save/domain/save/PlayerEntry';
import {SaveSections} from '../../save/domain/save/SaveSections';
import {TerraformationLevelEntry} from '../../save/domain/save/TerraformationLevelEntry';
import {WorldObjectEntry} from '../../save/domain/save/WorldObjectEntry';
import {GlobalProgressionValueObject, createGlobalProgressionValueObject} from "../domain/valueObjects/GlobalProgressionValueObject";
import {PlayerEntity} from "../domain/entities/PlayerEntity";
import {TerraformationLevelEntity} from '../domain/entities/TerraformationLevelEntity';
import {InventoryEntity} from "../domain/entities/InventoryEntity";
import {WorldObjectEntity} from "../domain/entities/WorldObjectEntity";
import {PlacedWorldObjectEntity} from "../domain/entities/PlacedWorldObjectEntity";
import {StatisticsValueObject, createStatisticsValueObject} from "../domain/valueObjects/StatisticsValueObject";
import {SaveConfigurationValueObject, createSaveConfigurationValueObject} from "../domain/valueObjects/SaveConfigurationValueObject";
import {
  PlanetWorldObjectsValueObject,
  createPlanetWorldObjectsValueObject
} from "../domain/valueObjects/PlanetWorldObjectsValueObject";
import {WorldObjectName} from "../domain/worldObjectNames";
import {UnreadableSaveEntryValueError} from "../../save/infrastructure/errors/UnreadableSaveEntryValueError";
import {parseWorldObjectPosition} from "../../save/infrastructure/parseWorldObjectPosition";

function parsePosition(position: string): [number, number, number] {
  const coordinates = parseWorldObjectPosition(position);
  if (coordinates === undefined) {
    throw new UnreadableSaveEntryValueError('worldObjects', 'pos', position);
  }
  return coordinates;
}

export class SaveSectionsMapperService implements SaveSectionsMapperPort {

  constructor(private readonly sections: SaveSections) {
  }

  getGlobalProgression(): GlobalProgressionValueObject {
    const metadata = this.sections.globalMetadata[0];

    if (!metadata) {
      return createGlobalProgressionValueObject({
        allTimeTerraTokens: 0
      });
    }

    return createGlobalProgressionValueObject({
      allTimeTerraTokens: metadata.allTimeTerraTokens,
      logisticsPaused: metadata.logisticsPaused
    });
  }

  getPlayers(): PlayerEntity[] {
    const inventories = this.getInventories();

    return this.sections.players.map((player: PlayerEntry): PlayerEntity => {
      const playerInventory = inventories.find(inventory => inventory.id === player.inventoryId);
      const playerEquipment = inventories.find(inventory => inventory.id === player.equipmentId);

      const playerInventoryIds = playerInventory?.worldObjectIds ?? [];
      const playerEquipmentIds = playerEquipment?.worldObjectIds ?? [];
      const worldObjects = this.findWorldObjectByIds([...playerInventoryIds, ...playerEquipmentIds]);

      return new PlayerEntity({
        id: player.id,
        name: player.name,
        inventory: playerInventoryIds.map((id) => worldObjects.find((worldObject) => worldObject.id === id)?.name ?? id),
        inventorySize: playerInventory?.size ?? 0,
        equipment: playerEquipmentIds.map((id) => worldObjects.find((worldObject) => worldObject.id === id)?.name ?? id),
        planetId: player.planetId,
        host: player.host,
        gauges: {oxygen: player.playerGaugeOxygen, health: player.playerGaugeHealth, thirst: player.playerGaugeThirst}
      });
    });
  }

  getDeclaredVersion(): string | undefined {
    return this.sections.saveConfigurations[0]?.version;
  }

  getTerraformationLevels(): TerraformationLevelEntity[] {
    return this.sections.terraformationLevels.map((level: TerraformationLevelEntry): TerraformationLevelEntity => new TerraformationLevelEntity({
      planetId: level.planetId,
      unitOxygenLevel: level.unitOxygenLevel,
      unitHeatLevel: level.unitHeatLevel,
      unitPressureLevel: level.unitPressureLevel,
      unitPlantsLevel: level.unitPlantsLevel,
      unitInsectsLevel: level.unitInsectsLevel,
      unitAnimalsLevel: level.unitAnimalsLevel,
      unitPurificationLevel: level.unitPurificationLevel,
      unitMagneticStabilizationLevel: level.unitMagneticStabilizationLevel
    }));
  }

  getStatistics(): StatisticsValueObject | undefined {
    return this.sections.statistics.map((statistics) => createStatisticsValueObject({
      totalCraftedObjects: statistics.craftedObjects
    }))[0];
  }

  getSaveConfiguration(): SaveConfigurationValueObject | undefined {
    return this.sections.saveConfigurations.map((saveConfiguration) => createSaveConfigurationValueObject({
      title: saveConfiguration.saveDisplayName,
      mode: saveConfiguration.mode,
      modifiers: {
        terraformationPace: saveConfiguration.modifierTerraformationPace,
        powerConsumption: saveConfiguration.modifierPowerConsumption,
        gaugeDrain: saveConfiguration.modifierGaugeDrain,
        meteoOccurrence: saveConfiguration.modifierMeteoOccurence,
        multiplayerFactor: saveConfiguration.modifierMultiplayerTerraformationFactor
      },
      unlocks: {
        freeCraft: saveConfiguration.freeCraft,
        everythingUnlocked: saveConfiguration.unlockedEverything,
        spaceTrading: saveConfiguration.unlockedSpaceTrading,
        oreExtractors: saveConfiguration.unlockedOreExtrators,
        teleporters: saveConfiguration.unlockedTeleporters,
        drones: saveConfiguration.unlockedDrones,
        autocrafter: saveConfiguration.unlockedAutocrafter,
        randomizedMineables: saveConfiguration.randomizeMineables
      }
    }))[0];
  }

  getPlacedWorldObjectsByPlanet(): PlanetWorldObjectsValueObject[] {
    const positionedWorldObjects = this.sections.worldObjects.filter(
      (worldObject) => worldObject.position !== undefined && worldObject.planet !== undefined
    );

    const placedWorldObjectsByPlanet = new Map<number, PlacedWorldObjectEntity[]>();
    for (const worldObject of positionedWorldObjects) {
      const entity = this.toPlacedWorldObjectEntity(worldObject);
      const worldObjectsOnPlanet = placedWorldObjectsByPlanet.get(entity.planetId) ?? [];
      worldObjectsOnPlanet.push(entity);
      placedWorldObjectsByPlanet.set(entity.planetId, worldObjectsOnPlanet);
    }

    return [...placedWorldObjectsByPlanet.entries()]
      .map(([planetId, placedWorldObjects]) => createPlanetWorldObjectsValueObject({planetId, placedWorldObjects}));
  }

  getWorldObjects(): WorldObjectEntity[] {
    return this.sections.worldObjects.map((worldObject) => new WorldObjectEntity({
      id: String(worldObject.id),
      name: worldObject.groupId as WorldObjectName
    }));
  }

  getInventories(): InventoryEntity[] {
    return this.sections.inventories.map((inventory: InventoryEntry): InventoryEntity => new InventoryEntity({
      id: inventory.id,
      worldObjectIds: inventory.worldObjectIds.map(String),
      size: inventory.size
    }));
  }

  private toPlacedWorldObjectEntity(worldObject: WorldObjectEntry): PlacedWorldObjectEntity {
    return new PlacedWorldObjectEntity({
      id: String(worldObject.id),
      name: worldObject.groupId as WorldObjectName,
      position: parsePosition(worldObject.position!),
      planetId: worldObject.planet!,
      inventoryId: worldObject.linkedInventoryId
    });
  }

  private findWorldObjectByIds(ids: string[]): WorldObjectEntity[] {
    const result: WorldObjectEntity[] = [];
    for (const worldObject of this.sections.worldObjects) {
      if (ids.includes(String(worldObject.id))) {
        result.push(new WorldObjectEntity({id: String(worldObject.id), name: worldObject.groupId as WorldObjectName}));
      }
    }
    return result;
  }
}
