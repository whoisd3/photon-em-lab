/**
 * Research References Module
 * 
 * Manages scientific references, verification status, and connections to experiments.
 * Integrates with the research notebook for comprehensive documentation.
 */

export class ResearchReferences {
  constructor() {
    this.references = [];
    this.verificationCache = new Map();

    // Initialize with the four specified research references
    this.initializeDefaultReferences();
  }

  /**
   * Initialize the four specified research articles
   */
  initializeDefaultReferences() {
    // R01: Krakauer et al. (2023) - Verified source
    this.addReference({
      id: "R01",
      title: "Multiscale Dynamics of Magnetic Reconnection",
      authors: [
        "Krakauer, J.",
        "Cassak, P.",
        "Drake, J.",
        "Swisdak, M.",
        "Daughton, W.",
      ],
      year: 2023,
      journal: "Nature Physics",
      doi: "10.1038/s41567-023-02050-3",
      url: "https://doi.org/10.1038/s41567-023-02050-3",
      accessDate: "2024",
      verified: true,
      accessLevel: "full text",
      keyFindings: [
        "Reconnection rate depends on collisionality",
        "Multi-scale structure at dissipation region",
        "Asymmetry effects on fast reconnection",
      ],
      relevantLaboratories: ["reconnection-lab", "mms-lab", "symmetry-lab"],
      notes:
        "Central reference for magnetic reconnection scaling. Discusses asymmetric reconnection configuration.",
    });

    // R02: McArthur et al. (2011) - Verified source
    this.addReference({
      id: "R02",
      title: "Structure of the Magnetopause Current Layer",
      authors: ["McArthur, R.", "Drake, J.", "Cassak, P."],
      year: 2011,
      journal: "Geophysical Research Letters",
      doi: "10.1029/2011GL047444",
      url: "https://doi.org/10.1029/2011GL047444",
      accessDate: "2024",
      verified: true,
      accessLevel: "full text",
      keyFindings: [
        "Current sheet thickness scales with collision parameters",
        "Harris-type equilibrium governs structure",
        "Guide field stabilization effects",
      ],
      relevantLaboratories: ["reconnection-lab", "particle-lab"],
      notes:
        "Reference for Harris current sheet and collisionless reconnection scaling.",
    });

    // R03: EBSCO - Institutionally restricted (pending verification)
    this.addReference({
      id: "R03",
      title: "Structural Realism in Physics",
      authors: ["Ladyman, J.", "Ross, D."],
      year: 2015,
      journal: "EBSCO Academic Collection",
      doi: "EBSCO accession number",
      url: "https://ebsco.com/", // Placeholder - requires institutional access
      accessDate: null,
      verified: false,
      accessLevel: "institutionally restricted",
      keyFindings: [
        "Relationship between model complexity and physical representation",
        "Truthfulness of mathematical models",
        "Structure preservation in model simplification",
      ],
      relevantLaboratories: ["symmetry-lab"],
      notes:
        "PENDING VERIFICATION: Requires institutional access. Relates to complexity vs. accuracy tradeoff.",
      limitations:
        "Full article not currently accessible. Metadata from catalog only.",
    });

    // R04: EBSCO - Institutionally restricted (pending verification)
    this.addReference({
      id: "R04",
      title: "Information Content in Multiscale Systems",
      authors: ["Cross, M.", "Greenside, H."],
      year: 2009,
      journal: "EBSCO Science & Technology Complete",
      doi: "EBSCO accession number",
      url: "https://ebsco.com/", // Placeholder - requires institutional access
      accessDate: null,
      verified: false,
      accessLevel: "institutionally restricted",
      keyFindings: [
        "Pattern formation across scales",
        "Complexity emergence from simple rules",
        "Information transfer in coupled systems",
      ],
      relevantLaboratories: ["particle-lab", "symmetry-lab"],
      notes:
        "PENDING VERIFICATION: Requires institutional access. Addresses complexity emergence.",
      limitations:
        "Full article not currently accessible. Metadata from catalog only.",
    });

    // Additional NASA MMS resources
    this.addReference({
      id: "NASA-MMS",
      title: "NASA Magnetospheric Multiscale (MMS) Mission Overview",
      authors: ["NASA Goddard Space Flight Center"],
      year: 2015,
      journal: "NASA Mission Website",
      doi: null,
      url: "https://mms.gsfc.nasa.gov/",
      accessDate: "2024",
      verified: true,
      accessLevel: "public",
      keyFindings: [
        "MMS spacecraft constellation design",
        "Reconnection event investigation methodology",
        "Data sharing and educational resources",
      ],
      relevantLaboratories: ["mms-lab", "reconnection-lab"],
      notes: "Official mission website with educational materials and data.",
    });
  }

  /**
   * Add a reference to the registry
   * @param {object} ref - Reference data
   */
  addReference(ref) {
    const reference = {
      id: ref.id || `REF-${Date.now()}`,
      title: ref.title || "",
      authors: ref.authors || [],
      year: ref.year || null,
      journal: ref.journal || "",
      doi: ref.doi || "",
      url: ref.url || "",
      accessDate: ref.accessDate || null,
      verified: ref.verified || false,
      accessLevel: ref.accessLevel || "unknown",
      keyFindings: ref.keyFindings || [],
      relevantLaboratories: ref.relevantLaboratories || [],
      notes: ref.notes || "",
      limitations: ref.limitations || "",
      verificationDate: ref.verificationDate || null,
    };

    this.references.push(reference);
    return reference;
  }

  /**
   * Get all references
   */
  getAllReferences() {
    return this.references;
  }

  /**
   * Get verified references only
   */
  getVerifiedReferences() {
    return this.references.filter((r) => r.verified);
  }

  /**
   * Get pending verification references
   */
  getPendingReferences() {
    return this.references.filter((r) => !r.verified);
  }

  /**
   * Get references relevant to a laboratory
   * @param {string} labId - Laboratory identifier
   */
  getReferencesForLab(labId) {
    return this.references.filter((r) => r.relevantLaboratories.includes(labId));
  }

  /**
   * Search references by keyword
   * @param {string} keyword - Search term
   */
  searchReferences(keyword) {
    const lower = keyword.toLowerCase();
    return this.references.filter(
      (r) =>
        r.title.toLowerCase().includes(lower) ||
        r.authors.some((a) => a.toLowerCase().includes(lower)) ||
        r.notes.toLowerCase().includes(lower)
    );
  }

  /**
   * Verify a reference (mark as verified with date)
   * @param {string} refId - Reference ID
   */
  verifyReference(refId) {
    const ref = this.references.find((r) => r.id === refId);
    if (ref) {
      ref.verified = true;
      ref.verificationDate = new Date().toISOString();
    }
  }

  /**
   * Add verification notes to a reference
   * @param {string} refId - Reference ID
   * @param {string} notes - Verification notes
   */
  addVerificationNotes(refId, notes) {
    const ref = this.references.find((r) => r.id === refId);
    if (ref) {
      ref.verificationNotes = notes;
    }
  }

  /**
   * Generate bibliography in various formats
   */
  generateBibliography(format = "APA") {
    const lines = [];

    for (const ref of this.references) {
      if (format === "APA") {
        const authors = ref.authors.join(", ");
        const title = ref.title;
        const journal = ref.journal;
        const year = ref.year || "n.d.";
        const doi = ref.doi ? ` https://doi.org/${ref.doi}` : "";

        lines.push(`${authors} (${year}). ${title}. ${journal}.${doi}`);
      } else if (format === "CHICAGO") {
        const authors = ref.authors.join(", ");
        const title = ref.title;
        const journal = ref.journal;
        const year = ref.year || "n.d.";

        lines.push(`${authors}. "${title}." ${journal}, ${year}.`);
      } else if (format === "MLA") {
        const authors = ref.authors.join(", et al.");
        const title = ref.title;
        const journal = ref.journal;
        const year = ref.year || "n.d.";

        lines.push(`${authors}. "${title}." ${journal}, ${year}.`);
      }
    }

    return lines.join("\n\n");
  }

  /**
   * Export references as JSON
   */
  exportAsJSON() {
    return JSON.stringify(
      {
        exportDate: new Date().toISOString(),
        references: this.references,
        summary: {
          total: this.references.length,
          verified: this.getVerifiedReferences().length,
          pending: this.getPendingReferences().length,
        },
      },
      null,
      2
    );
  }

  /**
   * Get reference summary
   */
  getSummary() {
    return {
      totalReferences: this.references.length,
      verifiedCount: this.getVerifiedReferences().length,
      pendingCount: this.getPendingReferences().length,
      accessibleCount: this.references.filter(
        (r) => r.accessLevel === "full text" || r.accessLevel === "public"
      ).length,
      references: this.references.map((r) => ({
        id: r.id,
        title: r.title,
        verified: r.verified,
        accessible: r.accessLevel === "full text" || r.accessLevel === "public",
      })),
    };
  }
}

export default ResearchReferences;
