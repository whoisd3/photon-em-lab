import assert from "node:assert/strict";
import test from "node:test";
import { PHYSICAL_CONSTANTS } from "../src/physics/constants.js";
import {
  currentSheetCurrentDensity,
  currentSheetMagneticField,
} from "../src/physics/reconnection-models.js";

test("tanh current sheet reverses field smoothly and preserves guide field", () => {
  const parameters = {
    fieldStrength: 2,
    sheetThickness: 0.5,
    guideField: 0.3,
  };
  const center = currentSheetMagneticField(0, parameters);
  const above = currentSheetMagneticField(20, parameters);
  const below = currentSheetMagneticField(-20, parameters);

  assert.equal(center.x, 0);
  assert.equal(center.z, 0.3);
  assert.ok(Math.abs(above.x - 2) < 1e-12);
  assert.ok(Math.abs(below.x + 2) < 1e-12);
});

test("current density matches the derivative of the tanh sheet", () => {
  const parameters = { fieldStrength: 2, sheetThickness: 0.5 };
  const center = currentSheetCurrentDensity(0, parameters);
  const oneThickness = currentSheetCurrentDensity(0.5, parameters);

  assert.equal(center, -2 / (PHYSICAL_CONSTANTS.mu_0 * 0.5));
  assert.ok(Math.abs(oneThickness / center - 1 / Math.cosh(1) ** 2) < 1e-12);
});

test("current-sheet model rejects nonpositive thickness", () => {
  assert.throws(
    () => currentSheetMagneticField(0, { sheetThickness: 0 }),
    /thickness must be positive/
  );
});
