export function measureFunctionDeviation(
  referenceFunction,
  comparisonFunction,
  { samples = 100, min = -3, max = 3 } = {}
) {
  if (typeof referenceFunction !== "function" || typeof comparisonFunction !== "function") {
    throw new TypeError("Both models must be functions.");
  }
  if (!Number.isInteger(samples) || samples < 2 || !Number.isFinite(min) ||
      !Number.isFinite(max) || max <= min) {
    throw new RangeError("Sampling requires at least two points and a finite increasing interval.");
  }

  let sumSquaredDeviation = 0;
  let sumAbsoluteDeviation = 0;
  let maxDeviation = 0;
  const deviations = [];

  for (let i = 0; i < samples; i++) {
    const x = min + ((max - min) * i) / (samples - 1);
    const difference = comparisonFunction(x) - referenceFunction(x);
    if (!Number.isFinite(difference)) {
      throw new RangeError(`Model difference is not finite at x=${x}.`);
    }

    const deviation = Math.abs(difference);
    maxDeviation = Math.max(maxDeviation, deviation);
    sumSquaredDeviation += difference * difference;
    sumAbsoluteDeviation += deviation;
    deviations.push({ x, deviation });
  }

  return {
    maxDeviation,
    rmsDeviation: Math.sqrt(sumSquaredDeviation / samples),
    meanDeviation: sumAbsoluteDeviation / samples,
    deviations,
  };
}

export function classifySymmetryBreaking(asymmetryCoefficient) {
  if (!Number.isFinite(asymmetryCoefficient)) {
    throw new TypeError("Asymmetry coefficient must be finite.");
  }
  return asymmetryCoefficient === 0 ? "unbroken" : "explicit";
}
