export interface TerraformationLevel {
  planetId: string;
  unitOxygenLevel: number;
  unitHeatLevel: number;
  unitPressureLevel: number;
  unitPlantsLevel: number;
  unitInsectsLevel: number;
  unitAnimalsLevel: number;
  unitPurificationLevel: number;
  unitMagneticStabilizationLevel?: number;
  specificUnlocks?: boolean;
}
