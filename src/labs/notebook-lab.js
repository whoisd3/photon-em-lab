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
    this.updateNotebookDisplay();

    console.log("Research Notebook Laboratory initialized");
  }

  /**
   * Set up HTML UI controls
   */
  setupUI() {
    // Wire up notebook control buttons
    const btnAddEntry = document.getElementById("btn-add-entry");
    if (btnAddEntry) {
      btnAddEntry.addEventListener("click", () => this.showAddEntryDialog());
    }

    const btnCaptureExperiment = document.getElementById("btn-capture-experiment");
    if (btnCaptureExperiment) {
      btnCaptureExperiment.addEventListener("click", () => this.captureCurrentExperiment());
    }

    const entryForm = document.getElementById("notebook-entry-form");
    const cancelEntry = document.getElementById("entry-cancel");
    if (entryForm) {
      entryForm.addEventListener("submit", (event) => {
        event.preventDefault();
        const type = document.getElementById("entry-type")?.value || "observation";
        const titleInput = document.getElementById("entry-title");
        const contentInput = document.getElementById("entry-content");
        if (!titleInput?.value.trim() || !contentInput?.value.trim()) return;
        this.notebook.addEntry({
          title: titleInput.value.trim(),
          type,
          content: contentInput.value.trim(),
          laboratory: this.state?.currentLab || "notebook",
        });
        entryForm.reset();
        entryForm.classList.add("hidden");
        this.updateNotebookDisplay();
      });
    }
    if (cancelEntry) {
      cancelEntry.addEventListener("click", () => {
        entryForm?.reset();
        entryForm?.classList.add("hidden");
      });
    }

    const btnExportNotebook = document.getElementById("btn-export-notebook");
    if (btnExportNotebook) {
      btnExportNotebook.addEventListener("click", () => this.exportNotebookData());
    }

    console.log("Research Notebook UI ready");
  }

  /**
   * Update notebook display with current data
   */
  updateNotebookDisplay() {
    // Update statistics
    const statsDiv = document.getElementById("notebook-stats");
    if (statsDiv) {
      const stats = this.getNotebookStats();
      statsDiv.innerHTML = `
        <strong>Your research progress:</strong><br>
        • ${stats.entries} entries • ${stats.breakdown.hypotheses} hypotheses • ${stats.breakdown.observations} observations<br>
        • ${stats.breakdown.findings} findings • ${stats.experiments} experiments captured<br>
        • ${stats.references} references • ${(stats.storage.used / 1024).toFixed(1)} KB storage used
      `;
    }

    // Update research questions
    const questionsDiv = document.getElementById("research-questions-list");
    if (questionsDiv) {
      const questions = this.getResearchQuestions();
      questionsDiv.innerHTML = questions.map((q) => `
        <div class="question-item">
          <h4>${q.question}</h4>
          <p>${q.description}</p>
          <div class="entry-meta">Labs: ${q.relatedLabs.map((l) => l.replace("-", " ")).join(", ")}</div>
        </div>
      `).join("");
    }

    const entriesDiv = document.getElementById("entries-list");
    const entriesSection = document.getElementById("notebook-entries");
    if (entriesDiv) {
      if (this.notebook.entries.length === 0) {
        entriesDiv.innerHTML =
          '<p class="text-muted">No entries yet. Create your first entry to get started.</p>';
      } else {
        entriesDiv.innerHTML = this.notebook.entries
          .slice()
          .reverse()
          .map((entry) => `
            <article class="entry-item">
              <h4>${this.escapeHtml(entry.title)}</h4>
              <p>${this.escapeHtml(entry.content)}</p>
              <div class="entry-meta">${this.escapeHtml(entry.entryType)} / ${this.escapeHtml(entry.laboratory)} / ${new Date(entry.timestamp).toLocaleString()}</div>
            </article>
          `).join("");
      }
    }
    if (entriesSection) entriesSection.classList.remove("hidden");
  }

  escapeHtml(value) {
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }

  /**
   * Show dialog to add a new entry (console for now)
   */
  showAddEntryDialog() {
    const form = document.getElementById("notebook-entry-form");
    if (!form) return;
    form.classList.remove("hidden");
    document.getElementById("entry-title")?.focus();
  }

  /**
   * Capture current experiment state
   */
  captureCurrentExperiment() {
    const title = prompt("Experiment title:", "");
    if (!title) return;

    // Capture current state from active lab
    const parameters = {
      timestamp: new Date().toISOString(),
      userAgent: navigator.userAgent,
      viewport: {
        width: window.innerWidth,
        height: window.innerHeight,
      },
    };

    this.notebook.captureExperiment({
      title,
      laboratory: this.state.currentLab || "notebook",
      parameters,
      results: { captured: true, time: new Date().toISOString() },
      observations: "Experiment state captured from active laboratory",
    });

    alert("Experiment state captured!");
    this.updateNotebookDisplay();
  }

  /**
   * Export notebook data
   */
  exportNotebookData() {
    const format = document.getElementById("notebook-export-format")?.value || "json";

    const data = this.exportResearchData(format);

    if (format === "json") {
      const json = JSON.stringify(data, null, 2);
      this.downloadFile(json, "photon-notebook.json", "application/json");
    } else if (format === "csv") {
      const csv = data.entries || "No CSV data available";
      this.downloadFile(csv, "photon-notebook.csv", "text/csv");
    } else if (format === "markdown") {
      this.downloadFile(data, "photon-notebook.md", "text/markdown");
    }
  }

  /**
   * Download data as file
   */
  downloadFile(content, filename, type) {
    const blob = new Blob([content], { type });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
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
