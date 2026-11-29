/**
 * Application Initializer Module
 * 
 * Coordinates initialization of all core systems and provides the main
 * application interface for lab implementations.
 */

import { SceneManager } from "./scene-manager.js";
import { AnimationLoop } from "./animation-loop.js";
import { CameraControls } from "./controls.js";
import { AppState } from "./state.js";

export class PhotonApp {
  constructor(containerSelector = "#canvas-container") {
    this.container = document.querySelector(containerSelector);
    if (!containerSelector) {
      throw new Error(`Container element "${containerSelector}" not found`);
    }

    // Initialize core systems
    this.sceneManager = new SceneManager(this.container);
    this.animationLoop = new AnimationLoop(this.sceneManager);
    this.cameraControls = new CameraControls(
      this.sceneManager.camera,
      this.sceneManager.renderer.domElement
    );
    this.state = new AppState();

    // Track active laboratory
    this.activeLab = null;
    this.labModules = new Map();

    // Error handling
    this.setupErrorHandling();

    // Start animation loop
    this.animationLoop.start();
  }

  setupErrorHandling() {
    // Global error handler for uncaught exceptions
    window.addEventListener("error", (event) => {
      console.error("Uncaught error:", event.error);
      this.showErrorNotification(
        "An error occurred. Check the browser console for details."
      );
    });

    // Unhandled promise rejections
    window.addEventListener("unhandledrejection", (event) => {
      console.error("Unhandled promise rejection:", event.reason);
      this.showErrorNotification("A promise rejection occurred.");
    });
  }

  showErrorNotification(message) {
    // This will be integrated with the UI system in later priorities
    console.warn(message);
  }

  /**
   * Register a laboratory module
   * @param {string} labId - Laboratory identifier
   * @param {object} labModule - Laboratory implementation with init() and cleanup() methods
   */
  registerLaboratory(labId, labModule) {
    if (!labModule.init || typeof labModule.init !== "function") {
      throw new Error(`Lab module for "${labId}" must implement init() method`);
    }
    this.labModules.set(labId, labModule);
  }

  /**
   * Switch to a different laboratory
   * @param {string} labId - Laboratory identifier to activate
   */
  async switchLaboratory(labId) {
    // Clean up current lab
    if (this.activeLab) {
      await this.deactivateLab(this.activeLab);
    }

    // Activate new lab
    const labModule = this.labModules.get(labId);
    if (!labModule) {
      console.error(`Laboratory "${labId}" not found`);
      return;
    }

    try {
      await labModule.init({
        sceneManager: this.sceneManager,
        animationLoop: this.animationLoop,
        cameraControls: this.cameraControls,
        state: this.state,
      });
      this.activeLab = labId;
      this.state.switchLaboratory(labId);
    } catch (error) {
      console.error(`Error initializing lab "${labId}":`, error);
      this.showErrorNotification(`Failed to initialize ${labId}`);
    }
  }

  /**
   * Deactivate the current laboratory
   */
  async deactivateLab(labId) {
    const labModule = this.labModules.get(labId);
    if (labModule && labModule.cleanup) {
      try {
        await labModule.cleanup();
      } catch (error) {
        console.error(`Error cleaning up lab "${labId}":`, error);
      }
    }

    // Clear animation loop callbacks
    this.animationLoop.clearAllCallbacks();

    // Clear scene objects
    this.sceneManager.clearAllObjects();

    // Reset camera
    this.cameraControls.reset();
  }

  /**
   * Pause the animation
   */
  pause() {
    this.animationLoop.pause();
  }

  /**
   * Resume the animation
   */
  resume() {
    this.animationLoop.resume();
  }

  /**
   * Reset the current laboratory
   */
  reset() {
    if (this.activeLab) {
      const labModule = this.labModules.get(this.activeLab);
      if (labModule && labModule.reset) {
        labModule.reset();
      }
    }
    this.state.reset();
    this.animationLoop.reset();
  }

  /**
   * Dispose of all resources
   */
  dispose() {
    this.animationLoop.stop();
    this.cameraControls.dispose();
    this.sceneManager.dispose();
  }
}

export default PhotonApp;
