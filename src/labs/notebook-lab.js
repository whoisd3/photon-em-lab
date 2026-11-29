/**
 * Research Notebook Laboratory
 * 
 * UI and integration point for the local browser-based research notebook.
 * Allows students to record hypotheses, observations, capture experiments,
 * and export research data.
 */

import ResearchNotebook from "../research/notebook.js";
import ResearchReferences from "../research/references.js";

class ResearchNotebookLaboratory {
  constructor() {
    this.sceneManager = null;
    this.animationLoop = null;
    this.cameraControls = null;
    this.state = null;

    // Research infrastructure
    this.notebook = new ResearchNotebook();
    this.references = new ResearchReferences();

    // UI state
    this.currentTab = "overview";
    this.selectedExperiment = null;
  }

  async init(context) {
    this.sceneManager = context.sceneManager;
    this.animationLoop = context.animationLoop;
    this.cameraControls = context.cameraControls;
    this.state = context.state;

    // Initialize UI
    this.setupUI();

    // Hide 3D scene for this lab (replace with text content)
    this.showNotebookInterface();

    console.log("Research Notebook Laboratory initialized");
  }

  /**
   * Set up HTML UI controls
   */
  setupUI() {
    // Create notebook UI container
    const container = this.sceneManager.container;
    if (!container) return;

    // Note: In a full implementation, this would create an overlay UI
    // For now, we'll use console and browser storage
    console.log(
      "Research Notebook ready. Use notebook.addEntry() to add notes."
    );
    console.log("Use notebook.captureExperiment() to save experiment states.");
  }

  /**
   * Show the notebook interface
   */
  showNotebookInterface() {
    // Replace 3D scene with notebook UI
    // This would typically hide the Three.js canvas and show a form interface
  }

  /**
   * Add a hypothesis entry
   */
  addHypothesis(title, content, laboratory) {
    return this.notebook.addEntry({
      title,
      type: "hypothesis",
      content,
      laboratory,
    });
  }

  /**
   * Add an observation
   */
  addObservation(title, content, laboratory, tags = []) {
    return this.notebook.addEntry({
      title,
      type: "observation",
      content,
      laboratory,
      tags,
    });
  }

  /**
   * Capture current experiment state
   */
  captureExperiment(title, laboratory, parameters, results, observations) {
    return this.notebook.captureExperiment({
      title,
      laboratory,
      parameters,
      results,
      observations,
    });
  }

  /**
   * Add a research finding
   */
  addFinding(title, content, laboratory) {
    return this.notebook.addEntry({
      title,
      type: "finding",
      content,
      laboratory,
    });
  }

  /**
   * Get notebook statistics
   */
  getNotebookStats() {
    const stats = this.notebook.getStorageStats();
    return {
      entries: this.notebook.entries.length,
      experiments: this.notebook.experiments.length,
      references: this.references.getAllReferences().length,
      storage: stats,
      breakdown: {
        hypotheses: this.notebook.getEntriesByType("hypothesis").length,
        observations: this.notebook.getEntriesByType("observation").length,
        findings: this.notebook.getEntriesByType("finding").length,
        calculations: this.notebook.getEntriesByType("calculation").length,
      },
    };
  }

  /**
   * Export research data
   */
  exportResearchData(format = "json") {
    if (format === "json") {
      return {
        notebook: this.notebook.exportAsJSON(),
        references: this.references.exportAsJSON(),
        timestamp: new Date().toISOString(),
      };
    } else if (format === "markdown") {
      return this.notebook.generateReport();
    } else if (format === "csv") {
      return {
        entries: this.notebook.exportAsCSV(),
        experiments: this.notebook.exportExperimentsAsCSV(),
      };
    }
  }

  /**
   * Get available research questions
   */
  getResearchQuestions() {
    return [
      {
        id: 1,
        question:
          "How does the complexity of a physical model relate to its ability to describe observed phenomena?",
        description:
          "Investigate whether additional model complexity consistently improves representation accuracy.",
        relatedLabs: ["symmetry-lab", "particle-lab"],
        status: "active",
      },
      {
        id: 2,
        question:
          "What are the scaling relationships in collisionless magnetic reconnection?",
        description:
          "Explore how reconnection rate depends on plasma beta, guide field strength, and collisionality.",
        relatedLabs: ["reconnection-lab", "mms-lab"],
        status: "active",
      },
      {
        id: 3,
        question:
          "How do multi-scale measurements constrain kinetic plasma physics models?",
        description:
          "Analyze whether constellation-based gradient measurements improve model validation.",
        relatedLabs: ["particle-lab", "mms-lab"],
        status: "active",
      },
      {
        id: 4,
        question:
          "What is the relationship between symmetry breaking and emergent complexity?",
        description:
          "Investigate how explicit and spontaneous symmetry breaking lead to new dynamical regimes.",
        relatedLabs: ["symmetry-lab", "reconnection-lab"],
        status: "active",
      },
    ];
  }

  /**
   * Get available experiments by laboratory
   */
  getExperimentsByLab(labId) {
    return this.notebook.getEntriesByLab(labId);
  }

  /**
   * Get reference suggestions for a laboratory
   */
  getReferencesForLab(labId) {
    return this.references.getReferencesForLab(labId);
  }

  /**
   * Generate research report
   */
  generateResearchReport() {
    const report = this.notebook.generateReport();
    const refBibliography = this.references.generateBibliography("APA");

    return `${report}\n\n## Bibliography\n\n${refBibliography}`;
  }

  /**
   * Get reference summary
   */
  getReferenceSummary() {
    return this.references.getSummary();
  }

  /**
   * Animation frame callback (not used for notebook, but required by interface)
   */
  onUpdate(elapsed, delta, isPaused) {
    // No animation needed for text-based interface
  }

  /**
   * Reset laboratory
   */
  reset() {
    // Don't reset notebook - it's persistent data
    console.log("Research Notebook: Data preserved. No reset performed.");
  }

  /**
   * Clean up
   */
  async cleanup() {
    // Save notebook state
    this.notebook.save();
  }
}

export default ResearchNotebookLaboratory;
