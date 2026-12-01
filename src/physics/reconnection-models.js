import { PHYSICAL_CONSTANTS } from "./constants.js";

function validateSheetParameters(y, { sheetY, fieldStrength, sheetThickness, guideField }) {
  const values = [y, sheetY, fieldStrength, sheetThickness, guideField];
  if (!values.every(Number.isFinite) || sheetThickness <= 0) {
    throw new RangeError("Current-sheet coordinates and fields must be finite; thickness must be positive.");
  }
}

export function currentSheetMagneticField(
  y,
  { sheetY = 0, fieldStrength = 0.5, sheetThickness = 1, guideField = 0 } = {}
) {
  validateSheetParameters(y, { sheetY, fieldStrength, sheetThickness, guideField });
  return {
    x: fieldStrength * Math.tanh((y - sheetY) / sheetThickness),
    y: 0,
    z: guideField,
  };
}

export function currentSheetCurrentDensity(
  y,
  { sheetY = 0, fieldStrength = 0.5, sheetThickness = 1 } = {}
) {
  validateSheetParameters(y, {
    sheetY,
    fieldStrength,
    sheetThickness,
    guideField: 0,
  });
  const normalizedY = (y - sheetY) / sheetThickness;
  const cosh = Math.cosh(normalizedY);
  return -fieldStrength / (PHYSICAL_CONSTANTS.mu_0 * sheetThickness * cosh * cosh);
}
