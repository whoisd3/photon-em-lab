export const EXPERIMENT_SCHEMA_VERSION = 1;

export function createExperimentConfiguration({
  modelId,
  controls,
  sharedPhysics,
  capturedAt = new Date().toISOString(),
}) {
  if (typeof modelId !== "string" || modelId.length === 0) {
    throw new TypeError("Experiment configuration requires a model identifier.");
  }
  if (!controls || typeof controls !== "object" || Array.isArray(controls)) {
    throw new TypeError("Experiment controls must be an object.");
  }
  if (!sharedPhysics || typeof sharedPhysics !== "object" || Array.isArray(sharedPhysics)) {
    throw new TypeError("Shared physics parameters must be an object.");
  }
  if (typeof capturedAt !== "string" || Number.isNaN(Date.parse(capturedAt))) {
    throw new TypeError("Experiment capture time must be a valid date.");
  }

  for (const [id, control] of Object.entries(controls)) {
    const validValue =
      control?.value === null ||
      ["string", "number", "boolean"].includes(typeof control?.value);
    if (
      id.length === 0 ||
      !control ||
      typeof control !== "object" ||
      !validValue ||
      (typeof control.value === "number" && !Number.isFinite(control.value))
    ) {
      throw new TypeError(`Invalid captured control "${id}".`);
    }
  }

  return {
    schemaVersion: EXPERIMENT_SCHEMA_VERSION,
    modelId,
    capturedAt,
    controls: Object.fromEntries(
      Object.entries(controls).map(([id, control]) => [id, { ...control }])
    ),
    sharedPhysics: { ...sharedPhysics },
    randomSeed: null,
    reproducibilityNote:
      "Visible controls are captured; internal particle states and random seeds are not currently reproducible.",
  };
}
