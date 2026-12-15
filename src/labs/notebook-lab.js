/**
 * Research Notebook Laboratory
 * 
 * UI and integration point for the local browser-based research notebook.
 * Allows students to record hypotheses, observations, capture experiments,
 * and export research data.
 */

import ResearchNotebook from "../research/notebook.js";
import ResearchReferences from "../research/references.js";
import { createExperimentConfiguration } from "../research/experiment-config.js";
import {
  ADDITIONAL_PLATFORM_QUESTIONS,
  ORIGINAL_RESEARCH_QUESTIONS,
} from "../research/questions.js";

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
    this.boundRoot = null;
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
    const root = document.getElementById("lab-notebook");
    if (!root || root === this.boundRoot) return;
    this.boundRoot = root;
    this.setupLocalProfiles();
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
        const saved = this.notebook.addEntry({
          title: titleInput.value.trim(),
          type,
          content: contentInput.value.trim(),
          laboratory: this.state?.currentLab || "notebook",
        });
        const status = document.getElementById("notebook-entry-status");
        if (!saved) {
          if (status) status.textContent = "Could not save this note in your browser. Your draft is still here; copy it or retry.";
          return;
        }
        if (status) status.textContent = "";
        entryForm.reset();
        entryForm.classList.add("hidden");
        this.updateNotebookDisplay();
      });
    }
    if (cancelEntry) {
      cancelEntry.addEventListener("click", () => {
        const status = document.getElementById("notebook-entry-status");
        if (status) status.textContent = "";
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
        • ${stats.references} references • ${(stats.storage.bytesUsed / 1024).toFixed(1)} KB storage used
      `;
    }

    // Update research questions
    const questionsDiv = document.getElementById("research-questions-list");
    if (questionsDiv) {
      const renderQuestions = (heading, questions) => `
        <section>
          <h4>${heading}</h4>
          ${questions.map((question) => `
            <article class="question-item">
              <h4>${this.escapeHtml(question.question)}</h4>
              <p>${this.escapeHtml(question.description)}</p>
              <div class="entry-meta">Labs: ${this.escapeHtml(question.relatedLabs.map((lab) => lab.replace("-", " ")).join(", "))}</div>
            </article>
          `).join("")}
        </section>
      `;
      questionsDiv.innerHTML =
        renderQuestions("Original research questions — wording preserved", ORIGINAL_RESEARCH_QUESTIONS) +
        renderQuestions("Additional PHOTON research prompts", ADDITIONAL_PLATFORM_QUESTIONS);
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

  setupLocalProfiles() {
    const form = document.getElementById("notebook-profile-form");
    const choice = document.getElementById("notebook-profile-choice");
    const status = document.getElementById("notebook-profile-status");
    const name = document.getElementById("notebook-profile-name");
    if (!form || !choice || !status || !name) return;
    const key = "photon-notebook-profiles-v1";
    let profiles;
    try {
      profiles = JSON.parse(localStorage.getItem(key) || "[]");
      if (!Array.isArray(profiles) || profiles.some(p =>
        !p || !/^[a-z0-9-]+$/.test(p.id) || typeof p.name !== "string"
      )) throw new Error("Invalid notebook profile list");
    } catch {
      status.textContent = "Local profiles are unavailable. Your original journal is unchanged.";
      form.hidden = true;
      choice.disabled = true;
      return;
    }
    const addOption = ({id, name}) => choice.add(new Option(name, id));
    profiles.forEach(addOption);
    const draftOpen = () => {
      const entry = document.getElementById("notebook-entry-form");
      return entry && !entry.classList.contains("hidden");
    };
    const switchTo = id => {
      this.notebook = new ResearchNotebook(id);
      choice.value = id;
      this.updateNotebookDisplay();
      status.textContent = id ? "Local profile selected." : "Original journal selected.";
    };
    choice.addEventListener("change", () => {
      if (draftOpen()) {
        const active = this.notebook.storageKey.split(":")[1] || "";
        choice.value = active;
        status.textContent = "Save or cancel your open note before switching.";
        return;
      }
      switchTo(choice.value);
    });
    form.addEventListener("submit", event => {
      event.preventDefault();
      if (draftOpen()) {
        status.textContent = "Save or cancel your open note before creating a profile.";
        return;
      }
      const nickname = name.value.trim().slice(0, 40);
      if (!nickname) return;
      if (profiles.some(p => p.name.toLowerCase() === nickname.toLowerCase())) {
        status.textContent = "That nickname is already in use on this browser.";
        return;
      }
      try {
        const profile = { id: crypto.randomUUID(), name: nickname };
        localStorage.setItem(key, JSON.stringify([...profiles, profile]));
        profiles.push(profile);
        addOption(profile);
        form.reset();
        switchTo(profile.id);
      } catch {
        status.textContent = "Could not save the profile on this browser.";
      }
    });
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

    const laboratory = this.state.currentLab || "wave-lab";
    if (laboratory === "notebook" || laboratory === "references") {
      alert("Open a simulation laboratory before capturing its configuration.");
      return;
    }
    const labContainer = document.getElementById(`lab-${laboratory}`);
    if (!labContainer) {
      throw new Error(`Cannot capture controls for unknown laboratory "${laboratory}".`);
    }

    const parameters = {};
    for (const control of labContainer.querySelectorAll(
      "input[id], select[id], textarea[id]"
    )) {
      if (control.closest(".hidden") || ["file", "button", "submit", "reset"].includes(control.type)) {
        continue;
      }

      const value = control.type === "checkbox"
        ? control.checked
        : ["number", "range"].includes(control.type)
          ? (control.value === "" ? null : Number(control.value))
          : control.value;
      if (typeof value === "number" && !Number.isFinite(value)) {
        throw new Error(`Cannot capture non-finite value from "${control.id}".`);
      }
      parameters[control.id] = {
        value,
        inputType: control.type || control.tagName.toLowerCase(),
        displayedValue: Array.from(
          labContainer.querySelectorAll("output[for]")
        ).find((output) => output.htmlFor === control.id)?.textContent.trim() ?? "",
      };
    }

    const capturedAt = new Date().toISOString();
    const modelConfiguration = createExperimentConfiguration({
      modelId: laboratory,
      capturedAt,
      controls: parameters,
      sharedPhysics: { ...this.state.physics },
    });

    const saved = this.notebook.captureExperiment({
      title,
      laboratory,
      parameters: {
        schemaVersion: modelConfiguration.schemaVersion,
        capturedAt,
        controls: modelConfiguration.controls,
        sharedPhysics: { ...this.state.physics },
      },
      modelConfiguration,
      results: {
        status: "not-captured",
        reason: "This laboratory does not expose structured diagnostic measurements for notebook capture yet.",
      },
      observations: "Configuration snapshot saved; no live measurement results were captured.",
    });

    if (!saved) {
      alert("Could not save the configuration snapshot in your browser.");
      return;
    }
    alert("Configuration snapshot saved. Live measurements and random particle states are not included.");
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
    return [...ORIGINAL_RESEARCH_QUESTIONS, ...ADDITIONAL_PLATFORM_QUESTIONS];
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
    // Mutations save immediately; leaving the lab must not rewrite storage.
  }
}

export default ResearchNotebookLaboratory;
