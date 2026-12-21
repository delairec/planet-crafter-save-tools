import {describe, expect, it} from 'bun:test';
import {GameReleasesReaderService} from './GameReleasesReaderService';

describe('GameReleasesReaderService', () => {
  it('should read the game releases in release order, the first writing the format of 1.618', () => {
    // Act
    const gameReleases = new GameReleasesReaderService().readGameReleases();

    // Assert
    expect(gameReleases[0]?.release).toBe('1.618');
  });

  it('should name the fields the terraformation levels and the players of the format of 2.004 carry', () => {
    // Act
    const gameReleases = new GameReleasesReaderService().readGameReleases();

    // Assert
    expect(gameReleases.find((gameRelease) => gameRelease.release === '2.102')?.formatFields).toEqual({
      terraformationLevels: [
        'planetId', 'unitOxygenLevel', 'unitHeatLevel', 'unitPressureLevel', 'unitPlantsLevel', 'unitInsectsLevel', 'unitAnimalsLevel',
        'unitPurificationLevel'
      ],
      players: [
        'id', 'name', 'inventoryId', 'equipmentId', 'playerPosition', 'playerRotation', 'playerGaugeOxygen', 'playerGaugeThirst',
        'playerGaugeHealth', 'playerGaugeToxic', 'host', 'planetId', 'cameraView', 'totalCraftedObjects', 'totalTerraTokenEarned'
      ]
    });
  });

  it('should name the fields the terraformation levels and the players of the format of 2.210 carry', () => {
    // Act
    const gameReleases = new GameReleasesReaderService().readGameReleases();

    // Assert
    expect(gameReleases.find((gameRelease) => gameRelease.release === '2.210')?.formatFields).toEqual({
      terraformationLevels: [
        'planetId', 'unitOxygenLevel', 'unitHeatLevel', 'unitPressureLevel', 'unitPlantsLevel', 'unitInsectsLevel', 'unitAnimalsLevel',
        'unitPurificationLevel', 'unitMagneticStabilizationLevel', 'specificUnlocks'
      ],
      players: [
        'id', 'name', 'inventoryId', 'equipmentId', 'playerPosition', 'playerRotation', 'playerGaugeOxygen', 'playerGaugeThirst',
        'playerGaugeHealth', 'playerGaugeDamages', 'host', 'planetId', 'cameraView', 'totalCraftedObjects', 'totalTerraTokenEarned'
      ]
    });
  });
  it.each([
    ['2.102', '2.004'],
    ['2.210', '2.210']
  ])('should name for release %s the first release writing its format, %s', (release, format) => {
    // Act
    const gameReleases = new GameReleasesReaderService().readGameReleases();

    // Assert
    expect(gameReleases.find((gameRelease) => gameRelease.release === release)?.format).toBe(format);
  });
});
