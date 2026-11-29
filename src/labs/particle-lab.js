/**
 * Particle Dynamics Laboratory
 * 
 * Interactive investigation of charged particle motion in electromagnetic fields.
 * This laboratory demonstrates:
 * - Lorentz force and Newton's second law
 * - Boris particle integration algorithm
 * - Gyromotion and helical trajectories
 * - Crossed-field drift
 * - Plasma effects and collective behavior
 * - Particle density and dispersion experiments
 */

import * as THREE from "three";
import ParticleIntegrator from "../physics/particle-integrator.js";
import {
  AnalyticalFieldProvider,
  ReconnectionFieldConfiguration,
} from "../physics/electromagnetic-fields.js";
import { PHYSICAL_CONSTANTS } from "../physics/constants.js";

class ParticleDynamicsLaboratory {
  constructor() {
    this.sceneManager = null;
    this.animationLoop = null;
    this.cameraControls = null;
    this.state = null;

    // Particle system
    this.particles = []; // Array of particle objects
    this.particleGeometry = null;
    this.particleMesh = null;
    this.trailGeometry = null;
    this.trailMesh = null;

    // Field configurations
    this.eFieldFunction = null;
    this.bFieldFunction = null;

    // Integrator
    this.electronIntegrator = new ParticleIntegrator(
      -PHYSICAL_CONSTANTS.e,
      PHYSICAL_CONSTANTS.m_e
    );
    this.ionIntegrator = new ParticleIntegrator(
      PHYSICAL_CONSTANTS.e,
      PHYSICAL_CONSTANTS.m_p
    );

    // Animation state
    this.elapsedTime = 0;
    this.dt = 1e-5; // Time step (adaptive in production)
    this.integrationSubsteps = 5; // Multiple integration steps per animation frame

    // Diagnostics
    this.diagnostics = {
      totalKineticEnergy: 0,
      averageSpeed: 0,
      maxSpeed: 0,
    };
  }

  async init(context) {
    this.sceneManager = context.sceneManager;
    this.animationLoop = context.animationLoop;
    this.cameraControls = context.cameraControls;
    this.state = context.state;

    // Initialize particle system
    this.createParticleSystem();

    // Set up UI controls
    this.setupControls();

    // Set up field configuration
    this.configureFields();

    // Register animation callback
    this.animationLoop.registerUpdateCallback(
      "particle-lab-update",
      (elapsed, delta, isPaused) => {
        this.onUpdate(elapsed, delta, isPaused);
      }
    );

    // Initial update
    this.updateVisualization();
  }

  /**
   * Create the particle system geometry
   */
  createParticleSystem() {
    // Particle positions and velocities
    const particleCount = this.state.visualization.particleDensity || 100;
    this.particles = this.generateParticles(particleCount);

    // Create Three.js geometry for particle visualization
    const positions = new Float32Array(particleCount * 3);
    const colors = new Float32Array(particleCount * 3);

    for (let i = 0; i < particleCount; i++) {
      const p = this.particles[i];
      positions[i * 3] = p.position.x;
      positions[i * 3 + 1] = p.position.y;
      positions[i * 3 + 2] = p.position.z;

      // Color based on particle type
      if (p.charge < 0) {
        // Electron: cyan
        colors[i * 3] = 0.44;
        colors[i * 3 + 1] = 0.85;
        colors[i * 3 + 2] = 1.0;
      } else {
        // Ion: yellow
        colors[i * 3] = 1.0;
        colors[i * 3 + 1] = 0.8;
        colors[i * 3 + 2] = 0.47;
      }
    }

    this.particleGeometry = new THREE.BufferGeometry();
    this.particleGeometry.setAttribute(
      "position",
      new THREE.BufferAttribute(positions, 3)
    );
    this.particleGeometry.setAttribute(
      "color",
      new THREE.BufferAttribute(colors, 3)
    );

    const particleMaterial = new THREE.PointsMaterial({
      size: 0.1,
      vertexColors: true,
      transparent: true,
      opacity: 0.8,
      sizeAttenuation: true,
    });

    this.particleMesh = new THREE.Points(this.particleGeometry, particleMaterial);
    this.sceneManager.registerObject("particles-dynamics", this.particleMesh);

    // Optional: particle trails
    this.trailGeometry = new THREE.BufferGeometry();
    const trailPositions = new Float32Array(particleCount * 100 * 3); // Max 100 points per trail
    this.trailGeometry.setAttribute(
      "position",
      new THREE.BufferAttribute(trailPositions, 3)
    );
    const trailMaterial = new THREE.LineBasicMaterial({
      color: 0x49baff,
      transparent: true,
      opacity: 0.3,
      linewidth: 1,
    });
    this.trailMesh = new THREE.LineSegments(this.trailGeometry, trailMaterial);
    this.sceneManager.registerObject("particle-trails", this.trailMesh);
  }

  /**
   * Generate initial particle population
   */
  generateParticles(count) {
    const particles = [];
    const electronsCount = Math.floor(count / 2);

    // Generate electrons
    for (let i = 0; i < electronsCount; i++) {
      particles.push({
        position: new THREE.Vector3(
          (Math.random() - 0.5) * 20,
          (Math.random() - 0.5) * 20,
          (Math.random() - 0.5) * 20
        ),
        velocity: new THREE.Vector3(
          (Math.random() - 0.5) * 1e6, // Modest speeds initially
          (Math.random() - 0.5) * 1e6,
          (Math.random() - 0.5) * 1e6
        ),
        charge: -PHYSICAL_CONSTANTS.e,
        mass: PHYSICAL_CONSTANTS.m_e,
        type: "electron",
        trail: [],
      });
    }

    // Generate ions
    for (let i = electronsCount; i < count; i++) {
      particles.push({
        position: new THREE.Vector3(
          (Math.random() - 0.5) * 20,
          (Math.random() - 0.5) * 20,
          (Math.random() - 0.5) * 20
        ),
        velocity: new THREE.Vector3(
          (Math.random() - 0.5) * 1e5, // Slower due to larger mass
          (Math.random() - 0.5) * 1e5,
          (Math.random() - 0.5) * 1e5
        ),
        charge: PHYSICAL_CONSTANTS.e,
        mass: PHYSICAL_CONSTANTS.m_p,
        type: "ion",
        trail: [],
      });
    }

    return particles;
  }

  /**
   * Configure the electromagnetic fields
   */
  configureFields() {
    // Default: uniform magnetic field in Z, uniform electric field in Y
    this.bFieldFunction = AnalyticalFieldProvider.uniformMagneticField(
      new THREE.Vector3(0, 0, 1),
      0.001 // Tesla
    );

    this.eFieldFunction = AnalyticalFieldProvider.uniformElectricField(
      new THREE.Vector3(0, 1, 0),
      1e3 // V/m
    );
  }

  /**
   * Set up HTML controls
   */
  setupControls() {
    // Will be populated with UI controls in later iteration
    // For now, provide programmatic access to key parameters
  }

  /**
   * Update particle positions via Boris integration
   */
  integrateParticles(deltaTime, isPaused) {
    if (isPaused) return;

    for (let substep = 0; substep < this.integrationSubsteps; substep++) {
      for (const particle of this.particles) {
        const eField = this.eFieldFunction(particle.position, this.elapsedTime);
        const bField = this.bFieldFunction(particle.position, this.elapsedTime);

        // Choose integrator based on particle type
        const integrator =
          particle.type === "electron"
            ? this.electronIntegrator
            : this.ionIntegrator;

        integrator.stepBoris(particle, eField, bField, this.dt);

        // Keep particles in bounds (optional boundary conditions)
        this.applyBoundaryConditions(particle);

        // Track trails
        if (particle.trail.length < 100) {
          particle.trail.push(particle.position.clone());
        } else {
          particle.trail.shift();
        }
      }
    }
  }

  /**
   * Apply boundary conditions (reflection or periodic)
   */
  applyBoundaryConditions(particle) {
    const boundsHalf = 15;

    // Reflective boundaries
    if (Math.abs(particle.position.x) > boundsHalf) {
      particle.position.x = Math.sign(particle.position.x) * boundsHalf;
      particle.velocity.x *= -0.95; // Inelastic reflection
    }
    if (Math.abs(particle.position.y) > boundsHalf) {
      particle.position.y = Math.sign(particle.position.y) * boundsHalf;
      particle.velocity.y *= -0.95;
    }
    if (Math.abs(particle.position.z) > boundsHalf) {
      particle.position.z = Math.sign(particle.position.z) * boundsHalf;
      particle.velocity.z *= -0.95;
    }
  }

  /**
   * Update visualization
   */
  updateVisualization() {
    if (!this.particleGeometry) return;

    const positions = this.particleGeometry.attributes.position.array;

    // Update particle positions
    for (let i = 0; i < this.particles.length; i++) {
      positions[i * 3] = this.particles[i].position.x;
      positions[i * 3 + 1] = this.particles[i].position.y;
      positions[i * 3 + 2] = this.particles[i].position.z;
    }

    this.particleGeometry.attributes.position.needsUpdate = true;

    // Update trails (simplified for now)
    // Full trail visualization would require dynamic geometry updates
  }

  /**
   * Calculate diagnostics
   */
  calculateDiagnostics() {
    let totalKE = 0;
    let totalSpeed = 0;
    let maxSpeed = 0;

    for (const particle of this.particles) {
      const speed = particle.velocity.length();
      const ke = 0.5 * particle.mass * speed * speed;

      totalKE += ke;
      totalSpeed += speed;
      maxSpeed = Math.max(maxSpeed, speed);
    }

    this.diagnostics.totalKineticEnergy = totalKE;
    this.diagnostics.averageSpeed = totalSpeed / this.particles.length;
    this.diagnostics.maxSpeed = maxSpeed;
  }

  /**
   * Animation frame callback
   */
  onUpdate(elapsed, delta, isPaused) {
    this.elapsedTime = elapsed;

    // Integrate particles
    this.integrateParticles(delta, isPaused);

    // Update visualization
    this.updateVisualization();

    // Calculate diagnostics
    this.calculateDiagnostics();
  }

  /**
   * Reset laboratory
   */
  reset() {
    this.elapsedTime = 0;
    this.particles = this.generateParticles(
      this.state.visualization.particleDensity || 100
    );
    this.updateVisualization();
  }

  /**
   * Clean up
   */
  async cleanup() {
    this.animationLoop.unregisterUpdateCallback("particle-lab-update");
  }
}

export default ParticleDynamicsLaboratory;
