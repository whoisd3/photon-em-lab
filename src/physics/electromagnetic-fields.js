/**
 * Electromagnetic Field Module
 * 
 * Provides functions for calculating electromagnetic fields in various configurations.
 * Fields are defined in a local coordinate system and can be evaluated at arbitrary points.
 */

import * as THREE from "three";

export class AnalyticalFieldProvider {
  /**
   * Uniform electric field
   * @param {THREE.Vector3} direction - Field direction (will be normalized)
   * @param {number} magnitude - Field magnitude in V/m
   * @returns {Function} Function(position) => THREE.Vector3
   */
  static uniformElectricField(direction, magnitude) {
    const normalizedDirection = direction.clone().normalize();
    return (position) => normalizedDirection.clone().multiplyScalar(magnitude);
  }

  /**
   * Uniform magnetic field
   * @param {THREE.Vector3} direction - Field direction (will be normalized)
   * @param {number} magnitude - Field magnitude in Tesla
   * @returns {Function} Function(position) => THREE.Vector3
   */
  static uniformMagneticField(direction, magnitude) {
    const normalizedDirection = direction.clone().normalize();
    return (position) => normalizedDirection.clone().multiplyScalar(magnitude);
  }

  /**
   * Oscillating electric field (plane wave)
   * @param {THREE.Vector3} direction - Propagation direction (will be normalized)
   * @param {THREE.Vector3} polarization - Field polarization direction (will be normalized)
   * @param {number} magnitude - Peak field magnitude in V/m
   * @param {number} frequency - Frequency in Hz
   * @param {number} phase - Phase offset in radians
   * @returns {Function} Function(position, time) => THREE.Vector3
   */
  static planeWaveElectricField(direction, polarization, magnitude, frequency, phase) {
    const k = direction
      .clone()
      .normalize()
      .multiplyScalar((2 * Math.PI * frequency) / 299792458); // Wave vector
    const e = polarization.clone().normalize();
    const omega = 2 * Math.PI * frequency;

    return (position, time) => {
      const kDotR = k.dot(position);
      const amplitude = magnitude * Math.sin(kDotR - omega * time + phase);
      return e.clone().multiplyScalar(amplitude);
    };
  }

  /**
   * Electromagnetic plane wave (E and B fields)
   * @param {THREE.Vector3} direction - Propagation direction
   * @param {THREE.Vector3} eFieldDir - Electric field polarization
   * @param {number} magnitude - Peak electric field magnitude
   * @param {number} frequency - Frequency in Hz
   * @param {number} phase - Phase offset in radians
   * @returns {object} { eField(pos, time), bField(pos, time) }
   */
  static planeWaveEMField(direction, eFieldDir, magnitude, frequency, phase) {
    const c = 299792458;
    const k = direction
      .clone()
      .normalize()
      .multiplyScalar((2 * Math.PI * frequency) / c);
    const e = eFieldDir.clone().normalize();
    // B field perpendicular to both k and E
    const b = k.clone().normalize().cross(e).normalize();
    const omega = 2 * Math.PI * frequency;

    return {
      eField: (position, time) => {
        const kDotR = k.dot(position);
        const amplitude = magnitude * Math.sin(kDotR - omega * time + phase);
        return e.clone().multiplyScalar(amplitude);
      },
      bField: (position, time) => {
        const kDotR = k.dot(position);
        const amplitude = (magnitude / c) * Math.sin(kDotR - omega * time + phase);
        return b.clone().multiplyScalar(amplitude);
      },
    };
  }

  /**
   * Magnetic dipole field
   * @param {THREE.Vector3} position - Dipole location
   * @param {THREE.Vector3} moment - Magnetic dipole moment vector
   * @returns {Function} Function(position) => THREE.Vector3
   */
  static magneticDipoleField(dipolePosition, dipoleMoment) {
    const mu0 = 1.25663706212e-6; // T·m/A
    const scale = (mu0 / (4 * Math.PI)) * Math.pow(10, 10); // Adjust for visualization scale

    return (position) => {
      const r = position.clone().sub(dipolePosition);
      const rMag = r.length();

      if (rMag < 0.1) return new THREE.Vector3(); // Avoid singularity

      const rHat = r.normalize();
      const mDotR = dipoleMoment.dot(rHat);

      // B = (μ₀/4π) * (1/r³) * [3(m·r̂)r̂ - m]
      const term1 = rHat.clone().multiplyScalar(mDotR * 3);
      const field = term1.sub(dipoleMoment);
      field.multiplyScalar(scale / Math.pow(rMag, 3));

      return field;
    };
  }

  /**
   * Current sheet creating a magnetic field discontinuity
   * @param {number} position_y - Y position of the current sheet
   * @param {number} magnitude - Field magnitude in Tesla
   * @returns {Function} Function(position) => THREE.Vector3
   */
  static currentSheetMagneticField(position_y, magnitude) {
    return (position) => {
      // Field points in +X for y > position_y, -X for y < position_y
      const direction = position.y > position_y ? 1 : -1;
      return new THREE.Vector3(direction * magnitude, 0, 0);
    };
  }

  /**
   * Null field (no field everywhere)
   * @returns {Function} Function(position) => THREE.Vector3(0, 0, 0)
   */
  static nullField() {
    return (position) => new THREE.Vector3();
  }

  /**
   * Superposition of multiple fields
   * @param {Array<Function>} fieldFunctions - Array of field functions
   * @returns {Function} Function(position, time?) => THREE.Vector3
   */
  static superposition(fieldFunctions) {
    return (position, time) => {
      const result = new THREE.Vector3();
      for (const field of fieldFunctions) {
        result.add(field(position, time));
      }
      return result;
    };
  }
}

/**
 * Prescribed field configuration for magnetic reconnection
 */
export class ReconnectionFieldConfiguration {
  /**
   * Harris current sheet configuration
   * Opposing magnetic fields with a current sheet
   * @param {object} params - Configuration parameters
   * @returns {object} { eField(pos, time), bField(pos, time) }
   */
  static harrisCurrentSheet(params = {}) {
    const sheetY = params.sheetY || 0;
    const fieldStrength = params.fieldStrength || 0.5;
    const pressure = params.pressure || 0.1;

    // Magnetic field: opposing on either side of sheet
    const bField = (position) => {
      if (position.y > sheetY) {
        return new THREE.Vector3(fieldStrength, 0, 0);
      } else {
        return new THREE.Vector3(-fieldStrength, 0, 0);
      }
    };

    // Electric field: can be prescribed as driving force
    const eField = (position, time) => {
      return new THREE.Vector3(0, 0, 0); // Can be modified to include perturbation
    };

    return { eField, bField };
  }

  /**
   * Asymmetric reconnection configuration
   * @param {object} params - Configuration parameters
   * @returns {object} { eField(pos, time), bField(pos, time) }
   */
  static asymmetricReconnection(params = {}) {
    const sheetY = params.sheetY || 0;
    const fieldStrengthGuide = params.fieldStrengthGuide || 0.3; // Guide field
    const fieldStrengthAsymmetry = params.fieldStrengthAsymmetry || 0.5; // Asymmetric component

    const bField = (position) => {
      const ySide = position.y > sheetY ? 1 : -1;
      // Asymmetric: stronger field on one side
      const asymmetricStrength =
        fieldStrengthAsymmetry * (1 + ySide * 0.5);
      return new THREE.Vector3(asymmetricStrength, 0, fieldStrengthGuide);
    };

    const eField = (position, time) => {
      return new THREE.Vector3(0, 0, 0);
    };

    return { eField, bField };
  }
}

export default AnalyticalFieldProvider;
