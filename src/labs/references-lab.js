/**
 * References & Mathematics Laboratory
 * 
 * Comprehensive documentation of scientific references, mathematical derivations,
 * and educational resources for PHOTON v2.0.
 */

import ResearchReferences from "../research/references.js";

class ReferencesAndMathematicsLaboratory {
  constructor() {
    this.sceneManager = null;
    this.animationLoop = null;
    this.cameraControls = null;
    this.state = null;

    // References system
    this.references = new ResearchReferences();

    // Documentation sections
    this.sections = this.initializeSections();
  }

  async init(context) {
    this.sceneManager = context.sceneManager;
    this.animationLoop = context.animationLoop;
    this.cameraControls = context.cameraControls;
    this.state = context.state;

    // Show reference interface
    this.displayReferenceInterface();
    this.setupUI();
    this.updateReferenceDisplay();

    console.log("References & Mathematics Laboratory initialized");
  }

  /**
   * Initialize documentation sections
   */
  initializeSections() {
    return {
      physicalConstants: {
        title: "Physical Constants",
        description: "Exact SI definitions from 2019 SI Redefinition",
        content: `
## Physical Constants (2019 SI Redefinition)

All constants used in PHOTON v2.0 are exact SI definitions:

- **Speed of light (c)**: 299,792,458 m/s (exact by definition)
- **Planck constant (h)**: 6.62607015 × 10^-34 J·s (exact by definition)
- **Elementary charge (e)**: 1.602176634 × 10^-19 C (exact by definition)
- **Electron mass (m_e)**: 9.1093837015 × 10^-31 kg
- **Proton mass (m_p)**: 1.67262192369 × 10^-27 kg
- **Vacuum permittivity (ε₀)**: 8.8541878128 × 10^-12 F/m
- **Vacuum permeability (μ₀)**: 1.25663706212 × 10^-6 H/m

Reference: https://physics.nist.gov/cuu/Constants/
        `,
      },

      electromagneticWave: {
        title: "Electromagnetic Wave Equations",
        description: "Analytical plane wave solutions",
        content: `
## Electromagnetic Wave in Vacuum

A plane wave propagating along the +X axis with electric field polarized along Y
and magnetic field along Z:

**Electric Field:**
E_y(x,t) = E₀ sin(kx - ωt + φ)

**Magnetic Field:**
B_z(x,t) = (E₀/c) sin(kx - ωt + φ)

Where:
- **k** = 2π/λ = 2πf/c (wave number)
- **ω** = 2πf (angular frequency)
- **λ** = c/f (wavelength)
- **φ** (phase offset)
- **E₀** (electric field amplitude)

The fields oscillate in phase and are perpendicular to each other and to k.

**Key Relationship:** λf = c (inverse wavelength-frequency relationship)
        `,
      },

      photonEnergy: {
        title: "Photon Energy and Visible Light",
        description: "Energy-frequency relations and spectrum",
        content: `
## Photon Energy

The energy of a single photon is given by Planck's equation:

E = hf

Where:
- **h** = 6.62607015 × 10^-34 J·s (Planck constant)
- **f** = frequency in Hz

**At 500 THz (green visible light):**
- Wavelength: λ = 599.584916 nm
- Photon energy: E = hf ≈ 2.067834 eV
- Angular frequency: ω = 2πf ≈ 3.141593 × 10^15 rad/s
- Wave number: k = 2π/λ ≈ 1.048 × 10^7 rad/m

**Visible Spectrum:**
- Red (700 nm): 400 THz ≈ 1.65 eV
- Green (555 nm): 540 THz ≈ 2.26 eV  
- Violet (380 nm): 790 THz ≈ 3.28 eV
        `,
      },

      lorentzForce: {
        title: "Lorentz Force and Particle Motion",
        description: "Charged particle dynamics in EM fields",
        content: `
## Lorentz Force Equation

The force on a charged particle in electromagnetic fields:

**F = q(E + v × B)**

Where:
- **q** = particle charge (coulombs)
- **E** = electric field (V/m)
- **v** = particle velocity (m/s)
- **B** = magnetic field (Tesla)
- **v × B** = cross product (magnetic force)

**Equations of Motion:**
ma = q(E + v × B)

Where **a** = dv/dt (acceleration)

### Gyromotion in Uniform Magnetic Field

In a uniform B field with no E field, a particle circles around field lines:

**Cyclotron frequency:** ω_c = qB/m (rad/s)
**Gyroradius (Larmor radius):** r_L = mv_⊥/(qB) (meters)
**Period:** T = 2πm/(qB) (seconds)

### E × B Drift

In crossed electric and magnetic fields, particles drift perpendicular to both:

**Drift velocity:** v_E×B = E × B / B²
        `,
      },

      borisAlgorithm: {
        title: "Boris Particle Integration Algorithm",
        description: "Numerical method for particle integration",
        content: `
## Boris Algorithm

The Boris algorithm integrates the Lorentz force accurately in strong magnetic fields.

**Algorithm Steps (half-step approximation):**

1. **Half-step magnetic rotation:** v' = Rotate(v, B, Δt/2)
2. **Electric field impulse:** v'' = v' + (q/m)E(Δt/2)
3. **Half-step magnetic rotation:** v_new = Rotate(v'', B, Δt/2)
4. **Position update:** x_new = x + v_new·Δt

**Rotation in Magnetic Field:**
- t = (q/2m)B·Δt
- s = 2t/(1 + |t|²)
- v' = v + (v × t) + ((v × t) × s)

**Advantages:**
- Stable for large time steps
- Preserves energy exactly when E = 0
- No explicit solution of implicit equation
- O(Δt²) accuracy

Reference: Boris, J.P. (1970). Proceedings of the Fourth Conference on
Numerical Simulation of Plasmas. Naval Research Lab.
        `,
      },

      magneticReconnection: {
        title: "Magnetic Reconnection",
        description: "Current sheet and reconnection physics",
        content: `
## Magnetic Reconnection

Magnetic reconnection is the rapid restructuring of magnetic field topology,
converting magnetic energy to kinetic and thermal energy.

### Harris Current Sheet

A standard configuration for reconnection:

**Magnetic field:**
B_x(y) = B₀ tanh(y/δ)
B_z = B_guide (constant guide field)

Where:
- **B₀** = maximum field strength
- **δ** = sheet thickness
- **y** = coordinate perpendicular to sheet

**Key features:**
- Magnetic null at y = 0 (X-point)
- Opposing fields above and below (±y)
- Current concentrated in sheet

### Reconnection Scaling

**Collisionless reconnection rate:**
τ_A ≈ √(m_i/m_e) · (some dimensionless factor)

Where τ_A is normalized to Alfvén time scale.

Reconnection is "fast" (independent of collisionality) in collisionless plasmas.

### Asymmetric Reconnection

When density or temperature ratios between sides differ:
- Stronger acceleration of lighter species
- Asymmetric particle outflows
- Modified reconnection rate scaling

Reference: Krakauer et al. (2023). Nature Physics.
        `,
      },

      symmetryBreaking: {
        title: "Symmetry and Complexity",
        description: "Mathematical symmetry and emergent complexity",
        content: `
## Symmetry Breaking and Emergence

Symmetry breaking is a fundamental mechanism for creating complexity from simple systems.

### Double-Well Potential

The canonical symmetry-breaking system:

**Symmetric potential:**
V(x) = -αx²/2 + βx⁴/4

This potential has two equivalent minima at x = ±√(α/β).

**Broken-symmetry perturbation:**
V(x) = -αx²/2 + βx⁴/4 + λx

The linear term λx breaks the left-right symmetry, lifting one minimum.

**Key Properties:**
- **Explicit breaking:** Direct asymmetry term (λ ≠ 0)
- **Spontaneous breaking:** System chooses one minimum
- **Symmetry residual:** |V(x) - V(-x)| measures asymmetry

### Complexity Metrics

**Deviation from reference:**
RMS deviation = √[(1/N)Σ(V_perturbed - V_ref)²]

**Harmonic content:**
Higher frequency components indicate greater complexity.

**Critical point counting:**
Number of equilibrium positions changes with perturbation.

### Model Complexity vs. Accuracy

The fundamental question: Does additional complexity improve representation?

- **Model simplification:** Remove insignificant terms
- **Parameter tuning:** Adjust coefficients for best fit
- **Trade-off:** More parameters = better fit but overfitting risk

This is formalized in model selection criteria:
- **Occam's Razor:** Prefer simpler explanations
- **AIC/BIC:** Balance accuracy and complexity
        `,
      },

      plasmaPhysics: {
        title: "Plasma Physics Fundamentals",
        description: "Collective plasma effects and diagnostics",
        content: `
## Plasma Physics

A plasma is an ionized gas consisting of free electrons and ions.

### Plasma Frequency

Collective oscillation frequency of electrons:

**ω_p = √(n_e e² / ε₀ m_e)**

Where:
- **n_e** = electron number density (m^-3)
- **e** = elementary charge
- **ε₀** = permittivity of free space
- **m_e** = electron mass

### Debye Length

The scale over which electric fields are screened:

**λ_D = √(ε₀ k_B T_e / (n_e e²))**

Where:
- **k_B** = 1.380649 × 10^-23 J/K (Boltzmann constant)
- **T_e** = electron temperature (Kelvin)

For physics at scales >> λ_D, the plasma is quasineutral.

### Magnetization Parameter

The ratio of thermal to magnetic pressure:

**β = (n_e k_B T_e + n_i k_B T_i) / (B²/2μ₀)**

- **β << 1:** Magnetically dominated (magnetic reconnection regime)
- **β >> 1:** Plasma dominated

### Alfvén Speed

The speed of magnetic waves in plasma:

**v_A = B / √(μ₀ ρ)**

Where **ρ** is mass density.
        `,
      },

      references: {
        title: "Research References",
        description: "Scientific sources and literature",
        getContent: () => {
          const summary = this.references.getSummary();
          let content =
            "# Research References\n\n## Summary\n" +
            `- Total references: ${summary.totalReferences}\n` +
            `- Verified: ${summary.verifiedCount}\n` +
            `- Pending: ${summary.pendingCount}\n` +
            `- Accessible: ${summary.accessibleCount}\n\n`;

          content += "## Full Bibliography (APA Format)\n\n";
          content += this.references.generateBibliography("APA");

          return content;
        },
      },
    };
  }

  /**
   * Display reference interface
   */
  displayReferenceInterface() {
    // In a full implementation, this would create an overlay UI
    // For now, provide console access
    console.log("References & Mathematics Laboratory");
    console.log("Available sections:", Object.keys(this.sections));
  }

  /**
   * Set up HTML UI controls
   */
  setupUI() {
    // Wire up reference control buttons
    const btnViewAllSections = document.getElementById("btn-view-all-sections");
    if (btnViewAllSections) {
      btnViewAllSections.addEventListener("click", () => this.showAllSections());
    }

    const btnExportBibliography = document.getElementById("btn-export-bibliography");
    if (btnExportBibliography) {
      btnExportBibliography.addEventListener("click", () => this.exportBibliography());
    }
    const searchInput = document.getElementById("reference-search");
    if (searchInput) {
      searchInput.addEventListener("input", () => {
        const query = searchInput.value.trim().toLowerCase();
        const sectionsDiv = document.getElementById("sections-list");
        if (!sectionsDiv) return;
        const sections = this.getAllSections().filter((section) => {
          if (!query) return true;
          const detail = this.getSection(section.id);
          return `${section.title} ${section.description} ${detail.content}`.toLowerCase().includes(query);
        });
        sectionsDiv.innerHTML = sections.length
          ? sections.map((section) => `
            <button class="section-item reference-section-button" type="button" data-section="${section.id}">
              <h4>${section.title}</h4><p>${section.description}</p>
              <div class="entry-meta">ID: ${section.id}</div>
            </button>
          `).join("")
          : '<p class="text-muted">No matching documentation or references.</p>';
        sectionsDiv.querySelectorAll("[data-section]").forEach((button) => {
          button.addEventListener("click", () => this.showSection(button.dataset.section));
        });
      });
    }

    console.log("References & Mathematics UI ready");
  }

  /**
   * Update reference display with current data
   */
  updateReferenceDisplay() {
    // Update sections list
    const sectionsDiv = document.getElementById("sections-list");
    if (sectionsDiv) {
      const sections = this.getAllSections();
      sectionsDiv.innerHTML = sections.map((section) => `
        <button class="section-item reference-section-button" type="button" data-section="${section.id}">
          <h4>${section.title}</h4>
          <p>${section.description}</p>
          <div class="entry-meta">ID: ${section.id}</div>
        </button>
      `).join("");
      sectionsDiv.querySelectorAll("[data-section]").forEach((button) => {
        button.addEventListener("click", () => {
          this.showSection(button.dataset.section);
        });
      });
    }

    const bibliographyDiv = document.getElementById("bibliography-content");
    const bibliographySection = document.getElementById("references-bibliography");
    if (bibliographyDiv) {
      bibliographyDiv.innerHTML = this.references.getAllReferences().map((reference) => `
        <article class="bibliography-item">
          <h4>${reference.authors.join(", ")} (${reference.year})</h4>
          <p><strong>${reference.title}</strong>. ${reference.journal}.</p>
          <p>${reference.verified ? "Verified" : "Pending verification"} / ${reference.accessLevel}</p>
          ${reference.url ? `<p><a href="${reference.url}" target="_blank" rel="noopener noreferrer">Open reference ↗</a></p>` : ""}
        </article>
      `).join("");
    }
    if (bibliographySection) bibliographySection.classList.remove("hidden");

    // Update reference statistics
    const statsDiv = document.getElementById("reference-stats");
    if (statsDiv) {
      const stats = this.getReferenceStatistics();
      statsDiv.innerHTML = `
        <strong>Reference Library:</strong><br>
        • ${stats.totalReferences} total references<br>
        • ${stats.verifiedCount} verified with full text<br>
        • ${stats.pendingCount} pending verification<br>
        • ${stats.accessibleCount} openly accessible<br>
        • ${stats.byLab ? Object.keys(stats.byLab).length : 0} associated with laboratories
      `;
    }
  }

  /**
   * Show all documentation sections
   */
  showAllSections() {
    const sectionsDiv = document.getElementById("sections-list");
    if (!sectionsDiv) return;
    sectionsDiv.innerHTML = this.getAllSections().map((section) => {
      const detail = this.getSection(section.id);
      return `
        <article class="section-item">
          <h4>${section.title}</h4>
          <p>${section.description}</p>
          <pre class="reference-content">${this.escapeHtml(detail.content)}</pre>
        </article>
      `;
    }).join("");
  }

  showSection(sectionId) {
    const section = this.getSection(sectionId);
    if (!section) return;
    const sectionsDiv = document.getElementById("sections-list");
    if (!sectionsDiv) return;
    sectionsDiv.innerHTML = `
      <article class="section-item">
        <button class="control-button" type="button" id="reference-back">Back to index</button>
        <h4>${section.title}</h4>
        <p>${section.description}</p>
        <pre class="reference-content">${this.escapeHtml(section.content)}</pre>
      </article>
    `;
    document.getElementById("reference-back")?.addEventListener("click", () => this.updateReferenceDisplay());
  }

  escapeHtml(value) {
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
  }

  /**
   * Export bibliography in selected format
   */
  exportBibliography() {
    const format = document.getElementById("bibliography-format")?.value || "APA";

    const bibliography = this.references.generateBibliography(format);
    this.downloadFile(bibliography, `photon-bibliography-${format.toLowerCase()}.txt`, "text/plain");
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
   * Get a documentation section
   */
  getSection(sectionName) {
    const section = this.sections[sectionName];
    if (!section) return null;

    if (typeof section.getContent === "function") {
      return {
        title: section.title,
        description: section.description,
        content: section.getContent(),
      };
    }

    return section;
  }

  /**
   * Get all sections
   */
  getAllSections() {
    return Object.keys(this.sections).map((key) => ({
      id: key,
      title: this.sections[key].title,
      description: this.sections[key].description,
    }));
  }

  /**
   * Search documentation
   */
  searchDocumentation(query) {
    const lower = query.toLowerCase();
    const results = [];

    for (const [sectionId, section] of Object.entries(this.sections)) {
      const content =
        typeof section.getContent === "function"
          ? section.getContent()
          : section.content;

      if (
        section.title.toLowerCase().includes(lower) ||
        section.description.toLowerCase().includes(lower) ||
        content.toLowerCase().includes(lower)
      ) {
        results.push({
          id: sectionId,
          title: section.title,
          preview: content.substring(0, 200),
        });
      }
    }

    return results;
  }

  /**
   * Get reference statistics
   */
  getReferenceStatistics() {
    return this.references.getSummary();
  }

  /**
   * Animation frame callback (not used for reference lab)
   */
  onUpdate(elapsed, delta, isPaused) {
    // No animation
  }

  /**
   * Reset laboratory
   */
  reset() {
    // No reset needed for reference documentation
  }

  /**
   * Clean up
   */
  async cleanup() {
    // No cleanup needed
  }
}

export default ReferencesAndMathematicsLaboratory;
