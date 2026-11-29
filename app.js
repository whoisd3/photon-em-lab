/**
 * PHOTON v2.0 Application Entry Point
 * 
 * Initializes the core application, registers laboratories, and handles navigation.
 * This module bridges the HTML UI with the ES module system.
 */

import PhotonApp from "./src/core/app.js";
import WaveLaboratory from "./src/labs/wave-lab.js";
import ParticleDynamicsLaboratory from "./src/labs/particle-lab.js";
import MagneticReconnectionLaboratory from "./src/labs/reconnection-lab.js";
import SymmetryAndComplexityLaboratory from "./src/labs/symmetry-lab.js";
import MMSExplorerLaboratory from "./src/labs/mms-lab.js";
import ResearchNotebookLaboratory from "./src/labs/notebook-lab.js";
import ReferencesAndMathematicsLaboratory from "./src/labs/references-lab.js";

/**
 * Main application initialization
 */
async function initializeApplication() {
  try {
    // Create the main application instance
    const app = new PhotonApp("#scene-container");

    // Register laboratories (Priority 1-5)
    // Labs are classes, so instantiate them
    app.registerLaboratory("wave-lab", new WaveLaboratory());
    app.registerLaboratory("particle-lab", new ParticleDynamicsLaboratory());
    app.registerLaboratory("reconnection-lab", new MagneticReconnectionLaboratory());
    app.registerLaboratory("symmetry-lab", new SymmetryAndComplexityLaboratory());
    app.registerLaboratory("mms-lab", new MMSExplorerLaboratory());
    app.registerLaboratory("notebook", new ResearchNotebookLaboratory());

    // Register Priority 6: References & Mathematics
    app.registerLaboratory("references", new ReferencesAndMathematicsLaboratory());

    // Initialize with the wave laboratory
    await app.switchLaboratory("wave-lab");

    // Wire up navigation buttons
    setupNavigation(app);

    // Wire up global UI controls
    setupGlobalControls(app);

    // Hide the fallback message
    const fallback = document.getElementById("fallback");
    if (fallback) {
      fallback.hidden = true;
    }

    console.log("PHOTON v2.0 Application initialized successfully");
  } catch (error) {
    console.error("Failed to initialize PHOTON application:", error);
    const fallback = document.getElementById("fallback");
    if (fallback) {
      fallback.textContent =
        "Failed to load the 3D visualization. Check the browser console for details.";
    }
  }
}

/**
 * Set up laboratory navigation
 */
function setupNavigation(app) {
  const navButtons = document.querySelectorAll(".nav-button");

  navButtons.forEach((button) => {
    button.addEventListener("click", async () => {
      const labId = button.dataset.lab;

      // Update active button state
      navButtons.forEach((btn) => btn.classList.remove("active"));
      button.classList.add("active");

      // Hide all lab containers and show the selected one
      document.querySelectorAll(".lab-container").forEach((container) => {
        container.classList.add("hidden");
      });
      const labContainer = document.getElementById(`lab-${labId}`);
      if (labContainer) {
        labContainer.classList.remove("hidden");
      }

      // The WebGL renderer is shared by the 3D laboratories. Move its existing
      // canvas into the active laboratory rather than creating duplicate contexts.
      const sceneContainer = document.getElementById("scene-container");
      const visualHost = labContainer?.querySelector(".visual-host");
      if (sceneContainer && visualHost) {
        visualHost.appendChild(sceneContainer);
        sceneContainer.classList.toggle("generic-scene", labId !== "wave-lab");
        sceneContainer.setAttribute("aria-label", labId === "wave-lab"
          ? "Three-dimensional electromagnetic wave travelling along the positive X axis."
          : `Three-dimensional ${button.getAttribute("aria-label")} visualization.`);
      }

      // Update topbar title
      const topbarLab = document.getElementById("topbar-lab");
      if (topbarLab) {
        const labName = button.getAttribute("aria-label") || "Lab";
        topbarLab.textContent = ` / ${labName.toUpperCase()}`;
      }

      // Switch the laboratory
      await app.switchLaboratory(labId);

      if (app.sceneManager && typeof app.sceneManager.resizeToContainer === "function") {
        requestAnimationFrame(() => app.sceneManager.resizeToContainer());
      }
    });
  });

  // Activate the wave lab by default
  const waveLabButton = document.querySelector('[data-lab="wave-lab"]');
  if (waveLabButton) {
    waveLabButton.classList.add("active");
  }
}

/**
 * Set up global UI controls
 */
function setupGlobalControls(app) {
  // Pause/Resume button
  const pauseButton = document.getElementById("pause");
  if (pauseButton) {
    pauseButton.addEventListener("click", () => {
      if (app.animationLoop.getPaused()) {
        app.resume();
        pauseButton.setAttribute("aria-pressed", "false");
        pauseButton.textContent = "Ⅱ  Pause";
      } else {
        app.pause();
        pauseButton.setAttribute("aria-pressed", "true");
        pauseButton.textContent = "▶  Resume";
      }
    });
  }

  // Reset button
  const resetButton = document.getElementById("reset");
  if (resetButton) {
    resetButton.addEventListener("click", () => {
      app.reset();
    });
  }
}

/**
 * Initialize when DOM is ready
 */
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initializeApplication);
} else {
  initializeApplication();
}

export { initializeApplication };
