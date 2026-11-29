/**
 * Symmetry Analysis Module
 * 
 * Provides tools for investigating symmetry, symmetry breaking, and mathematical complexity.
 * Implements model comparison and perturbation analysis.
 */

import * as THREE from "three";

/**
 * Symmetric reference configuration
 */
export class SymmetricConfiguration {
  /**
   * @param {string} type - Configuration type (e.g., "double-well", "harmonic-oscillator")
   */
  constructor(type = "double-well") {
    this.type = type;
    this.parameters = this.getDefaultParameters(type);
  }

  getDefaultParameters(type) {
    switch (type) {
      case "double-well":
        return {
          alpha: 1.0, // Potential coefficient
          beta: 0.5, // Quartic coefficient
          asymmetry: 0.0, // Breaks symmetry
        };

      case "harmonic-oscillator":
        return {
          omega: 1.0, // Natural frequency
          amplitude: 1.0, // Initial amplitude
          damping: 0.0, // Dissipation
        };

      case "coupled-oscillators":
        return {
          omega1: 1.0,
          omega2: 1.0,
          coupling: 0.1,
          phase_offset: 0.0,
        };

      default:
        return {};
    }
  }

  /**
   * Potential energy function
   */
  potential(x) {
    switch (this.type) {
      case "double-well":
        // V(x) = -α/2 x² + β/4 x⁴
        // Symmetric wells at x = ±√(α/β)
        const term1 = -(this.parameters.alpha / 2) * x * x;
        const term2 = (this.parameters.beta / 4) * x * x * x * x;
        const asymmetry = this.parameters.asymmetry * x;
        return term1 + term2 + asymmetry;

      case "harmonic-oscillator":
        return 0.5 * this.parameters.omega * this.parameters.omega * x * x;

      default:
        return 0;
    }
  }

  /**
   * Force from potential
   */
  force(x) {
    // F = -dV/dx (numerical derivative)
    const dx = 1e-6;
    return -(this.potential(x + dx) - this.potential(x - dx)) / (2 * dx);
  }

  /**
   * Check symmetry of the configuration
   * @returns {object} Symmetry analysis
   */
  analyzeSymmetry() {
    const samples = 100;
    const symmetryResiduals = [];

    for (let i = 0; i < samples; i++) {
      const x = -3 + (6 * i) / (samples - 1);
      const potentialPos = this.potential(x);
      const potentialNeg = this.potential(-x);
      const residual = Math.abs(potentialPos - potentialNeg);
      symmetryResiduals.push({ x, residual });
    }

    const maxResidual = Math.max(...symmetryResiduals.map((r) => r.residual));
    const isSymmetric = maxResidual < 1e-6;

    return {
      isSymmetric,
      maxResidual,
      residuals: symmetryResiduals,
      asymmetryCoefficient: this.parameters.asymmetry,
    };
  }

  /**
   * Find critical points (wells, saddles)
   */
  findCriticalPoints() {
    const criticalPoints = [];
    const dx = 0.01;

    for (let x = -3; x < 3; x += dx) {
      const f1 = this.force(x);
      const f2 = this.force(x + dx);

      if (Math.sign(f1) !== Math.sign(f2) && Math.abs(f1) < 0.1) {
        criticalPoints.push({
          x,
          potential: this.potential(x),
          force: this.force(x),
          type: "extremum",
        });
      }
    }

    return criticalPoints;
  }
}

/**
 * Perturbation analysis
 */
export class PerturbationAnalysis {
  /**
   * Apply small perturbation to a configuration
   * @param {SymmetricConfiguration} config - Base configuration
   * @param {object} perturbation - Perturbation parameters
   * @returns {SymmetricConfiguration} Perturbed configuration
   */
  static applySingleModePerturbation(config, perturbation) {
    const perturbed = new SymmetricConfiguration(config.type);
    Object.assign(perturbed.parameters, config.parameters);

    // Apply perturbation
    for (const [key, value] of Object.entries(perturbation)) {
      if (perturbed.parameters.hasOwnProperty(key)) {
        perturbed.parameters[key] += value;
      }
    }

    return perturbed;
  }

  /**
   * Measure deviation from symmetric reference
   * @param {SymmetricConfiguration} reference - Reference symmetric config
   * @param {SymmetricConfiguration} perturbed - Perturbed configuration
   * @returns {object} Deviation metrics
   */
  static measureDeviation(reference, perturbed) {
    const samples = 100;
    let maxDeviation = 0;
    let totalDeviation = 0;
    const deviations = [];

    for (let i = 0; i < samples; i++) {
      const x = -3 + (6 * i) / (samples - 1);
      const refV = reference.potential(x);
      const pertV = perturbed.potential(x);
      const deviation = Math.abs(refV - pertV);

      maxDeviation = Math.max(maxDeviation, deviation);
      totalDeviation += deviation;
      deviations.push({ x, deviation });
    }

    return {
      maxDeviation,
      rmsDeviation: Math.sqrt(totalDeviation / samples),
      meanDeviation: totalDeviation / samples,
      deviations,
    };
  }

  /**
   * Analyze symmetry breaking
   * @param {SymmetricConfiguration} symmetric - Symmetric reference
   * @param {SymmetricConfiguration} broken - Symmetry-broken configuration
   * @returns {object} Symmetry breaking analysis
   */
  static analyzeSymmetryBreaking(symmetric, broken) {
    const symAnalysis = symmetric.analyzeSymmetry();
    const brokenAnalysis = broken.analyzeSymmetry();
    const deviation = this.measureDeviation(symmetric, broken);

    return {
      symmetricState: {
        isSymmetric: symAnalysis.isSymmetric,
        maxResidual: symAnalysis.maxResidual,
      },
      brokenState: {
        isSymmetric: brokenAnalysis.isSymmetric,
        maxResidual: brokenAnalysis.maxResidual,
        asymmetryCoefficient: brokenAnalysis.asymmetryCoefficient,
      },
      deviation: deviation.rmsDeviation,
      type: brokenAnalysis.asymmetryCoefficient !== 0 ? "explicit" : "spontaneous",
      hasMultipleMinima:
        broken.findCriticalPoints().length > symmetric.findCriticalPoints().length,
    };
  }

  /**
   * Harmonic analysis: Fourier decomposition
   * @param {SymmetricConfiguration} config - Configuration to analyze
   * @returns {object} Harmonic content
   */
  static harmonicAnalysis(config) {
    const samples = 128;
    const amplitudes = [];
    const frequencies = [];

    // Sample potential
    const values = [];
    for (let i = 0; i < samples; i++) {
      const x = -3 + (6 * i) / (samples - 1);
      values.push(config.potential(x));
    }

    // Simple DFT-like analysis (frequency bins)
    for (let freq = 0; freq < samples / 2; freq++) {
      let cosSum = 0;
      let sinSum = 0;

      for (let i = 0; i < samples; i++) {
        const angle = (2 * Math.PI * freq * i) / samples;
        cosSum += values[i] * Math.cos(angle);
        sinSum += values[i] * Math.sin(angle);
      }

      const amplitude = Math.sqrt(cosSum * cosSum + sinSum * sinSum) / samples;
      if (amplitude > 1e-6) {
        amplitudes.push(amplitude);
        frequencies.push(freq);
      }
    }

    return {
      frequencies,
      amplitudes,
      fundamentalFrequency: frequencies[1] || 0, // Skip DC component
      harmonicContent: amplitudes.slice(1).reduce((a, b) => a + b, 0),
    };
  }
}

/**
 * Double-well potential energy landscape visualization
 */
export class DoubleWellVisualizer {
  /**
   * Create Three.js geometry for potential surface
   */
  static createPotentialSurface(config) {
    const width = 6;
    const depth = 6;
    const resolution = 32;

    const geometry = new THREE.PlaneGeometry(width, depth, resolution, resolution);
    const positions = geometry.attributes.position.array;

    // Map 2D grid to potential function
    const halfWidth = width / 2;
    const halfDepth = depth / 2;

    for (let i = 0; i < positions.length; i += 3) {
      const x = (positions[i] / halfWidth) * 3;
      const y = (positions[i + 1] / halfDepth) * 3;

      // For 2D potential, combine x and y contributions
      const potential = config.potential(x) * Math.cos(y * 0.5);
      positions[i + 2] = potential * 0.5; // Scale for visualization
    }

    geometry.computeVertexNormals();

    const material = new THREE.MeshPhongMaterial({
      color: 0x49baff,
      emissive: 0x1a3a4a,
      shininess: 30,
      wireframe: false,
      flatShading: false,
    });

    return new THREE.Mesh(geometry, material);
  }

  /**
   * Create trajectory line
   */
  static createTrajectory(config, initialConditions, timeSteps = 100) {
    const positions = [];
    let x = initialConditions.x;
    let v = initialConditions.v;
    const dt = initialConditions.dt || 0.01;
    const damping = initialConditions.damping || 0.95;

    for (let i = 0; i < timeSteps; i++) {
      const force = config.force(x);
      v += force * dt;
      v *= damping;
      x += v * dt;

      positions.push(x, 0, i * 0.05);

      // Stop if escaped
      if (Math.abs(x) > 10) break;
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute(
      "position",
      new THREE.BufferAttribute(new Float32Array(positions), 3)
    );

    const material = new THREE.LineBasicMaterial({
      color: 0xff9b50,
      linewidth: 2,
      transparent: true,
    });

    return new THREE.Line(geometry, material);
  }
}

export default SymmetricConfiguration;
