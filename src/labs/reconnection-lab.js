/**
 * Magnetic Reconnection Laboratory
 * 
 * Interactive demonstration of magnetic reconnection in a simplified geometry.
 * This laboratory demonstrates a prescribed magnetic current-sheet profile,
 * a legacy asymmetric field option, and test-particle motion. Its line overlays
 * are schematic; it does not calculate active or self-consistent reconnection.
 * 
 * Model Classification: Prescribed-field test-particle simulation
 * This is NOT a self-consistent MHD or kinetic simulation. It demonstrates
 * the trajectory of test particles in an analytically prescribed field configuration.
 */

import * as THREE from "three";
import ParticleIntegrator from "../physics/particle-integrator.js";
import {
  AnalyticalFieldProvider,
  ReconnectionFieldConfiguration,
} from "../physics/electromagnetic-fields.js";
import { PHYSICAL_CONSTANTS } from "../physics/constants.js";
import { currentSheetCurrentDensity } from "../physics/reconnection-models.js";

class MagneticReconnectionLaboratory {
  constructor() {
    this.sceneManager = null;
    this.animationLoop = null;
    this.cameraControls = null;
    this.state = null;

    // Visualization components
    this.magneticFieldVisualization = null;
    this.fieldLines = [];
    this.particles = [];
    this.particleMesh = null;

    // Field configuration
    this.configuration = "symmetric"; // "symmetric" or "asymmetric"
    this.sheetY = 0;
    this.fieldStrength = 0.5; // Tesla
    this.sheetThickness = 1; // meters in the prescribed model
    this.guideFieldStrength = 0.2; // Tesla
    this.animationScale = 1;

    // Integrators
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
    this.dt = 1e-5;
  }

  async init(context) {
    this.sceneManager = context.sceneManager;
    this.animationLoop = context.animationLoop;
    this.cameraControls = context.cameraControls;
    this.state = context.state;

    // Create visualization
    this.createMagneticFieldVisualization();
    this.createParticleSystem();

    // Set up UI controls
    this.setupControls();

    // Register animation callback
    this.animationLoop.registerUpdateCallback(
      "reconnection-lab-update",
      (elapsed, delta, isPaused) => {
        this.onUpdate(elapsed, delta, isPaused);
      }
    );

    console.log(
      "Magnetic Reconnection Laboratory initialized - Prescribed-field test-particle model"
    );
  }

  /**
   * Create visualization of the magnetic field configuration
   */
  createMagneticFieldVisualization() {
    // Create field line representations
    const group = new THREE.Group();

    // Upper quadrant: +X field (red)
    this.createFieldLineQuadrant(
      group,
      new THREE.Vector3(1, 0.1, 0),
      0xff4444
    );
    // Lower quadrant: -X field (blue)
    this.createFieldLineQuadrant(
      group,
      new THREE.Vector3(-1, -0.1, 0),
      0x4444ff
    );
    // Marks the sheet center without implying an X-point topology.
    this.createSheetCenterMarker(group);

    this.sceneManager.registerObject("magnetic-field-reconnection", group);
  }

  /**
   * Create field line visualization for a quadrant
   */
  createFieldLineQuadrant(group, fieldDirection, color) {
    const lineCount = 8;
    const pointsPerLine = 20;
    const spacing = 3;

    for (let i = 0; i < lineCount; i++) {
      const positions = new Float32Array(pointsPerLine * 3);
      const startX = -6 + (i / lineCount) * 12;

      for (let j = 0; j < pointsPerLine; j++) {
        const z = -6 + (j / (pointsPerLine - 1)) * 12;
        positions[j * 3] = startX;
        positions[j * 3 + 1] = fieldDirection.y < 0 ? -6 : 6;
        positions[j * 3 + 2] = z;
      }

      const geometry = new THREE.BufferGeometry();
      geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));

      const material = new THREE.LineBasicMaterial({
        color,
        transparent: true,
        opacity: 0.4,
        linewidth: 1,
      });

      const line = new THREE.Line(geometry, material);
      group.add(line);
      this.fieldLines.push(line);
    }
  }

  /**
   * Mark the sheet center without labeling it as an X-point
   */
  createSheetCenterMarker(group) {
    const geometry = new THREE.IcosahedronGeometry(0.18, 1);
    const material = new THREE.MeshBasicMaterial({
      color: 0xb58cff,
      wireframe: true,
      transparent: true,
      opacity: 0.6,
    });
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(0, this.sheetY, 0);
    group.add(mesh);
  }

  /**
   * Create particle system
   */
  createParticleSystem() {
    const particleCount = 50;
    this.particles = this.generateParticles(particleCount);

    // Create geometry
    const positions = new Float32Array(particleCount * 3);
    const colors = new Float32Array(particleCount * 3);

    for (let i = 0; i < particleCount; i++) {
      const p = this.particles[i];
      positions[i * 3] = p.position.x;
      positions[i * 3 + 1] = p.position.y;
      positions[i * 3 + 2] = p.position.z;

      if (p.type === "electron") {
        colors[i * 3] = 0.72;
        colors[i * 3 + 1] = 0.85;
        colors[i * 3 + 2] = 1.0;
      } else {
        colors[i * 3] = 1.0;
        colors[i * 3 + 1] = 0.8;
        colors[i * 3 + 2] = 0.47;
      }
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));

    const material = new THREE.PointsMaterial({
      size: 0.15,
      vertexColors: true,
      transparent: true,
      opacity: 0.9,
      sizeAttenuation: true,
    });

    this.particleMesh = new THREE.Points(geometry, material);
    this.sceneManager.registerObject("particles-reconnection", this.particleMesh);
  }

  /**
   * Generate particles near the current sheet
   */
  generateParticles(count) {
    const particles = [];
    const electronsCount = Math.floor(count / 2);

    for (let i = 0; i < electronsCount; i++) {
      particles.push({
        position: new THREE.Vector3(
          (Math.random() - 0.5) * 10,
          (Math.random() - 0.5) * 2, // Concentrated near sheet
          (Math.random() - 0.5) * 10
        ),
        velocity: new THREE.Vector3(
          (Math.random() - 0.5) * 1e5,
          (Math.random() - 0.5) * 1e5,
          (Math.random() - 0.5) * 1e5
        ),
        type: "electron",
      });
    }

    for (let i = electronsCount; i < count; i++) {
      particles.push({
        position: new THREE.Vector3(
          (Math.random() - 0.5) * 10,
          (Math.random() - 0.5) * 2,
          (Math.random() - 0.5) * 10
        ),
        velocity: new THREE.Vector3(
          (Math.random() - 0.5) * 1e4,
          (Math.random() - 0.5) * 1e4,
          (Math.random() - 0.5) * 1e4
        ),
        type: "ion",
      });
    }

    return particles;
  }

  /**
   * Get magnetic field at position
   */
  getMagneticField(position) {
    if (this.configuration === "symmetric") {
      return ReconnectionFieldConfiguration.harrisCurrentSheet({
        sheetY: this.sheetY,
        fieldStrength: this.fieldStrength,
        sheetThickness: this.sheetThickness,
        guideField: this.guideFieldStrength,
      }).bField(position);
    } else {
      return ReconnectionFieldConfiguration.asymmetricReconnection({
        sheetY: this.sheetY,
        fieldStrengthGuide: this.guideFieldStrength,
        fieldStrengthAsymmetry: this.fieldStrength,
      }).bField(position);
    }
  }

  /**
   * Get electric field at position
   */
  getElectricField(position, time) {
    // Prescribed reconnection electric field
    // Can include a driving electric field or reconnection rate control
    return new THREE.Vector3(0, 0, 0);
  }

  /**
   * Set up UI controls
   */
  setupControls() {
    if (this.controlsInitialized) return;
    this.controlsInitialized = true;
    const asymmetricInput = document.getElementById("reconnection-asymmetric");
    if (asymmetricInput) {
      asymmetricInput.addEventListener("change", () => {
        this.configuration = asymmetricInput.checked ? "asymmetric" : "symmetric";
        this.reset();
      });
    }

    const guideInput = document.getElementById("guide-field");
    const guideOutput = document.getElementById("guide-field-value");
    if (guideInput) {
      guideInput.addEventListener("input", () => {
        this.guideFieldStrength = Number(guideInput.value);
        if (guideOutput) guideOutput.textContent = `${this.guideFieldStrength.toFixed(2)} T`;
      });
    }

    const resetButton = document.getElementById("reconnection-reset");
    if (resetButton) {
      resetButton.addEventListener("click", () => this.reset());
    }

    const strengthInput = document.getElementById("reconnection-strength");
    const strengthOutput = document.getElementById("reconnection-strength-value");
    if (strengthInput) {
      strengthInput.addEventListener("input", () => {
        this.fieldStrength = Number(strengthInput.value);
        if (strengthOutput) strengthOutput.textContent = `${this.fieldStrength.toFixed(2)} T`;
      });
    }

    const speedInput = document.getElementById("reconnection-speed");
    const speedOutput = document.getElementById("reconnection-speed-value");
    if (speedInput) {
      speedInput.addEventListener("input", () => {
        this.animationScale = Number(speedInput.value);
        if (speedOutput) speedOutput.textContent = `${this.animationScale.toFixed(2)}×`;
      });
    }

    const thicknessInput = document.getElementById("sheet-thickness");
    const thicknessOutput = document.getElementById("sheet-thickness-value");
    if (thicknessInput) {
      thicknessInput.addEventListener("input", () => {
        this.sheetThickness = Number(thicknessInput.value);
        if (thicknessOutput) {
          thicknessOutput.textContent = `${this.sheetThickness.toFixed(2)} m`;
        }
        this.updateCurrentDensity();
      });
    }

    [guideInput, strengthInput].forEach((input) => {
      input?.addEventListener("input", () => this.updateCurrentDensity());
    });
    asymmetricInput?.addEventListener("change", () => this.updateCurrentDensity());
    this.updateCurrentDensity();
  }

  updateCurrentDensity() {
    const display = document.getElementById("reconnection-current-density");
    if (!display) return;
    if (this.configuration !== "symmetric") {
      display.textContent = "Jz diagnostic is available for the symmetric tanh current-sheet preset only.";
      return;
    }
    const currentDensity = currentSheetCurrentDensity(0, {
      sheetY: this.sheetY,
      fieldStrength: this.fieldStrength,
      sheetThickness: this.sheetThickness,
    });
    display.textContent = `Center-sheet Jz = ${currentDensity.toExponential(3)} A/m² (from −(1/μ₀) dBx/dy).`;
  }

  /**
   * Integrate particles
   */
  integrateParticles(deltaTime, isPaused) {
    if (isPaused) return;

    for (const particle of this.particles) {
      const eField = this.getElectricField(particle.position, this.elapsedTime);
      const bField = this.getMagneticField(particle.position);

      const integrator =
        particle.type === "electron"
          ? this.electronIntegrator
          : this.ionIntegrator;

      integrator.stepBoris(particle, eField, bField, this.dt * this.animationScale);

      // Boundary conditions
      this.applyBoundaryConditions(particle);
    }
  }

  /**
   * Apply boundary conditions
   */
  applyBoundaryConditions(particle) {
    const boundsHalf = 12;

    if (Math.abs(particle.position.x) > boundsHalf) {
      particle.position.x = Math.sign(particle.position.x) * boundsHalf;
      particle.velocity.x *= -0.95;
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
    if (!this.particleMesh) return;

    const positions = this.particleMesh.geometry.attributes.position.array;

    for (let i = 0; i < this.particles.length; i++) {
      positions[i * 3] = this.particles[i].position.x;
      positions[i * 3 + 1] = this.particles[i].position.y;
      positions[i * 3 + 2] = this.particles[i].position.z;
    }

    this.particleMesh.geometry.attributes.position.needsUpdate = true;
  }

  /**
   * Animation frame callback
   */
  onUpdate(elapsed, delta, isPaused) {
    this.elapsedTime = elapsed;
    this.integrateParticles(delta, isPaused);
    this.updateVisualization();
  }

  /**
   * Reset laboratory
   */
  reset() {
    this.elapsedTime = 0;
    this.particles = this.generateParticles(50);
    this.updateVisualization();
  }

  /**
   * Clean up
   */
  async cleanup() {
    this.animationLoop.unregisterUpdateCallback("reconnection-lab-update");
  }
}

export default MagneticReconnectionLaboratory;
