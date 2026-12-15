/**
 * Research Notebook Module
 * 
 * Provides local browser-based research notebook with experiment capture,
 * hypotheses, observations, and mathematical notes.
 * 
 * All data is stored locally in browser localStorage.
 * No cloud synchronization or server storage.
 */

export class ResearchNotebook {
  constructor(profileId = "") {
    this.entries = []; // Array of notebook entries
    this.experiments = []; // Array of captured experiments
    this.references = []; // Associated references
    this.storageKey = "photon-research-notebook-v1" + (profileId ? `:${profileId}` : "");

    // Load from storage if available
    this.load();
  }

  /**
   * Create a new notebook entry
   * @param {object} entry - Entry data
   */
  addEntry(entry) {
    const newEntry = {
      id: Date.now(),
      timestamp: new Date().toISOString(),
      title: entry.title || "Untitled Note",
      entryType: entry.type || "observation", // observation, hypothesis, calculation, finding
      content: entry.content || "",
      laboratory: entry.laboratory || "",
      relatedExperiments: entry.relatedExperiments || [],
      tags: entry.tags || [],
      metadata: entry.metadata || {},
    };

    this.entries.push(newEntry);
    if (!this.save()) {
      this.entries.pop();
      return null;
    }
    return newEntry;
  }

  /**
   * Capture a simulation state as an experiment
   * @param {object} experiment - Experiment data
   */
  captureExperiment(experiment) {
    const newExperiment = {
      id: Date.now(),
      timestamp: new Date().toISOString(),
      title: experiment.title || "Experiment",
      laboratory: experiment.laboratory || "",
      parameters: experiment.parameters || {},
      results: experiment.results || {},
      observations: experiment.observations || "",
      hypothesis: experiment.hypothesis || "",
      conclusion: experiment.conclusion || "",
      modelConfiguration: experiment.modelConfiguration || {},
      visualSnapshot: experiment.visualSnapshot || null, // Could store canvas data
      limitations: experiment.limitations || "",
    };

    this.experiments.push(newExperiment);
    if (!this.save()) {
      this.experiments.pop();
      return null;
    }
    return newExperiment;
  }

  /**
   * Get all entries of a specific type
   * @param {string} type - Entry type to filter
   */
  getEntriesByType(type) {
    return this.entries.filter((e) => e.entryType === type);
  }

  /**
   * Get all entries from a specific laboratory
   * @param {string} labId - Laboratory identifier
   */
  getEntriesByLab(labId) {
    return this.entries.filter((e) => e.laboratory === labId);
  }

  /**
   * Get experiments that match certain criteria
   * @param {object} criteria - Filter criteria
   */
  findExperiments(criteria = {}) {
    return this.experiments.filter((exp) => {
      if (criteria.laboratory && exp.laboratory !== criteria.laboratory)
        return false;
      if (criteria.after && new Date(exp.timestamp) < new Date(criteria.after))
        return false;
      if (criteria.before && new Date(exp.timestamp) > new Date(criteria.before))
        return false;
      return true;
    });
  }

  /**
   * Link an entry to experiments
   * @param {number} entryId - Entry ID
   * @param {number[]} experimentIds - Experiment IDs to link
   */
  linkEntryToExperiments(entryId, experimentIds) {
    const entry = this.entries.find((e) => e.id === entryId);
    if (entry) {
      entry.relatedExperiments = [
        ...new Set([...entry.relatedExperiments, ...experimentIds]),
      ];
      this.save();
    }
  }

  /**
   * Associate a reference with the notebook
   * @param {object} reference - Reference data
   */
  addReference(reference) {
    this.references.push({
      id: Date.now(),
      title: reference.title || "",
      authors: reference.authors || [],
      year: reference.year || null,
      doi: reference.doi || "",
      url: reference.url || "",
      accessDate: reference.accessDate || null,
      notes: reference.notes || "",
      verified: reference.verified || false,
    });
    this.save();
  }

  /**
   * Get all notes with a specific tag
   * @param {string} tag - Tag to search for
   */
  getByTag(tag) {
    return this.entries.filter((e) => e.tags.includes(tag));
  }

  /**
   * Export notebook as JSON
   * @returns {string} JSON representation
   */
  exportAsJSON() {
    return JSON.stringify(
      {
        exportDate: new Date().toISOString(),
        entries: this.entries,
        experiments: this.experiments,
        references: this.references,
      },
      null,
      2
    );
  }

  /**
   * Export notebook as CSV (entries only)
   * @returns {string} CSV representation
   */
  exportAsCSV() {
    const headers = [
      "ID",
      "Timestamp",
      "Title",
      "Type",
      "Laboratory",
      "Content",
      "Tags",
    ];
    const rows = this.entries.map((e) => [
      e.id,
      e.timestamp,
      `"${e.title.replace(/"/g, '""')}"`,
      e.entryType,
      e.laboratory,
      `"${e.content.replace(/"/g, '""').replace(/\n/g, " ")}"`,
      `"${e.tags.join("; ")}"`,
    ]);

    return (
      headers.join(",") +
      "\n" +
      rows.map((r) => r.join(",")).join("\n")
    );
  }

  /**
   * Export experiments as CSV
   * @returns {string} CSV representation
   */
  exportExperimentsAsCSV() {
    const headers = [
      "ID",
      "Timestamp",
      "Title",
      "Laboratory",
      "Hypothesis",
      "Conclusion",
      "Limitations",
    ];
    const rows = this.experiments.map((e) => [
      e.id,
      e.timestamp,
      `"${e.title.replace(/"/g, '""')}"`,
      e.laboratory,
      `"${e.hypothesis.replace(/"/g, '""').replace(/\n/g, " ")}"`,
      `"${e.conclusion.replace(/"/g, '""').replace(/\n/g, " ")}"`,
      `"${e.limitations.replace(/"/g, '""').replace(/\n/g, " ")}"`,
    ]);

    return (
      headers.join(",") +
      "\n" +
      rows.map((r) => r.join(",")).join("\n")
    );
  }

  /**
   * Generate a research report
   * @returns {string} Markdown formatted report
   */
  generateReport() {
    let report = "# Research Notebook Report\n\n";
    report += `Generated: ${new Date().toISOString()}\n\n`;

    report += "## Summary\n";
    report += `- Total Entries: ${this.entries.length}\n`;
    report += `- Total Experiments: ${this.experiments.length}\n`;
    report += `- References: ${this.references.length}\n\n`;

    report += "## Hypotheses\n";
    const hypotheses = this.getEntriesByType("hypothesis");
    if (hypotheses.length > 0) {
      for (const h of hypotheses) {
        report += `- **${h.title}**: ${h.content.substring(0, 100)}...\n`;
      }
    } else {
      report += "No hypotheses recorded.\n";
    }
    report += "\n";

    report += "## Observations\n";
    const observations = this.getEntriesByType("observation");
    if (observations.length > 0) {
      for (const o of observations) {
        report += `- ${o.timestamp}: ${o.title}\n`;
      }
    } else {
      report += "No observations recorded.\n";
    }
    report += "\n";

    report += "## Experiments Captured\n";
    for (const exp of this.experiments) {
      report += `### ${exp.title}\n`;
      report += `- Lab: ${exp.laboratory}\n`;
      report += `- Hypothesis: ${exp.hypothesis}\n`;
      report += `- Conclusion: ${exp.conclusion}\n`;
      report += `- Limitations: ${exp.limitations}\n\n`;
    }

    report += "## References\n";
    for (const ref of this.references) {
      report += `- ${ref.title} (${ref.year})\n`;
      if (ref.url) report += `  URL: ${ref.url}\n`;
      report += "\n";
    }

    return report;
  }

  /**
   * Save notebook to browser storage
   */
  save() {
    try {
      const data = {
        entries: this.entries,
        experiments: this.experiments,
        references: this.references,
        lastSaved: new Date().toISOString(),
      };
      localStorage.setItem(this.storageKey, JSON.stringify(data));
      return true;
    } catch (error) {
      console.error("Failed to save notebook:", error);
      return false;
    }
  }

  /**
   * Load notebook from browser storage
   */
  load() {
    try {
      const data = localStorage.getItem(this.storageKey);
      if (data) {
        const parsed = JSON.parse(data);
        this.entries = parsed.entries || [];
        this.experiments = parsed.experiments || [];
        this.references = parsed.references || [];
      }
    } catch (error) {
      console.error("Failed to load notebook:", error);
    }
  }

  /**
   * Clear all notebook data
   */
  clear() {
    this.entries = [];
    this.experiments = [];
    this.references = [];
    localStorage.removeItem(this.storageKey);
  }

  /**
   * Get storage usage statistics
   * @returns {object} Statistics
   */
  getStorageStats() {
    let data;
    try { data = localStorage.getItem(this.storageKey); } catch { /* Storage unavailable. */ }
    const bytes = data ? new Blob([data]).size : 0;
    const kb = (bytes / 1024).toFixed(2);

    return {
      bytesUsed: bytes,
      kilobytesUsed: kb,
      entriesCount: this.entries.length,
      experimentsCount: this.experiments.length,
      referencesCount: this.references.length,
      quotaEstimate: "5MB (browser storage limit)",
    };
  }
}

export default ResearchNotebook;
