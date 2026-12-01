import assert from "node:assert/strict";
import test from "node:test";
import {
  classifySymmetryBreaking,
  measureFunctionDeviation,
} from "../src/physics/symmetry-analysis.js";

test("deviation metrics calculate RMS and mean absolute deviation separately", () => {
  const metrics = measureFunctionDeviation(() => 0, (x) => x, {
    samples: 3,
    min: -1,
    max: 1,
  });

  assert.equal(metrics.rmsDeviation, Math.sqrt(2 / 3));
  assert.equal(metrics.meanDeviation, 2 / 3);
  assert.equal(metrics.maxDeviation, 1);
});

test("symmetry classification does not infer spontaneous breaking", () => {
  assert.equal(classifySymmetryBreaking(0), "unbroken");
  assert.equal(classifySymmetryBreaking(0.1), "explicit");
});

test("deviation metrics reject nonfinite model output", () => {
  assert.throws(
    () => measureFunctionDeviation(() => 0, () => Number.NaN),
    /not finite/
  );
});
