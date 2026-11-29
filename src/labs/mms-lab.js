/**
 * MMS Explorer Laboratory
 * 
 * Interactive demonstration of NASA's Magnetospheric Multiscale (MMS) mission
 * and its study of magnetic reconnection at multiple scales.
 * 
 * This laboratory visualizes:
 * - MMS spacecraft constellation in tetrahedral formation
 * - Field measurements from each spacecraft
 * - Gradient and divergence calculations
 * - Passage through simulated reconnection event
 * - Scaling relationships in magnetic reconnection
 * 
 * This is an educational visualization, NOT a MMS data analysis tool or simulator.
 */

import * as THREE from "three";
import MMSConstellation from "../research/mms-spacecraft.js";

class MMSExplorerLaboratory {
  constructor() {
    this.sceneManager = null;
    this.animationLoop = null;
    this.cameraControls = null;
    this.state = null;

    // MMS constellation
    this.constellation = null;

    // Visualization
    this.spacecraftMeshes = [];
    this.orbits = [];
    this.fieldVectors = [];
    this.spacecraftSprites = [];
    this.formationLines = [];
    this.trajectoriesVisualization = null;

    // Field configuration
    this.fieldConfig = null;

    // Animation
    this.elapsedTime = 0;
    this.trajectoryTime = 0;
    this.maxTrajectoryTime = 5; // seconds of simulated time

    // Current state
    this.isInReconnection = false;
    this.trajectoryScale = 1;
  }

  async init(context) {
    this.sceneManager = context.sceneManager;
    this.animationLoop = context.animationLoop;
    this.cameraControls = context.cameraControls;
    this.state = context.state;
    this.spacecraftMeshes = [];
    this.spacecraftSprites = [];
    this.formationLines = [];

    // Initialize MMS constellation
    this.constellation = new MMSConstellation();
    this.constellation.separationDistance = Number(document.getElementById("mms-separation")?.value ?? 20);
    this.trajectoryTime = 0;
    this.cameraControls.target.set(0, 0, 0);
    this.cameraControls.spherical.radius = Math.max(40, this.constellation.separationDistance * 2);
    this.cameraControls.updateCameraPosition();
    this.constellation.spacecrafts.forEach((spacecraft, index) => {
      spacecraft.position.copy(this.getSpacecraftOriginalPosition(index));
    });

    // Set up field configuration
    this.setupFieldConfiguration();

    // Create visualizations
    this.createSpacecraftVisualization();
    this.createTetrahedralConnections();
    this.updateTelemetry(0);

    // Set up controls
    this.setupControls();

    // Register animation callback
    this.animationLoop.registerUpdateCallback(
      "mms-lab-update",
      (elapsed, delta, isPaused) => {
        this.onUpdate(elapsed, delta, isPaused);
      }
    );

    console.log("MMS Explorer Laboratory initialized - Educational magnetic reconnection demonstration");
  }

  /**
   * Configure the field for reconnection event
   */
  setupFieldConfiguration() {
    // Use Harris current sheet configuration
    this.fieldConfig = {
      eField: (position, time) => {
        // Reconnection electric field: Y-directed in the sheet
        return new THREE.Vector3(0, 0.1 * Math.sin(time * 0.5), 0);
      },
      bField: (position, time) => {
        // Harris current sheet
        const sheetY = 0;
        const fieldStrength = 1.0;
        const ySide = position.y > sheetY ? 1 : -1;

        // Also include guide field (Z-direction)
        const guideField = 0.3;
        return new THREE.Vector3(
          fieldStrength * ySide * Math.tanh((position.y - sheetY) * 2),
          0,
          guideField
        );
      },
    };
  }

  /**
   * Create spacecraft visualization
   */
  createSpacecraftVisualization() {
    const group = new THREE.Group();

    for (const sc of this.constellation.spacecrafts) {
      // Spacecraft body (small sphere)
      const geometry = new THREE.IcosahedronGeometry(0.5, 2);
      const material = new THREE.MeshPhongMaterial({
        color: 0x49baff,
        emissive: 0x1a3a4a,
      });
      const mesh = new THREE.Mesh(geometry, material);
      mesh.position.copy(sc.position);
      mesh.userData.spacecraft = sc;

      group.add(mesh);
      this.spacecraftMeshes.push(mesh);

      // Label
      const canvas = document.createElement("canvas");
      canvas.width = 128;
      canvas.height = 32;
      const ctx = canvas.getContext("2d");
      ctx.fillStyle = "#050810";
      ctx.fillRect(0, 0, 128, 32);
      ctx.fillStyle = "#49baff";
      ctx.font = "bold 16px Arial";
      ctx.textAlign = "center";
      ctx.fillText(sc.name, 64, 22);

      const texture = new THREE.CanvasTexture(canvas);
      const spriteMaterial = new THREE.SpriteMaterial({ map: texture });
      const sprite = new THREE.Sprite(spriteMaterial);
      sprite.scale.set(2, 0.5, 1);
      sprite.position.copy(sc.position);
      sprite.position.y += 2;
      this.spacecraftSprites.push(sprite);
      group.add(sprite);
    }

    this.sceneManager.registerObject("mms-spacecraft", group);
  }

  /**
   * Create tetrahedral connections between spacecraft
   */
  createTetrahedralConnections() {
    const group = new THREE.Group();
    this.formationLines = [];

    // Draw lines connecting all pairs of spacecraft
    for (let i = 0; i < this.constellation.spacecrafts.length; i++) {
      for (let j = i + 1; j < this.constellation.spacecrafts.length; j++) {
        const positions = new Float32Array(6);
        const sc1 = this.constellation.spacecrafts[i].position;
        const sc2 = this.constellation.spacecrafts[j].position;

        positions[0] = sc1.x;
        positions[1] = sc1.y;
        positions[2] = sc1.z;
        positions[3] = sc2.x;
        positions[4] = sc2.y;
        positions[5] = sc2.z;

        const geometry = new THREE.BufferGeometry();
        geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));

        const material = new THREE.LineBasicMaterial({
          color: 0x49baff,
          transparent: true,
          opacity: 0.3,
          linewidth: 1,
        });

        const line = new THREE.Line(geometry, material);
        group.add(line);
        this.formationLines.push(line);
      }
    }

    this.sceneManager.registerObject("mms-formation", group);
  }

  /**
   * Update spacecraft positions along trajectory through reconnection region
   */
  updateSpacecraftTrajectory(time) {
    // Simple trajectory: move constellation through the reconnection sheet
    const baseVelocity = 5; // km/s (simulation units)
    const trajectoryOffset = new THREE.Vector3(baseVelocity * time, 0, 0);

    for (let i = 0; i < this.constellation.spacecrafts.length; i++) {
      const sc = this.constellation.spacecrafts[i];
      const originalPosition = this.getSpacecraftOriginalPosition(i);
      sc.position.copy(originalPosition).add(trajectoryOffset);

      // Update mesh position
      this.spacecraftMeshes[i].position.copy(sc.position);
      if (this.spacecraftSprites[i]) {
        this.spacecraftSprites[i].position.copy(sc.position);
        this.spacecraftSprites[i].position.y += 2;
      }
    }

    // Check if in reconnection region
    this.isInReconnection = this.constellation.isInReconnectionRegion(0.5);
    this.updateFormationConnections();
  }

  updateFormationConnections() {
    let lineIndex = 0;
    for (let i = 0; i < this.constellation.spacecrafts.length; i++) {
      for (let j = i + 1; j < this.constellation.spacecrafts.length; j++) {
        const line = this.formationLines[lineIndex++];
        if (!line) continue;
        const sc1 = this.constellation.spacecrafts[i].position;
        const sc2 = this.constellation.spacecrafts[j].position;
        const positions = line.geometry.attributes.position.array;
        positions[0] = sc1.x;
        positions[1] = sc1.y;
        positions[2] = sc1.z;
        positions[3] = sc2.x;
        positions[4] = sc2.y;
        positions[5] = sc2.z;
        line.geometry.attributes.position.needsUpdate = true;
      }
    }
  }

  /**
   * Get original spacecraft position in tetrahedral formation
   */
  getSpacecraftOriginalPosition(index) {
    const r = this.constellation.separationDistance / 2;
    const positions = [
      new THREE.Vector3(r, r, r),
      new THREE.Vector3(r, -r, -r),
      new THREE.Vector3(-r, r, -r),
      new THREE.Vector3(-r, -r, r),
    ];
    return positions[index];
  }

  /**
   * Update telemetry from fields
   */
  updateTelemetry(time) {
    this.constellation.updateTelemetry(
      this.fieldConfig.eField,
      this.fieldConfig.bField,
      time
    );
  }

  /**
   * Set up HTML controls
   */
  setupControls() {
    if (this.controlsInitialized) {
      this.updateDiagnosticsDisplay();
      return;
    }
    this.controlsInitialized = true;
    const separationInput = document.getElementById("mms-separation");
    const separationOutput = document.getElementById("mms-separation-value");
    if (separationInput) {
      separationInput.addEventListener("input", () => {
        const separation = Number(separationInput.value);
        this.constellation.separationDistance = separation;
        this.cameraControls.spherical.radius = Math.max(40, separation * 2);
        this.cameraControls.updateCameraPosition();
        if (separationOutput) separationOutput.textContent = `${separation} m`;
        this.updateSpacecraftTrajectory(this.trajectoryTime);
        this.sceneManager.unregisterObject("mms-formation");
        this.formationLines = [];
        this.createTetrahedralConnections();
        this.updateDiagnosticsDisplay();
      });
    }

    const resetButton = document.getElementById("mms-reset");
    if (resetButton) {
      resetButton.addEventListener("click", () => this.reset());
    }
    const speedInput = document.getElementById("mms-speed");
    const speedOutput = document.getElementById("mms-speed-value");
    if (speedInput) {
      speedInput.addEventListener("input", () => {
        this.trajectoryScale = Number(speedInput.value);
        if (speedOutput) speedOutput.textContent = `${this.trajectoryScale.toFixed(2)}×`;
      });
    }
    this.updateDiagnosticsDisplay();
  }

  updateDiagnosticsDisplay() {
    const display = document.getElementById("mms-diagnostics");
    if (!display) return;
    const diagnostics = this.getDiagnostics();
    display.innerHTML =
      `<strong>Formation:</strong> ${diagnostics.constellation.formation}<br>` +
      `<strong>Separation:</strong> ${diagnostics.constellation.separation} m<br>` +
      `<strong>Reconnection:</strong> ${diagnostics.inReconnection ? "entered" : "outside"}<br>` +
      `<strong>|B| MMS1:</strong> ${diagnostics.mms1Telemetry.bMag} nT`;
  }

  /**
   * Get diagnostic display
   */
  getDiagnostics() {
    const summary = this.constellation.getSummary();
    const sc1 = this.constellation.spacecrafts[0];

    return {
      time: this.trajectoryTime.toFixed(2),
      inReconnection: this.isInReconnection,
      mms1Telemetry: {
        bMag: Math.sqrt(
          sc1.telemetry.bFieldX ** 2 +
            sc1.telemetry.bFieldY ** 2 +
            sc1.telemetry.bFieldZ ** 2
        ).toFixed(2),
        eMag: Math.sqrt(
          sc1.telemetry.eFieldX ** 2 +
            sc1.telemetry.eFieldY ** 2 +
            sc1.telemetry.eFieldZ ** 2
        ).toFixed(3),
      },
      constellation: {
        separation: this.constellation.separationDistance.toFixed(1),
        formation: "Tetrahedral",
      },
    };
  }

  /**
   * Animation frame callback
   */
  onUpdate(elapsed, delta, isPaused) {
    this.elapsedTime = elapsed;

    if (!isPaused) {
      this.trajectoryTime += delta * this.trajectoryScale;

      // Reset trajectory when complete
      if (this.trajectoryTime > this.maxTrajectoryTime) {
        this.trajectoryTime = 0;
      }

      // Update spacecraft positions and telemetry
      this.updateSpacecraftTrajectory(this.trajectoryTime);
      this.updateTelemetry(this.trajectoryTime);
      this.cameraControls.target.x = 5 * this.trajectoryTime;
      this.cameraControls.updateCameraPosition();
    }

    // Visual feedback when in reconnection region
    if (this.spacecraftMeshes.length > 0) {
      for (const mesh of this.spacecraftMeshes) {
        mesh.material.color.setHex(this.isInReconnection ? 0xff9b50 : 0x49baff);
        mesh.material.emissive.setHex(
          this.isInReconnection ? 0x663300 : 0x1a3a4a
        );
      }
    }
    this.updateDiagnosticsDisplay();
  }

  /**
   * Reset laboratory
   */
  reset() {
    this.trajectoryTime = 0;
    this.isInReconnection = false;
    const separationInput = document.getElementById("mms-separation");
    const separationOutput = document.getElementById("mms-separation-value");
    if (separationInput) {
      separationInput.value = "20";
      this.constellation.separationDistance = 20;
    }
    if (separationOutput) separationOutput.textContent = "20 m";
    this.updateSpacecraftTrajectory(0);
    this.updateTelemetry(0);
    this.updateFormationConnections();
    this.updateDiagnosticsDisplay();
  }

  /**
   * Clean up
   */
  async cleanup() {
    this.animationLoop.unregisterUpdateCallback("mms-lab-update");
  }
}

export default MMSExplorerLaboratory;
