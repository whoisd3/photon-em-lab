# PHOTON 3.0 repository audit

**Scope:** Repository source and documentation on 2026-11-30. This is a source
audit, not a deployment review. The repository has no portfolio source or
portfolio remote, and no original research PDF or article-link source is
present here. The user-provided directive contains the four original questions,
which are now preserved verbatim in the notebook.

## Architecture

`index.html` loads `app.js`, which creates one `PhotonApp`, one `SceneManager`,
one Three.js renderer, and one animation loop. The navigation moves that
renderer between the existing lab visual hosts. The laboratories are separate
modules, however, and still own lab-specific state, controls, and update logic;
there is no shared model contract, parameter schema, or composable field-layer
interface. The unreferenced root `script.js` is a second, legacy renderer
implementation and is not loaded by `index.html`.

| Area | Classification | Implemented behavior and limits |
|---|---|---|
| Wave | Functional, scientifically useful within a narrow scope | Calculates a vacuum plane wave and derived wavelength, photon energy, angular frequency, and wave number. Frequency, relative amplitude, phase, speed, and camera controls exist. Render amplitudes are normalized; background points are decorative. No superposition, polarization choices, medium response, comparison, or reproducible capture is connected to this view. |
| Particle dynamics | Functional but limited | Integrates test particles in prescribed uniform E and B fields with the shared Boris integrator. Field magnitude and displayed particle count are adjustable; the count is not physical density. Initial states use `Math.random`, there is no seed, and a fixed count of numerical steps is advanced per display frame. The reflective boundaries are inelastic. Diagnostics are calculated internally but not presented as measurement output. The shared Boris implementation had incorrect rotation algebra and splitting; this audit milestone corrects and tests it. |
| Magnetic reconnection | Limited; visualization is misleading if read as calculated field lines | Particles use prescribed fields; the electric field is zero, so this configuration does not accelerate particles by reconnection electric work. The displayed straight field lines are schematic and are not integrated from the field function. The symmetric model now uses `Bx=B0*tanh((y-y0)/δ)`, includes a guide field, and reports center-sheet `Jz`; the asymmetric preset remains piecewise. Animation speed changes simulation pacing, not a plasma-flow model. This is not a self-consistent reconnection simulation. |
| Symmetry | Functional, mathematically useful toy model with metric/classification defects | Evaluates a quartic double-well potential and an explicit linear perturbation; it reports symmetry and model-deviation diagnostics. The old `rmsDeviation` was the square root of mean absolute deviation, not RMS. A zero explicit perturbation was labeled “spontaneous,” although no dynamical symmetry-breaking process is modeled. Both defects are corrected and covered by tests. Surface rotation and randomly assigned trajectories are illustrative. |
| MMS explorer | Primarily synthetic educational visualization | Uses four conceptual spacecraft positions and samples a prescribed synthetic field. It derives density and temperature with placeholder formulas and estimates gradients with an explicitly simplified pairwise calculation. It is not telemetry, not a validated four-point gradient method, and cannot substantiate mission observations. Units and synthetic status need clearer UI treatment; there is no observation-data import or export. |
| Research notebook | Functional but not yet reproducible experiment management | Stores entries in browser `localStorage`. The updated capture stores active visible control values and shared physics parameters in a versioned configuration record, and explicitly marks results as not captured. It still lacks random seeds, internal particle states, structured measurements, migrations, and complete reproducibility. Existing notes must be retained during future schema changes. |
| Mathematics and references | Useful reference registry, incomplete provenance | Mathematical pages and a reference registry exist. R01/R02 have DOI links; R03/R04 are institutionally restricted placeholders marked unverified. These entries are preserved, not treated as verified article metadata. The four original article hyperlinks requested in the directive are not provided in the repository or directive; the existing R01–R04 entries have been retained, with the two placeholders still marked unverified. |

## Preserve, consolidate, correct

- **Preserve:** the analytical vacuum-wave calculations, Boris test-particle
  approach, double-well potential, synthetic four-point MMS teaching example,
  local notebook, and existing reference registry.
- **Consolidate:** retain the existing shared renderer and animation lifecycle;
  evolve the separate laboratory modules toward explicit model metadata and
  reusable simulation services rather than adding renderers.
- **Corrected in this milestone:** Boris velocity rotation and electric/magnetic
  splitting; symmetry RMS and symmetry-breaking labels; the symmetric current
  sheet and its center current-density diagnostic; verbatim display of the four
  original research questions, with existing PHOTON prompts kept separate.
- **Replace or relabel in a later milestone:** schematic reconnection lines
  should be labeled schematic or numerically traced; synthetic MMS quantities
  must not be presented as observations; “flow speed” and placeholder plasma
  estimates need replacement or explicit educational-only labels.

## Validation and release boundary

This repository initially had no executable test suite. Focused Node tests now
cover the Boris rotation, magnetic-only speed conservation, uniform electric
impulse, symmetric current-sheet field/current density, symmetry deviation
metrics, symmetry classification, versioned experiment-configuration
validation, and exact research-question wording. They do not validate the full
browser experience, Three.js rendering, plasma/reconnection models, portfolio
routes, or deployed application. No portfolio URL or deployment has been
changed or verified.

## Remaining high-priority work

1. Establish explicit model/field interfaces, physical-versus-rendering
   parameter metadata, and compatible-module checks.
2. Implement fixed-step accumulation independent of render frame rate and
   seeded particle initialization.
3. Numerically trace current-sheet and X-point field lines; clearly distinguish
   the legacy asymmetric field from the symmetric tanh model.
4. Add a validated cold-plasma dispersion model and visible compatibility
   warnings for the unmagnetized approximation.
5. Add a bounded mathematical expression parser and custom model editor.
6. Extend the versioned notebook capture to full reproducibility; add safe
   import/export, comparisons, probes, parameter sweeps, and data analysis.
7. Verify the portfolio integration and actual deployment only after its
   source/routes and deployment permissions are available.
