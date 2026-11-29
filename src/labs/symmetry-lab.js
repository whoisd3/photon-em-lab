/**
 * Symmetry & Mathematical Complexity Laboratory
 * 
 * Investigation of symmetric and symmetry-broken systems, perturbation analysis,
 * and controlled complexity. This laboratory is particularly relevant to the
 * student's research on symmetry breaking and multiscale dynamics.
 * 
 * Key Questions Addressed:
 * 1. How does system complexity arise from symmetry breaking?
 * 2. What is the relationship between model complexity and predictive power?
 * 3. How do perturbations propagate through multiscale systems?
 * 4. Can we quantify when additional complexity improves representation?
 */

import * as THREE from "three";
import {
  SymmetricConfiguration,
  PerturbationAnalysis,
  DoubleWellVisualizer,
} from "../physics/symmetry.js";

class SymmetryAndComplexityLaboratory {
  constructor() {
    this.sceneManager = null;
    this.animationLoop = null;
    this.cameraControls = null;
    this.state = null;

    // Comparison models
    this.referenceModel = null;
    this.perturbedModel = null;

    // Visualization
    this.referenceSurface = null;
    this.perturbedSurface = null;
    this.trajectories = [];

    // Analysis results
    this.symmetryAnalysis = null;
    this.deviationAnalysis = null;
    this.harmonicAnalysis = null;

    // Current state
    this.activeComparison = "symmetric-vs-perturbed";
    this.perturbationMagnitude = 0.1;
    this.trajectoryCount = 0;
  }

  async init(context) {
    this.sceneManager = context.sceneManager;
    this.animationLoop = context.animationLoop;
    this.cameraControls = context.cameraControls;
    this.state = context.state;

    // Initialize models
    this.initializeModels();

    // Create visualizations
    this.createVisualization();

    // Set up controls
    this.setupControls();

    // Register animation callback
    this.animationLoop.registerUpdateCallback(
      "symmetry-lab-update",
      (elapsed, delta, isPaused) => {
        this.onUpdate(elapsed, delta, isPaused);
      }
    );

    console.log(
      "Symmetry & Complexity Laboratory initialized - Explicit symmetry breaking demonstration"
    );
  }

  /**
   * Initialize reference and perturbed models
   */
  initializeModels() {
    // Reference: Perfectly symmetric double-well potential
    this.referenceModel = new SymmetricConfiguration("double-well");
    this.referenceModel.parameters.alpha = 2.0;
    this.referenceModel.parameters.beta = 1.0;
    this.referenceModel.parameters.asymmetry = 0.0; // Symmetric

    // Perturbed: Same model with explicit symmetry breaking
    this.perturbedModel = new SymmetricConfiguration("double-well");
    this.perturbedModel.parameters.alpha = 2.0;
    this.perturbedModel.parameters.beta = 1.0;
    this.perturbedModel.parameters.asymmetry = this.perturbationMagnitude; // Breaking symmetry

    // Analyze
    this.updateAnalysis();
  }

  /**
   * Update all analysis results
   */
  updateAnalysis() {
    // Symmetry analysis
    this.symmetryAnalysis = {
      reference: this.referenceModel.analyzeSymmetry(),
      perturbed: this.perturbedModel.analyzeSymmetry(),
    };

    // Deviation analysis
    this.deviationAnalysis = PerturbationAnalysis.measureDeviation(
      this.referenceModel,
      this.perturbedModel
    );

    // Harmonic analysis
    this.harmonicAnalysis = {
      reference: PerturbationAnalysis.harmonicAnalysis(this.referenceModel),
      perturbed: PerturbationAnalysis.harmonicAnalysis(this.perturbedModel),
    };

    // Symmetry breaking analysis
    this.symmetryBreakingAnalysis =
      PerturbationAnalysis.analyzeSymmetryBreaking(
        this.referenceModel,
        this.perturbedModel
      );
  }

  /**
   * Create Three.js visualizations
   */
  createVisualization() {
    const group = new THREE.Group();

    // Reference potential surface (symmetric)
    this.referenceSurface = DoubleWellVisualizer.createPotentialSurface(
      this.referenceModel
    );
    this.referenceSurface.position.set(-4, 0, 0);
    this.referenceSurface.material.color.setHex(0x49baff);
    group.add(this.referenceSurface);

    // Perturbed potential surface (symmetry-broken)
    this.perturbedSurface = DoubleWellVisualizer.createPotentialSurface(
      this.perturbedModel
    );
    this.perturbedSurface.position.set(4, 0, 0);
    this.perturbedSurface.material.color.setHex(0xff9b50);
    group.add(this.perturbedSurface);

    // Labels
    const labelTexts = ["SYMMETRIC", "BROKEN"];
    for (let i = 0; i < labelTexts.length; i++) {
      const canvas = document.createElement("canvas");
      canvas.width = 256;
      canvas.height = 64;
      const ctx = canvas.getContext("2d");
      ctx.fillStyle = "#1a2a3a";
      ctx.fillRect(0, 0, 256, 64);
      ctx.fillStyle = i === 0 ? "#49baff" : "#ff9b50";
      ctx.font = "bold 32px Arial";
      ctx.textAlign = "center";
      ctx.fillText(labelTexts[i], 128, 44);

      const texture = new THREE.CanvasTexture(canvas);
      const material = new THREE.MeshBasicMaterial({ map: texture });
      const geometry = new THREE.PlaneGeometry(3, 0.75);
      const mesh = new THREE.Mesh(geometry, material);
      mesh.position.set(i === 0 ? -4 : 4, 3.5, 0);
      group.add(mesh);
    }

    this.sceneManager.registerObject("symmetry-visualization", group);
  }

  /**
   * Add a trajectory showing particle dynamics
   */
  addTrajectory(initialX, initialV) {
    if (this.trajectoryCount >= 5) return; // Limit trajectories

    const model =
      Math.random() < 0.5 ? this.referenceModel : this.perturbedModel;
    const trajectory = DoubleWellVisualizer.createTrajectory(model, {
      x: initialX,
      v: initialV,
      dt: 0.01,
      damping: 0.98,
    });

    trajectory.position.set(
      model === this.referenceModel ? -4 : 4,
      0,
      0
    );

    this.trajectories.push(trajectory);
    this.sceneManager.registerObject(
      `trajectory-${this.trajectoryCount}`,
      trajectory
    );
    this.trajectoryCount++;
  }

  /**
   * Set up HTML controls
   */
  setupControls() {
    // Will be extended with HTML controls in later iteration
  }

  /**
   * Update perturbation magnitude
   */
  setPerturbationMagnitude(magnitude) {
    this.perturbationMagnitude = magnitude;
    this.perturbedModel.parameters.asymmetry = magnitude;
    this.updateAnalysis();

    // Update visualization
    if (this.perturbedSurface) {
      const newSurface = DoubleWellVisualizer.createPotentialSurface(
        this.perturbedModel
      );
      newSurface.position.copy(this.perturbedSurface.position);
      newSurface.material.color.copy(this.perturbedSurface.material.color);

      // Replace in scene
      this.sceneManager.sceneManager.scene.remove(this.perturbedSurface);
      this.perturbedSurface.geometry.dispose();
      this.perturbedSurface.material.dispose();

      this.perturbedSurface = newSurface;
      this.sceneManager.sceneManager.scene.add(this.perturbedSurface);
    }
  }

  /**
   * Get diagnostic information for display
   */
  getDiagnostics() {
    return {
      reference: {
        isSymmetric: this.symmetryAnalysis.reference.isSymmetric,
        maxSymmetryResidual: this.symmetryAnalysis.reference.maxResidual.toExponential(2),
      },
      perturbed: {
        isSymmetric: this.symmetryAnalysis.perturbed.isSymmetric,
        asymmetryCoefficient: this.perturbationMagnitude.toFixed(4),
        maxSymmetryResidual: this.symmetryAnalysis.perturbed.maxResidual.toExponential(2),
      },
      deviation: {
        rmsDeviation: this.deviationAnalysis.rmsDeviation.toExponential(2),
        maxDeviation: this.deviationAnalysis.maxDeviation.toExponential(2),
      },
      symmetryBreaking: {
        type: this.symmetryBreakingAnalysis.type,
        hasMultipleMinima: this.symmetryBreakingAnalysis.hasMultipleMinima,
      },
    };
  }

  /**
   * Animation frame callback
   */
  onUpdate(elapsed, delta, isPaused) {
    // Rotate surfaces for visual interest
    if (!isPaused && this.referenceSurface && this.perturbedSurface) {
      this.referenceSurface.rotation.x += 0.001;
      this.perturbedSurface.rotation.x += 0.001;
    }
  }

  /**
   * Reset laboratory
   */
  reset() {
    // Clear trajectories
    for (let i = 0; i < this.trajectoryCount; i++) {
      this.sceneManager.unregisterObject(`trajectory-${i}`);
    }
    this.trajectories = [];
    this.trajectoryCount = 0;

    // Reset perturbation
    this.setPerturbationMagnitude(0.1);

    // Update visualization
    this.createVisualization();
  }

  /**
   * Clean up
   */
  async cleanup() {
    this.animationLoop.unregisterUpdateCallback("symmetry-lab-update");
  }
}

export default SymmetryAndComplexityLaboratory;
