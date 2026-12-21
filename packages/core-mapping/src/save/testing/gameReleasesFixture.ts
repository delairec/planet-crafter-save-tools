import {GameReleaseValueObject} from '../domain/valueObjects/GameReleaseValueObject';
import {SaveFormatFields} from '../domain/save/SaveFormatFields';

const FIELDS_OF_FORMAT_2004: SaveFormatFields = {
  terraformationLevels: [
    'planetId', 'unitOxygenLevel', 'unitHeatLevel', 'unitPressureLevel', 'unitPlantsLevel', 'unitInsectsLevel', 'unitAnimalsLevel',
    'unitPurificationLevel'
  ],
  players: [
    'id', 'name', 'inventoryId', 'equipmentId', 'playerPosition', 'playerRotation', 'playerGaugeOxygen', 'playerGaugeThirst',
    'playerGaugeHealth', 'playerGaugeToxic', 'host', 'planetId', 'cameraView', 'totalCraftedObjects', 'totalTerraTokenEarned'
  ]
};

const FIELDS_OF_FORMAT_2210: SaveFormatFields = {
  terraformationLevels: [
    'planetId', 'unitOxygenLevel', 'unitHeatLevel', 'unitPressureLevel', 'unitPlantsLevel', 'unitInsectsLevel', 'unitAnimalsLevel',
    'unitPurificationLevel', 'unitMagneticStabilizationLevel', 'specificUnlocks'
  ],
  players: [
    'id', 'name', 'inventoryId', 'equipmentId', 'playerPosition', 'playerRotation', 'playerGaugeOxygen', 'playerGaugeThirst',
    'playerGaugeHealth', 'playerGaugeDamages', 'host', 'planetId', 'cameraView', 'totalCraftedObjects', 'totalTerraTokenEarned'
  ]
};

export const GAME_RELEASES: readonly GameReleaseValueObject[] = [
  {release: '1.618', format: '1.618', formatFields: FIELDS_OF_FORMAT_2004},
  {release: '2.004', format: '2.004', formatFields: FIELDS_OF_FORMAT_2004},
  {release: '2.100', format: '2.004', formatFields: FIELDS_OF_FORMAT_2004},
  {release: '2.102', format: '2.004', formatFields: FIELDS_OF_FORMAT_2004},
  {release: '2.210', format: '2.210', formatFields: FIELDS_OF_FORMAT_2210}
];
