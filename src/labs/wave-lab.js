/**
 * Wave Laboratory Module
 * 
 * Implements the original PHOTON electromagnetic wave visualization.
 * This module maintains the existing functionality while integrating with
 * the new modular architecture.
 * 
 * The wave laboratory demonstrates:
 * - Analytical plane wave propagation along +X axis
 * - Electric field oscillating along Y axis
 * - Magnetic field oscillating along Z axis
 * - Independent normalized field amplitudes
 * - Frequency range: 400-790 THz (visible spectrum)
 */

import * as THREE from "three";
import { PHYSICAL_CONSTANTS, computeWavelength, computePhotonEnergyEv, computeAngularFrequency, computeWaveNumber } from "../physics/constants.js";

class WaveLaboratory {
  constructor() {
    this.sceneManager = null;
    this.animationLoop = null;
    this.cameraControls = null;
    this.state = null;

    // Three.js scene components
    this.electricField = null;
    this.magneticField = null;
    this.particlesGeometry = null;
    this.particles = null;
    this.grid = null;
    this.axisLine = null;

    // Animation state
    this.elapsedTime = 0;
  }

  /**
   * Initialize the wave laboratory
   * @param {object} context - Application context { sceneManager, animationLoop, cameraControls, state }
   */
  async init(context) {
    this.sceneManager = context.sceneManager;
    this.animationLoop = context.animationLoop;
    this.cameraControls = context.cameraControls;
    this.state = context.state;

    // Create Three.js geometry
    this.createFieldGeometry();
    this.createParticles();
    this.createReferenceGeometry();

    // Set up UI controls
    this.setupControls();

    // Register animation callback
    this.animationLoop.registerUpdateCallback("wave-lab-update", (elapsed, delta, isPaused) => {
      this.onUpdate(elapsed, delta, isPaused);
    });

    // Initial update
    this.updateCamera();
    this.updateMeasurements();
    this.updateVisualization();
  }

  /**
   * Create field geometry (curves and vector segments)
   */
  createFieldGeometry() {
    // Electric field (Y-axis oscillation)
    this.electricField = this.createField(0x49baff);
    this.sceneManager.registerObject("electric-field", this.electricField.group);

    // Magnetic field (Z-axis oscillation)
    this.magneticField = this.createField(0xff9b50);
    this.sceneManager.registerObject("magnetic-field", this.magneticField.group);
  }

  /**
   * Create a single field (curve + vectors)
   * @param {number} color - Three.js color value
   * @returns {object} Field object with geometry and positions
   */
  createField(color) {
    const group = new THREE.Group();
    const sampleCount = 241; // Curve sample points
    const vectorCount = 31; // Vector arrows

    // Position buffers for curve and vectors
    const curvePositions = new Float32Array(sampleCount * 3);
    const vectorPositions = new Float32Array(vectorCount * 2 * 3);

    // Create geometries
    const curveGeometry = new THREE.BufferGeometry();
    curveGeometry.setAttribute("position", new THREE.BufferAttribute(curvePositions, 3));

    const vectorGeometry = new THREE.BufferGeometry();
    vectorGeometry.setAttribute("position", new THREE.BufferAttribute(vectorPositions, 3));

    // Create materials
    const lineMaterial = new THREE.LineBasicMaterial({ color });
    const vectorMaterial = new THREE.LineBasicMaterial({
      color,
      transparent: true,
      opacity: 0.45,
    });

    // Create meshes
    group.add(new THREE.Line(curveGeometry, lineMaterial));
    group.add(new THREE.LineSegments(vectorGeometry, vectorMaterial));

    return {
      group,
      sampleCount,
      vectorCount,
      curvePositions,
      vectorPositions,
      curveGeometry,
      vectorGeometry,
    };
  }

  /**
   * Create decorative particles
   */
  createParticles() {
    const count = 320;
    const positions = new Float32Array(count * 3);

    // Random positions within scene bounds
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 24;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 12;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 12;
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));

    const material = new THREE.PointsMaterial({
      color: 0x7794b2,
      size: 0.045,
      transparent: true,
      opacity: 0.6,
      depthWrite: false,
    });

    this.particles = new THREE.Points(geometry, material);
    this.sceneManager.registerObject("particles", this.particles);
  }

  /**
   * Create reference geometry (grid and axis)
   */
  createReferenceGeometry() {
    // Grid helper in XZ plane
    this.grid = new THREE.GridHelper(20, 20, 0x35526c, 0x1b2e40);
    this.grid.position.y = -2.6;
    this.sceneManager.registerObject("grid", this.grid);

    // X-axis line
    const axisGeometry = new THREE.BufferGeometry();
    axisGeometry.setAttribute(
      "position",
      new THREE.BufferAttribute(new Float32Array([-8.5, 0, 0, 8.5, 0, 0]), 3)
    );
    this.axisLine = new THREE.Line(
      axisGeometry,
      new THREE.LineBasicMaterial({ color: 0x59748d })
    );
    this.sceneManager.registerObject("axis", this.axisLine);
  }

  /**
   * Set up HTML control listeners
   */
  setupControls() {
    if (this.controlsInitialized) return;
    this.controlsInitialized = true;
    // Frequency slider
    const frequencyInput = document.getElementById("frequency");
    if (frequencyInput) {
      frequencyInput.addEventListener("input", () => {
        this.updateMeasurements();
        this.updateVisualization();
      });
    }

    const frequencyNumber = document.getElementById("frequency-number");
    if (frequencyNumber) {
      frequencyNumber.addEventListener("change", () => {
        const frequency = Math.max(400, Math.min(790, Number(frequencyNumber.value) || 500));
        frequencyInput.value = String(Math.round(frequency));
        frequencyNumber.value = String(Math.round(frequency));
        this.updateMeasurements();
        this.updateVisualization();
      });
    }

    document.querySelectorAll("[data-frequency]").forEach((button) => {
      button.addEventListener("click", () => {
        const frequency = Number(button.dataset.frequency);
        if (frequencyInput) frequencyInput.value = String(frequency);
        if (frequencyNumber) frequencyNumber.value = String(frequency);
        document.querySelectorAll("[data-frequency]").forEach((item) => item.classList.remove("active"));
        button.classList.add("active");
        this.updateMeasurements();
        this.updateVisualization();
      });
    });

    this.setupEditableProperties();

    // Amplitude slider
    const amplitudeInput = document.getElementById("amplitude");
    if (amplitudeInput) {
      amplitudeInput.addEventListener("input", () => {
        this.updateMeasurements();
      });
    }

    // Phase slider
    const phaseInput = document.getElementById("phase");
    if (phaseInput) {
      phaseInput.addEventListener("input", () => {
        this.updateMeasurements();
      });
    }

    // Animation speed slider
    const speedInput = document.getElementById("speed");
    if (speedInput) {
      speedInput.addEventListener("input", () => {
        this.updateMeasurements();
      });
    }

    // Camera angle slider
    const cameraInput = document.getElementById("camera");
    if (cameraInput) {
      cameraInput.addEventListener("input", () => {
        this.updateMeasurements();
        this.updateCamera();
      });
    }

    // Field visibility checkboxes
    const electricCheckbox = document.getElementById("show-electric");
    if (electricCheckbox) {
      electricCheckbox.addEventListener("change", () => {
        this.updateVisualization();
      });
    }

    const magneticCheckbox = document.getElementById("show-magnetic");
    if (magneticCheckbox) {
      magneticCheckbox.addEventListener("change", () => {
        this.updateVisualization();
      });
    }

    const particlesCheckbox = document.getElementById("show-particles");
    if (particlesCheckbox) {
      particlesCheckbox.addEventListener("change", () => {
        this.updateVisualization();
      });
    }
  }

  setupEditableProperties() {
    const frequencyInput = document.getElementById("frequency");
    if (!frequencyInput) return;

    const setFrequency = (frequencyTHz) => {
      const clamped = Math.max(400, Math.min(790, frequencyTHz));
      frequencyInput.value = String(clamped);
      const frequencyNumber = document.getElementById("frequency-number");
      if (frequencyNumber) frequencyNumber.value = String(Math.round(clamped));
      this.updateMeasurements();
      this.updateVisualization();
    };

    const wavelengthInput = document.getElementById("wavelength");
    if (wavelengthInput) {
      wavelengthInput.addEventListener("change", () => {
        const wavelengthNm = Number(wavelengthInput.value);
        if (Number.isFinite(wavelengthNm) && wavelengthNm > 0) {
          setFrequency(PHYSICAL_CONSTANTS.c / (wavelengthNm * 1e-9) / 1e12);
        }
      });
    }

    const energyInput = document.getElementById("energy");
    if (energyInput) {
      energyInput.addEventListener("change", () => {
        const energyEv = Number(energyInput.value);
        if (Number.isFinite(energyEv) && energyEv > 0) {
          setFrequency((energyEv * PHYSICAL_CONSTANTS.eV_to_J) / PHYSICAL_CONSTANTS.h / 1e12);
        }
      });
    }

    const angularInput = document.getElementById("angular-frequency");
    if (angularInput) {
      angularInput.addEventListener("change", () => {
        const angularFrequency = Number(angularInput.value);
        if (Number.isFinite(angularFrequency) && angularFrequency > 0) {
          setFrequency((angularFrequency / (2 * Math.PI)) / 1e12);
        }
      });
    }

    const waveNumberInput = document.getElementById("wave-number");
    if (waveNumberInput) {
      waveNumberInput.addEventListener("change", () => {
        const waveNumber = Number(waveNumberInput.value);
        if (Number.isFinite(waveNumber) && waveNumber > 0) {
          setFrequency(PHYSICAL_CONSTANTS.c * waveNumber / (2 * Math.PI) / 1e12);
        }
      });
    }
  }

  /**
   * Update camera position based on angle slider
   */
  updateCamera() {
    const cameraInput = document.getElementById("camera");
    if (!cameraInput || !this.sceneManager.camera) return;

    const angleRadians = (Number(cameraInput.value) * Math.PI) / 180;
    this.sceneManager.camera.position.set(
      11,
      14 * Math.sin(angleRadians) - 1.3,
      14 * Math.cos(angleRadians)
    );
    this.sceneManager.camera.lookAt(0, -1.3, 0);
  }

  /**
   * Update measurement display values
   */
  updateMeasurements() {
    const frequencyInput = document.getElementById("frequency");
    if (!frequencyInput) return;

    const frequencyTHz = Number(frequencyInput.value);
    const frequencyHz = frequencyTHz * 1e12;

    // Calculate physical quantities
    const wavelengthM = computeWavelength(frequencyHz);
    const energyEv = computePhotonEnergyEv(frequencyHz);
    const angularFreq = computeAngularFrequency(frequencyHz);
    const waveNum = computeWaveNumber(wavelengthM);

    // Update output displays
    const outputs = {
      frequency: document.getElementById("frequency-value"),
      amplitude: document.getElementById("amplitude-value"),
      phase: document.getElementById("phase-value"),
      speed: document.getElementById("speed-value"),
      camera: document.getElementById("camera-value"),
      wavelength: document.getElementById("wavelength"),
      energy: document.getElementById("energy"),
      angularFrequency: document.getElementById("angular-frequency"),
      waveNumber: document.getElementById("wave-number"),
    };

    if (outputs.frequency) outputs.frequency.textContent = frequencyTHz + " THz";
    if (outputs.amplitude)
      outputs.amplitude.textContent = Number(document.getElementById("amplitude").value).toFixed(2) + "×";
    if (outputs.phase)
      outputs.phase.textContent = document.getElementById("phase").value + "°";
    if (outputs.speed)
      outputs.speed.textContent = Number(document.getElementById("speed").value).toFixed(2) + "×";
    if (outputs.camera)
      outputs.camera.textContent = document.getElementById("camera").value + "°";
    const frequencyNumber = document.getElementById("frequency-number");
    if (frequencyNumber && document.activeElement !== frequencyNumber) {
      frequencyNumber.value = String(Math.round(frequencyTHz));
    }
    if (outputs.wavelength && document.activeElement !== outputs.wavelength)
      outputs.wavelength.value = (wavelengthM * 1e9).toFixed(3);
    if (outputs.energy && document.activeElement !== outputs.energy)
      outputs.energy.value = energyEv.toFixed(6);
    if (outputs.angularFrequency && document.activeElement !== outputs.angularFrequency)
      outputs.angularFrequency.value = angularFreq.toExponential(3);
    if (outputs.waveNumber && document.activeElement !== outputs.waveNumber)
      outputs.waveNumber.value = waveNum.toExponential(3);
  }

  /**
   * Update field visualization
   */
  updateVisualization() {
    const electricCheckbox = document.getElementById("show-electric");
    const magneticCheckbox = document.getElementById("show-magnetic");
    const particlesCheckbox = document.getElementById("show-particles");

    if (this.electricField) {
      this.electricField.group.visible = electricCheckbox ? electricCheckbox.checked : true;
    }
    if (this.magneticField) {
      this.magneticField.group.visible = magneticCheckbox ? magneticCheckbox.checked : true;
    }
    if (this.particles) {
      this.particles.visible = particlesCheckbox ? particlesCheckbox.checked : true;
    }
  }

  /**
   * Update field positions based on animation time
   */
  updateFieldPositions(elapsed) {
    if (!this.electricField || !this.magneticField) return;

    const frequencyInput = document.getElementById("frequency");
    const amplitudeInput = document.getElementById("amplitude");
    const phaseInput = document.getElementById("phase");

    if (!frequencyInput || !amplitudeInput || !phaseInput) return;

    const frequencyTHz = Number(frequencyInput.value);
    const amplitude = Number(amplitudeInput.value);
    const phaseDegreesRadians = (Number(phaseInput.value) * Math.PI) / 180;

    // Normalization: at 500 THz the drawn wavelength is 4 scene units,
    // and the temporal frequency is 0.35 cycles per animation second.
    // Both k and omega scale by f/500, so visual speed stays constant.
    const frequencyRatio = frequencyTHz / 500;
    const k = (2 * Math.PI) / 4 * frequencyRatio; // 2π/4 = π/2
    const omega = 2 * Math.PI * 0.35 * frequencyRatio;

    // Update electric field (Y component)
    this.updateFieldComponent(
      this.electricField,
      "y",
      1.65 * amplitude,
      k,
      omega,
      phaseDegreesRadians,
      elapsed
    );

    // Update magnetic field (Z component)
    this.updateFieldComponent(
      this.magneticField,
      "z",
      1.25 * amplitude,
      k,
      omega,
      phaseDegreesRadians,
      elapsed
    );
  }

  /**
   * Update a single field component
   */
  updateFieldComponent(field, component, visualScale, k, omega, phase, elapsed) {
    function valueAt(x) {
      return visualScale * Math.sin(k * x - omega * elapsed + phase);
    }

    // Update curve positions
    for (let i = 0; i < field.sampleCount; i++) {
      const x = -8 + (16 * i) / (field.sampleCount - 1);
      const index = i * 3;
      field.curvePositions[index] = x;
      field.curvePositions[index + 1] = component === "y" ? valueAt(x) : 0;
      field.curvePositions[index + 2] = component === "z" ? valueAt(x) : 0;
    }

    // Update vector positions
    for (let i = 0; i < field.vectorCount; i++) {
      const x = -8 + (16 * i) / (field.vectorCount - 1);
      const index = i * 6;
      field.vectorPositions[index] = x;
      field.vectorPositions[index + 1] = 0;
      field.vectorPositions[index + 2] = 0;
      field.vectorPositions[index + 3] = x;
      field.vectorPositions[index + 4] = component === "y" ? valueAt(x) : 0;
      field.vectorPositions[index + 5] = component === "z" ? valueAt(x) : 0;
    }

    // Mark buffers for GPU upload
    field.curveGeometry.attributes.position.needsUpdate = true;
    field.vectorGeometry.attributes.position.needsUpdate = true;
  }

  /**
   * Animation frame callback
   */
  onUpdate(elapsed, delta, isPaused) {
    // Track elapsed time (accounting for pause state)
    if (!isPaused) {
      const speedInput = document.getElementById("speed");
      const speed = speedInput ? Number(speedInput.value) : 1.0;
      this.elapsedTime += delta * speed;
    }

    // Update field positions
    this.updateFieldPositions(this.elapsedTime);
  }

  /**
   * Reset laboratory to default state
   */
  reset() {
    // Reset input controls to defaults
    const inputs = ["frequency", "amplitude", "phase", "speed", "camera"];
    inputs.forEach((name) => {
      const input = document.getElementById(name);
      if (input) {
        input.value = input.defaultValue;
      }
    });

    const checkboxes = ["show-electric", "show-magnetic", "show-particles"];
    checkboxes.forEach((name) => {
      const checkbox = document.getElementById(name);
      if (checkbox) {
        checkbox.checked = checkbox.defaultChecked;
      }
    });

    // Reset animation
    this.elapsedTime = 0;

    // Update displays
    this.updateMeasurements();
    this.updateVisualization();
    this.updateCamera();
  }

  /**
   * Clean up when switching away from this laboratory
   */
  async cleanup() {
    this.animationLoop.unregisterUpdateCallback("wave-lab-update");
    // Scene objects are cleaned up by SceneManager
  }
}

export default WaveLaboratory;
