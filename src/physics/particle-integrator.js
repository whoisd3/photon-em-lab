/**
 * Particle Integrator Module
 * 
 * Implements Boris algorithm for charged particle motion in electromagnetic fields.
 * This module is physics-agnostic and can be used by multiple laboratories.
 * 
 * References:
 * - Boris, J.P. (1970). Relativistic plasma simulation - Optimization of a hybrid code.
 *   Proceedings of the Fourth Conference on Numerical Simulation of Plasmas. Naval Research Lab.
 * 
 * The Boris algorithm:
 * 1. Rotate velocity around magnetic field (half-step)
 * 2. Apply electric field impulse
 * 3. Rotate velocity around magnetic field (half-step)
 * 
 * This avoids solving the implicit equation and handles large time steps well.
 */

import { PHYSICAL_CONSTANTS } from "./constants.js";

export class ParticleIntegrator {
  /**
   * @param {number} charge - Particle charge in coulombs
   * @param {number} mass - Particle mass in kilograms
   */
  constructor(charge, mass) {
    this.charge = charge;
    this.mass = mass;
    this.chargeToMass = charge / mass;
  }

  /**
   * Rotate velocity around a magnetic field vector (half-step in Boris algorithm)
   * @param {THREE.Vector3} velocity - Current velocity
   * @param {THREE.Vector3} magneticField - Magnetic field vector
   * @param {number} dt - Time step
   * @returns {THREE.Vector3} Rotated velocity
   */
  rotateMagneticField(velocity, magneticField, dt) {
    // t = (q/2m) * B * dt
    const t = magneticField.clone().multiplyScalar((this.chargeToMass * dt) / 2);

    // s = 2*t / (1 + |t|^2)
    const tMagSq = t.lengthSq();
    const s = t.clone().multiplyScalar(2 / (1 + tMagSq));

    // v' = v + (v × t) + ((v × t) × s)
    const vCrossT = velocity.clone().cross(t);
    const vCrossTCrossS = vCrossT.clone().cross(s);

    return velocity.clone().add(vCrossT).add(vCrossTCrossS);
  }

  /**
   * Boris integration step
   * @param {object} particle - Particle state { position, velocity }
   * @param {THREE.Vector3} electricField - Electric field at particle position
   * @param {THREE.Vector3} magneticField - Magnetic field at particle position
   * @param {number} dt - Time step
   */
  stepBoris(particle, electricField, magneticField, dt) {
    const halfDt = dt / 2;

    // Half-step magnetic rotation
    particle.velocity = this.rotateMagneticField(
      particle.velocity,
      magneticField,
      halfDt
    );

    // Electric field impulse
    const eImpulse = electricField
      .clone()
      .multiplyScalar((this.chargeToMass * dt) / 2);
    particle.velocity.add(eImpulse);

    // Another half-step magnetic rotation
    particle.velocity = this.rotateMagneticField(
      particle.velocity,
      magneticField,
      halfDt
    );

    // Position update
    particle.position.add(particle.velocity.clone().multiplyScalar(dt));
  }

  /**
   * Simple Euler integration (less accurate, for comparison or diagnostics)
   * @param {object} particle - Particle state { position, velocity }
   * @param {THREE.Vector3} electricField - Electric field at particle position
   * @param {THREE.Vector3} magneticField - Magnetic field at particle position
   * @param {number} dt - Time step
   */
  stepEuler(particle, electricField, magneticField, dt) {
    // F = q(E + v × B)
    const lorentzForce = electricField.clone();
    lorentzForce.add(particle.velocity.clone().cross(magneticField));
    lorentzForce.multiplyScalar(this.charge);

    // a = F / m
    const acceleration = lorentzForce.multiplyScalar(1 / this.mass);

    // Update velocity
    particle.velocity.add(acceleration.clone().multiplyScalar(dt));

    // Update position
    particle.position.add(particle.velocity.clone().multiplyScalar(dt));
  }

  /**
   * Calculate gyroradius (Larmor radius)
   * @param {number} speed - Particle speed
   * @param {number} magneticFieldStrength - Magnetic field magnitude
   * @returns {number} Gyroradius in meters
   */
  gyroradius(speed, magneticFieldStrength) {
    if (magneticFieldStrength === 0) return Infinity;
    return (this.mass * speed) / (Math.abs(this.charge) * magneticFieldStrength);
  }

  /**
   * Calculate cyclotron (gyro) frequency
   * @param {number} magneticFieldStrength - Magnetic field magnitude
   * @returns {number} Cyclotron frequency in rad/s
   */
  cyclotronFrequency(magneticFieldStrength) {
    return (Math.abs(this.charge) * magneticFieldStrength) / this.mass;
  }

  /**
   * Calculate cyclotron period
   * @param {number} magneticFieldStrength - Magnetic field magnitude
   * @returns {number} Period in seconds
   */
  cyclotronPeriod(magneticFieldStrength) {
    if (magneticFieldStrength === 0) return Infinity;
    return (2 * Math.PI * this.mass) / (Math.abs(this.charge) * magneticFieldStrength);
  }

  /**
   * Calculate kinetic energy
   * @param {THREE.Vector3} velocity - Particle velocity
   * @returns {number} Kinetic energy in joules
   */
  kineticEnergy(velocity) {
    return 0.5 * this.mass * velocity.lengthSq();
  }

  /**
   * Calculate plasma frequency
   * @param {number} numberDensity - Number density of particles (m^-3)
   * @returns {number} Plasma frequency in rad/s
   */
  plasmaFrequency(numberDensity) {
    return Math.sqrt(
      (numberDensity * this.charge * this.charge) /
        (this.mass * PHYSICAL_CONSTANTS.epsilon_0)
    );
  }

  /**
   * Calculate Debye length
   * @param {number} temperature - Temperature in Kelvin
   * @param {number} numberDensity - Number density (m^-3)
   * @returns {number} Debye length in meters
   */
  debyeLength(temperature, numberDensity) {
    const kB = 1.380649e-23; // Boltzmann constant (J/K)
    const eps0 = PHYSICAL_CONSTANTS.epsilon_0;
    return Math.sqrt((eps0 * kB * temperature) / (numberDensity * this.charge * this.charge));
  }
}

export default ParticleIntegrator;
