/** @import { WorldObject } from '../gameDefinitions' */

import {createFakeSaveString, createLegacyFakeSaveString} from './createFakeSaveString.js';
import {
  createEquipment,
  createGlobalMetadata,
  createInventory,
  createPlayer,
  createPlayerOf2210,
  createSaveConfiguration,
  createStatistics,
  createTerraformationLevel,
  createTerraformationLevelOf2210,
  createTerrainLayer,
  createWorldObject
} from './createSaveRecords.js';

/**
 * @returns {WorldObject[]}
 */
function createDefaultWorldObjects() {
  return [
    createWorldObject({id: 79111656, gId: 'Phytoplankton3'}),
    createWorldObject({id: 58524136, gId: 'MagnetarQuartz'}),
    createWorldObject({id: 85274195, gId: 'Backpack4'}),
    createWorldObject({id: 48456321, gId: 'OxygenTank5'}),
    createWorldObject({id: 15974863, gId: 'Phytoplankton1'}),
    createWorldObject({id: 28491667, gId: 'PulsarQuartz'}),
    createWorldObject({id: 39187611, gId: 'Backpack7'}),
    createWorldObject({id: 65514812, gId: 'OxygenTank4'}),
    createWorldObject({id: 95585241, gId: 'EnergyGenerator1', pos: '0,0,0', planet: 1}),
    createWorldObject({id: 95585242, gId: 'EnergyGenerator2', pos: '1,0,0', planet: 1}),
    createWorldObject({id: 95585243, gId: 'EnergyGenerator3', pos: '2,0,0', planet: 1}),
    createWorldObject({id: 95585244, gId: 'EnergyGenerator4', pos: '3,0,0', planet: 1}),
    createWorldObject({id: 95585245, gId: 'EnergyGenerator5', pos: '4,0,0', planet: 1}),
    createWorldObject({id: 95585246, gId: 'EnergyGenerator6', pos: '5,0,0', planet: 1}),
    createWorldObject({id: 95585249, gId: 'WindTurbine1', pos: '6,0,0', planet: 1}),
    createWorldObject({id: 95585247, gId: 'Drill0', pos: '7,0,0', planet: 1}),
    createWorldObject({id: 95585248, gId: 'Heater1', pos: '8,0,0', planet: 1}),
  ];
}

function createDefaultSaveOptions() {
  return {
    globalMetadata: createGlobalMetadata(),
    terraformationLevels: [createTerraformationLevel()],
    players: [createPlayer()],
    inventories: [
      createInventory(),
      createEquipment(),
      createInventory({id: 46, woIds: '15974863,28491667'}),
      createEquipment({id: 47, woIds: '39187611,65514812'})
    ],
    worldObjects: createDefaultWorldObjects(),
    statistics: createStatistics(),
    saveConfiguration: createSaveConfiguration()
  };
}

export function createFakeSaveContent(overrides = {}) {
  return createFakeSaveString({...createDefaultSaveOptions(), ...overrides});
}

const LEGACY_FORMAT_RELEASE = '1.618';

/**
 * Same content as `createFakeSaveContent`, in the legacy format: the Terrain Layers section a later
 * game update removed is still there, so loading it reports the legacy save format warning.
 */
export function createLegacyFakeSaveContent(overrides = {}) {
  return createLegacyFakeSaveString({
    ...createDefaultSaveOptions(),
    saveConfiguration: createSaveConfiguration({version: LEGACY_FORMAT_RELEASE}),
    terrainLayers: [createTerrainLayer()],
    ...overrides
  });
}
const MAGNETIC_STABILIZATION_FORMAT_RELEASE = '2.210';

export function createFakeSaveContentOf2210(overrides = {}) {
  return createFakeSaveString({
    ...createDefaultSaveOptions(),
    terraformationLevels: [createTerraformationLevelOf2210()],
    players: [createPlayerOf2210()],
    saveConfiguration: createSaveConfiguration({version: MAGNETIC_STABILIZATION_FORMAT_RELEASE}),
    ...overrides
  });
}
