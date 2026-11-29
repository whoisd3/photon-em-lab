/**
 * State Management Module
 * 
 * Provides centralized state management for the PHOTON v2.0 application.
 * Tracks laboratory selection, visualization parameters, and user preferences.
 */

export class AppState {
  constructor() {
    // Current active laboratory
    this.currentLab = "wave-lab";

    // Available laboratories
    this.laboratories = [
      { id: "wave-lab", name: "Wave Laboratory", priority: 1 },
      { id: "particle-lab", name: "Particle Dynamics", priority: 2 },
      {
        id: "reconnection-lab",
        name: "Magnetic Reconnection",
        priority: 2,
      },
      { id: "symmetry-lab", name: "Symmetry & Complexity", priority: 3 },
      { id: "mms-lab", name: "MMS Explorer", priority: 4 },
      { id: "notebook", name: "Research Notebook", priority: 5 },
      { id: "references", name: "References & Mathematics", priority: 6 },
    ];

    // Global visualization settings
    this.visualization = {
      showElectricField: true,
      showMagneticField: true,
      showParticles: true,
      showGrid: false,
      showTrails: false,
      particleDensity: 100,
      animationSpeed: 1.0,
      cameraAutoRotate: false,
      cameraAutoRotateSpeed: 0.1,
    };

    // Global physics parameters
    this.physics = {
      frequency: 500e12, // Hz (default: 500 THz, green light)
      relativeAmplitude: 1.0, // Normalized electric field amplitude
      initialPhase: 0, // Phase offset in radians
      fieldNormalization: "independent", // "independent" or "coupled"
    };

    // Research notebook settings
    this.notebook = {
      experiments: [], // Array of saved experiments
      notes: {}, // Key-value store of research notes
      references: [], // Associated references
    };

    // Accessibility settings
    this.accessibility = {
      prefersReducedMotion: window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches,
      highContrast: window.matchMedia("(prefers-contrast: more)").matches,
      fontSize: "medium", // "small", "medium", "large"
    };

    // UI state
    this.ui = {
      showAdvanced: false,
      showMathematics: false,
      activePanel: null,
      isMobile: window.innerWidth < 768,
    };

    // State change listeners
    this.listeners = new Map();

    // Initialize media query listeners
    this.initMediaQueryListeners();
  }

  initMediaQueryListeners() {
    window
      .matchMedia("(prefers-reduced-motion: reduce)")
      .addEventListener("change", (e) => {
        this.accessibility.prefersReducedMotion = e.matches;
        this.notifyListeners("accessibility");
      });

    window
      .matchMedia("(prefers-contrast: more)")
      .addEventListener("change", (e) => {
        this.accessibility.highContrast = e.matches;
        this.notifyListeners("accessibility");
      });

    window.addEventListener("resize", () => {
      const wasMobile = this.ui.isMobile;
      this.ui.isMobile = window.innerWidth < 768;
      if (wasMobile !== this.ui.isMobile) {
        this.notifyListeners("ui");
      }
    });
  }

  /**
   * Subscribe to state changes
   * @param {string} key - State key to listen for changes (e.g., "visualization", "physics")
   * @param {Function} callback - Called when state changes
   * @returns {Function} Unsubscribe function
   */
  subscribe(key, callback) {
    if (!this.listeners.has(key)) {
      this.listeners.set(key, []);
    }
    this.listeners.get(key).push(callback);

    // Return unsubscribe function
    return () => {
      const callbacks = this.listeners.get(key);
      const index = callbacks.indexOf(callback);
      if (index > -1) {
        callbacks.splice(index, 1);
      }
    };
  }

  /**
   * Notify all listeners of a state change
   * @param {string} key - State key that changed
   */
  notifyListeners(key) {
    if (this.listeners.has(key)) {
      this.listeners.get(key).forEach((callback) => {
        try {
          callback(this[key]);
        } catch (error) {
          console.error("Error in state listener:", error);
        }
      });
    }
  }

  /**
   * Update visualization settings
   * @param {object} updates - Partial updates to visualization state
   */
  updateVisualization(updates) {
    Object.assign(this.visualization, updates);
    this.notifyListeners("visualization");
  }

  /**
   * Update physics parameters
   * @param {object} updates - Partial updates to physics state
   */
  updatePhysics(updates) {
    Object.assign(this.physics, updates);
    this.notifyListeners("physics");
  }

  /**
   * Switch to a different laboratory
   * @param {string} labId - Laboratory identifier
   */
  switchLaboratory(labId) {
    if (this.laboratories.find((lab) => lab.id === labId)) {
      this.currentLab = labId;
      this.notifyListeners("currentLab");
    }
  }

  /**
   * Save an experiment to the research notebook
   * @param {object} experiment - Experiment data
   */
  saveExperiment(experiment) {
    this.notebook.experiments.push({
      id: Date.now(),
      timestamp: new Date().toISOString(),
      ...experiment,
    });
    this.notifyListeners("notebook");
  }

  /**
   * Add a research note
   * @param {string} key - Note identifier
   * @param {string} content - Note content
   */
  addNote(key, content) {
    this.notebook.notes[key] = {
      content,
      timestamp: new Date().toISOString(),
    };
    this.notifyListeners("notebook");
  }

  /**
   * Get current state as JSON (for export)
   * @returns {object}
   */
  toJSON() {
    return {
      visualization: this.visualization,
      physics: this.physics,
      notebook: this.notebook,
      accessibility: this.accessibility,
      ui: this.ui,
    };
  }

  /**
   * Load state from JSON (for import)
   * @param {object} data - State data to load
   */
  fromJSON(data) {
    if (data.visualization) {
      Object.assign(this.visualization, data.visualization);
      this.notifyListeners("visualization");
    }
    if (data.physics) {
      Object.assign(this.physics, data.physics);
      this.notifyListeners("physics");
    }
    if (data.notebook) {
      Object.assign(this.notebook, data.notebook);
      this.notifyListeners("notebook");
    }
    if (data.accessibility) {
      Object.assign(this.accessibility, data.accessibility);
      this.notifyListeners("accessibility");
    }
    if (data.ui) {
      Object.assign(this.ui, data.ui);
      this.notifyListeners("ui");
    }
  }

  /**
   * Reset to default state
   */
  reset() {
    this.visualization.showElectricField = true;
    this.visualization.showMagneticField = true;
    this.visualization.showParticles = true;
    this.visualization.showGrid = false;
    this.visualization.particleDensity = 100;
    this.visualization.animationSpeed = 1.0;
    this.physics.frequency = 500e12;
    this.physics.relativeAmplitude = 1.0;
    this.physics.initialPhase = 0;
    this.notifyListeners("visualization");
    this.notifyListeners("physics");
  }
}

export default AppState;
