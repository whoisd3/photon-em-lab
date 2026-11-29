/**
 * MMS Spacecraft Simulator Module
 * 
 * Provides tools for simulating the NASA Magnetospheric Multiscale (MMS) spacecraft
 * constellation and its measurements during magnetic reconnection events.
 * 
 * This is a simplified educational model designed to illustrate concepts, NOT a
 * full orbital mechanics simulator or data analysis tool.
 * 
 * References:
 * - MMS Mission: https://mms.gsfc.nasa.gov/
 * - Reconnection Scaling: Krakauer et al. (2023)
 */

import * as THREE from "three";

/**
 * MMS Spacecraft model and telemetry
 */
export class MMSSpacecraft {
  constructor(name, initialPosition) {
    this.name = name; // "MMS1", "MMS2", "MMS3", "MMS4"
    this.position = initialPosition.clone();
    this.velocity = new THREE.Vector3();
    this.mass = 1230; // kg (approximate)

    // Instrument suite
    this.instruments = {
      fpi: { name: "Fast Plasma Investigation", active: true },
      mms: { name: "Magnetospheric Multiscale", active: true },
      edi: { name: "Energetic Particle Detector", active: true },
      scm: { name: "Search Coil Magnetometer", active: true },
    };

    // Telemetry data
    this.telemetry = {
      timestamp: 0,
      elecDensity: 0, // cm^-3
      ionDensity: 0,
      elecTemp: 0, // eV
      ionTemp: 0,
      bFieldX: 0, // nT
      bFieldY: 0,
      bFieldZ: 0,
      eFieldX: 0, // mV/m
      eFieldY: 0,
      eFieldZ: 0,
    };

    // Formation flying configuration
    this.tetrahedral = true; // Arranged in tetrahedral pattern
  }

  /**
   * Update telemetry from local field values
   */
  updateTelemetry(eField, bField, timestamp) {
    this.telemetry.timestamp = timestamp;

    // Simplified plasma parameter estimation
    const bMagnitude = bField.length();
    const eMagnitude = eField.length();

    // Rough estimates (not from full PIC simulation)
    this.telemetry.bFieldX = bField.x * 1e9; // Convert to nanoTesla
    this.telemetry.bFieldY = bField.y * 1e9;
    this.telemetry.bFieldZ = bField.z * 1e9;

    this.telemetry.eFieldX = eField.x * 1e3; // Convert to mV/m
    this.telemetry.eFieldY = eField.y * 1e3;
    this.telemetry.eFieldZ = eField.z * 1e3;

    // Density and temperature (simplified placeholders)
    if (bMagnitude > 0) {
      this.telemetry.elecDensity = Math.max(0.1, 5 / (1 + bMagnitude));
      this.telemetry.ionDensity = this.telemetry.elecDensity * 0.95; // Quasi-neutrality
    }

    this.telemetry.elecTemp = eMagnitude * 10 + 50; // keV
    this.telemetry.ionTemp = this.telemetry.elecTemp * 0.3;
  }

  /**
   * Get printable telemetry string
   */
  getTelemetryString() {
    return `${this.name} @ ${this.telemetry.timestamp.toFixed(2)}s:
    B = (${this.telemetry.bFieldX.toFixed(2)}, ${this.telemetry.bFieldY.toFixed(2)}, ${this.telemetry.bFieldZ.toFixed(2)}) nT
    E = (${this.telemetry.eFieldX.toFixed(2)}, ${this.telemetry.eFieldY.toFixed(2)}, ${this.telemetry.eFieldZ.toFixed(2)}) mV/m
    n_e = ${this.telemetry.elecDensity.toFixed(2)} cm^-3
    T_e = ${this.telemetry.elecTemp.toFixed(2)} eV`;
  }
}

/**
 * MMS spacecraft constellation manager
 */
export class MMSConstellation {
  constructor() {
    this.spacecrafts = [];
    this.tetrahedral = true;
    this.separationDistance = 20; // km (simulation units)

    this.initializeConstellation();
  }

  /**
   * Initialize four spacecraft in tetrahedral formation
   */
  initializeConstellation() {
    // Tetrahedral arrangement
    const r = this.separationDistance / 2;
    const positions = [
      new THREE.Vector3(r, r, r),
      new THREE.Vector3(r, -r, -r),
      new THREE.Vector3(-r, r, -r),
      new THREE.Vector3(-r, -r, r),
    ];

    const names = ["MMS1", "MMS2", "MMS3", "MMS4"];

    for (let i = 0; i < 4; i++) {
      this.spacecrafts.push(new MMSSpacecraft(names[i], positions[i]));
    }
  }

  /**
   * Update all spacecraft telemetry from field functions
   */
  updateTelemetry(eFieldFunc, bFieldFunc, time) {
    for (const sc of this.spacecrafts) {
      const eField = eFieldFunc(sc.position, time);
      const bField = bFieldFunc(sc.position, time);
      sc.updateTelemetry(eField, bField, time);
    }
  }

  /**
   * Calculate derived quantities across the constellation
   */
  calculateDerivedQuantities() {
    // Average field across constellation
    const avgB = new THREE.Vector3();
    const avgE = new THREE.Vector3();

    for (const sc of this.spacecrafts) {
      avgB.x += sc.telemetry.bFieldX;
      avgB.y += sc.telemetry.bFieldY;
      avgB.z += sc.telemetry.bFieldZ;
      avgE.x += sc.telemetry.eFieldX;
      avgE.y += sc.telemetry.eFieldY;
      avgE.z += sc.telemetry.eFieldZ;
    }

    avgB.multiplyScalar(1 / 4);
    avgE.multiplyScalar(1 / 4);

    // Gradient calculation (simplified finite difference)
    // Real MMS uses sophisticated gradient estimation algorithms
    const gradB = this.estimateGradient("b");
    const gradE = this.estimateGradient("e");

    return {
      averageB: avgB,
      averageE: avgE,
      gradientB: gradB,
      gradientE: gradE,
      divergenceB: this.estimateDivergence("b"),
      curlE: this.estimateCurl("e"),
    };
  }

  /**
   * Estimate field gradient using finite differences
   */
  estimateGradient(fieldType) {
    // Simplified: use tetrahedral geometry
    const values = [];
    for (const sc of this.spacecrafts) {
      if (fieldType === "b") {
        values.push(
          new THREE.Vector3(
            sc.telemetry.bFieldX,
            sc.telemetry.bFieldY,
            sc.telemetry.bFieldZ
          )
        );
      } else {
        values.push(
          new THREE.Vector3(
            sc.telemetry.eFieldX,
            sc.telemetry.eFieldY,
            sc.telemetry.eFieldZ
          )
        );
      }
    }

    // Approximate gradient as average of pairwise differences
    let totalGradient = new THREE.Vector3();
    let count = 0;

    for (let i = 0; i < this.spacecrafts.length; i++) {
      for (let j = i + 1; j < this.spacecrafts.length; j++) {
        const rDiff = this.spacecrafts[j].position
          .clone()
          .sub(this.spacecrafts[i].position);
        const fDiff = values[j].clone().sub(values[i]);

        // Simple outer product: fDiff ⊗ rDiff^-1
        // Proper gradient would use pseudoinverse
        const rMagSq = rDiff.lengthSq();
        if (rMagSq > 0) {
          totalGradient.add(fDiff.multiplyScalar(1 / rMagSq).multiply(rDiff));
        }
        count++;
      }
    }

    if (count > 0) {
      totalGradient.multiplyScalar(1 / count);
    }

    return totalGradient;
  }

  /**
   * Estimate field divergence
   */
  estimateDivergence(fieldType) {
    const values = [];
    for (const sc of this.spacecrafts) {
      if (fieldType === "b") {
        values.push(
          new THREE.Vector3(
            sc.telemetry.bFieldX,
            sc.telemetry.bFieldY,
            sc.telemetry.bFieldZ
          )
        );
      } else {
        values.push(
          new THREE.Vector3(
            sc.telemetry.eFieldX,
            sc.telemetry.eFieldY,
            sc.telemetry.eFieldZ
          )
        );
      }
    }

    // For magnetic field, should be ~0 (∇·B = 0)
    // Simplified calculation
    let totalDiv = 0;
    for (let i = 0; i < this.spacecrafts.length; i++) {
      for (let j = i + 1; j < this.spacecrafts.length; j++) {
        const rDiff = this.spacecrafts[j].position
          .clone()
          .sub(this.spacecrafts[i].position);
        const fDiff = values[j].clone().sub(values[i]);
        const contribution = fDiff.dot(rDiff) / rDiff.lengthSq();
        totalDiv += contribution;
      }
    }

    return totalDiv / 6; // 6 unique pairs in tetrahedral configuration
  }

  /**
   * Estimate curl of electric field
   */
  estimateCurl(fieldType) {
    // ∇ × E = -∂B/∂t (Faraday's law)
    // Simplified: use pairwise cross products
    const values = [];
    for (const sc of this.spacecrafts) {
      values.push(
        new THREE.Vector3(
          sc.telemetry.eFieldX,
          sc.telemetry.eFieldY,
          sc.telemetry.eFieldZ
        )
      );
    }

    let totalCurl = new THREE.Vector3();
    for (let i = 0; i < this.spacecrafts.length; i++) {
      for (let j = i + 1; j < this.spacecrafts.length; j++) {
        const rDiff = this.spacecrafts[j].position
          .clone()
          .sub(this.spacecrafts[i].position);
        const fDiff = values[j].clone().sub(values[i]);
        // Cross product: fDiff × rDiff
        totalCurl.add(fDiff.clone().cross(rDiff));
      }
    }

    totalCurl.multiplyScalar(1 / 6);
    return totalCurl;
  }

  /**
   * Check if constellation is in reconnection region
   */
  isInReconnectionRegion(threshold = 0.5) {
    const derived = this.calculateDerivedQuantities();
    const bMag = derived.averageB.length();
    const eMag = derived.averageE.length();

    // Heuristic: strong E field near magnetic null
    return bMag < threshold && eMag > 0.1;
  }

  /**
   * Get constellation state summary
   */
  getSummary() {
    const derived = this.calculateDerivedQuantities();
    return {
      spacecrafts: this.spacecrafts.map((sc) => ({
        name: sc.name,
        position: sc.position,
        telemetry: sc.telemetry,
      })),
      constellation: {
        averageB: derived.averageB,
        averageE: derived.averageE,
        inReconnectionRegion: this.isInReconnectionRegion(),
        separationDistance: this.separationDistance,
      },
    };
  }
}

export default MMSConstellation;
