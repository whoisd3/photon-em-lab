import assert from "node:assert/strict";
import test from "node:test";
import {
  createExperimentConfiguration,
  EXPERIMENT_SCHEMA_VERSION,
} from "../src/research/experiment-config.js";

test("experiment configurations preserve values with an explicit schema", () => {
  const configuration = createExperimentConfiguration({
    modelId: "wave-lab",
    capturedAt: "2026-11-30T00:00:00.000Z",
    controls: {
      frequency: { value: 500, inputType: "range", displayedValue: "500 THz" },
      electricVisible: { value: true, inputType: "checkbox", displayedValue: "" },
    },
    sharedPhysics: { relativeAmplitude: 1 },
  });

  assert.equal(configuration.schemaVersion, EXPERIMENT_SCHEMA_VERSION);
  assert.equal(configuration.controls.frequency.value, 500);
  assert.equal(configuration.randomSeed, null);
});

test("experiment configurations reject nonfinite controls and invalid models", () => {
  const base = {
    modelId: "particle-lab",
    controls: {},
    sharedPhysics: {},
  };
  assert.throws(
    () => createExperimentConfiguration({
      ...base,
      controls: { timeStep: { value: Number.NaN } },
    }),
    /Invalid captured control/
  );
  assert.throws(
    () => createExperimentConfiguration({ ...base, modelId: "" }),
    /model identifier/
  );
});
