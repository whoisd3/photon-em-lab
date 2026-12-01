# PHOTON v2.0: Scientific Assumptions and Model Classifications

## Overview

This document explains what PHOTON v2.0 simulates, what it does NOT simulate, and the specific assumptions made in each laboratory. All models are explicitly classified by type, with clear limitations for educational use.

---

## Table of Contents

1. [Model Classification System](#model-classification-system)
2. [Laboratory Specifications](#laboratory-specifications)
3. [What PHOTON Does NOT Simulate](#what-photon-does-not-simulate)
4. [Physical Units and Scaling](#physical-units-and-scaling)
5. [Validation and Error Bounds](#validation-and-error-bounds)

---

## Model Classification System

### Hierarchy of Physics Models

PHOTON v2.0 uses increasingly sophisticated models at different levels:

| Level | Description | Examples |
|-------|-------------|----------|
| **Analytical** | Exact mathematical solutions | Plane waves, uniform fields |
| **Prescribed-Field** | External fields specified analytically; particles integrate in those fields | Reconnection test-particle |
| **Test-Particle** | Particles in fixed external fields (no feedback) | Particle dynamics lab |
| **Self-Consistent** | Particles and fields affect each other | ❌ NOT in PHOTON |
| **Kinetic** | Full velocity-space distribution functions | ❌ NOT in PHOTON |
| **MHD (Fluid)** | Continuum fluid equations | ❌ NOT in PHOTON |

### PHOTON v2.0 Model Types

**Models we implement:**
- Analytical solutions (electromagnetic waves)
- Prescribed-field test-particle simulations (magnetic reconnection)
- Synthetic mathematical systems (symmetry breaking)
- Orbital dynamics with analytical fields (particle lab)

**Models we explicitly do NOT implement:**
- Particle-in-cell (PIC) simulations
- Magnetohydrodynamics (MHD)
- Kinetic theory with full velocity distributions
- Self-consistent field calculations
- Collisional plasma models
- Radiative transfer

---

## Laboratory Specifications

### 1. Wave Laboratory

**Classification:** Analytical + Numerical Visualization

**Physical Description:**
Visualization of an analytical electromagnetic plane wave solution to Maxwell's equations.

**Mathematical Model:**
```
E_y(x,t) = E₀ sin(kx - ωt + φ)
B_z(x,t) = (E₀/c) sin(kx - ωt + φ)

k = 2πf/c
ω = 2πf
```

**Exact Solutions:**
- These are exact solutions to Maxwell equations in vacuum
- Satisfy ∇·E = 0, ∇·B = 0, ∇×E = -∂B/∂t, ∇×B = μ₀ε₀∂E/∂t
- Energy and momentum are conserved exactly

**Numerical Treatment:**
- Frequency: 400-790 THz (visible spectrum)
- Wavelength: computed analytically as λ = c/f
- Field visualization: sampled at discrete points along x-axis
- Animation: phase advances at constant rate proportional to frequency

**Limitations:**
- No actual wave propagation in time (snapshot animation only)
- No interactions between wave and particles
- No nonlinear effects
- No frequency-dependent media (not vacuum, but custom visualization)

**Educational Value:**
✓ Demonstrates electromagnetic wave properties
✓ Shows relationship between frequency and wavelength
✓ Illustrates orthogonal E and B field components
✓ Connects visible spectrum to photon energy

---

### 2. Particle Dynamics Laboratory

**Classification:** Test-Particle in Prescribed Electromagnetic Fields

**Physical Description:**
Charged particles (electrons and ions) integrate their equations of motion in analytically-specified electromagnetic field configurations.

**Mathematical Model:**

**Lorentz Force:**
```
m(dv/dt) = q(E + v × B)
```

**Integration Method:** Boris algorithm
```
v_{n+1} = Boris_step(v_n, E, B, Δt)
x_{n+1} = x_n + v_{n+1}Δt
```

**Field Configurations Available:**

1. **Uniform magnetic field:**
   ```
   B = B₀ ẑ
   E = 0 or specified constant
   ```
   → Gyromotion with radius r_L = mv/(qB)

2. **Uniform E×B field pair:**
   ```
   E = E₀ ŷ
   B = B₀ ẑ
   ```
   → E×B drift plus gyromotion

3. **Spatial field variations:** Custom configurations

**Key Assumptions:**
- **Test-particle:** Particles do NOT affect the fields (< 10^-6 current density assumption)
- **No collisions:** No particle-particle collisions or Coulomb scattering
- **No radiation:** No energy loss from electromagnetic radiation
- **Non-relativistic:** v << c (validity: v < 0.1c for < 1% error)
- **Exact fields:** External fields known exactly at all positions

**Time Integration:**
- Substeps: 5 substeps per visualization frame for accuracy
- Time step: Δt = 10^-5 s (normalized units)
- Stability: Δt << 2π/ω_c (much smaller than cyclotron period)

**Particle Initial Conditions:**
- Maxwellian velocity distribution: v ~ √(k_B T_e / m_e)
- Random spatial positions in domain
- 50% electrons, 50% ions (mass ratio ~1836:1)

**Boundary Conditions:**
- Reflective boundaries at ±15 m (normalized domain size)
- Inelastic reflection: v_new = 0.95 × v_old (damping)
- Prevents infinite bouncing and simulates energy loss at boundaries

**Limitations:**
- ❌ No self-consistent fields (particles don't generate return fields)
- ❌ No plasma heating from instabilities
- ❌ No radiation (synchrotron, bremsstrahlung, etc.)
- ❌ No relativistic effects
- ❌ Artificial boundary conditions (not physical)
- ❌ No collisional processes (finite temperature not generated self-consistently)

**What This Demonstrates:**
✓ Gyromotion in magnetic field
✓ E×B drift velocity
✓ Ion-electron mass differences in acceleration
✓ Particle trapping and confinement
✓ Cyclotron frequency scaling

**NOT a simulation of:**
✗ Plasma instabilities (no feedback)
✗ Collective wave phenomena (no Debye screening)
✗ Particle heating (no work by fields)
✗ Plasma equilibrium (artificial boundaries)

---

### 3. Magnetic Reconnection Laboratory

**Classification:** Prescribed-Field Test-Particle Model

**Physical Description:**
Charged test particles integrate in prescribed magnetic fields. This is not a
self-consistent reconnection model, and the current configuration has no
prescribed reconnection electric field.

**Mathematical Model:**

**Symmetric current-sheet preset:**
```
B_x(y) = B₀ tanh((y - y₀)/δ)
B_y = 0
B_z = B_guide

J_z(y) = -(B₀/(μ₀δ)) sech²((y - y₀)/δ)
```

The displayed center-sheet current density is calculated from Ampère's law
using this prescribed profile. The profile does not specify a complete
pressure-balanced equilibrium. A nonzero guide field means the sheet center is
not a magnetic null.

**Particle Dynamics:**
- Electrons and ions integrate Boris equations in prescribed fields
- NO feedback: particles don't modify B_x(y) profile
- Initial positions and velocity components are randomized and unseeded; this
  is not a sampled Maxwellian distribution
- The prescribed electric field is zero, so these particles do not gain energy
  from reconnection electric work

**Visualization:**
- Displayed lines are schematic and are not traced from the field function
- Particle trajectories color-coded by species (electrons blue, ions red)
- A center marker indicates the current-sheet location, not an X-point
- Field strength visualization

The asymmetric toggle uses a separate legacy piecewise prescribed field and is
not covered by the symmetric tanh-profile current-density diagnostic.

**Assumptions:**
- **Prescribed field:** Current sheet profile does NOT evolve in time
- **No feedback:** Particles do not generate their own fields
- **No X-point model:** The symmetric current sheet is not an X-point topology
- **No collisions:** No particle-particle interactions
- **Non-relativistic:** v << c

**Limitations:**
- ❌ NOT a self-consistent reconnection simulation
- ❌ Current sheet profile fixed (real reconnection: sheet thins dynamically)
- ❌ Prescribed electric field is zero; no reconnection electric work or
  magnetic-to-particle energy conversion is modeled
- ❌ No turbulence or secondary instabilities
- ❌ Not useful for quantitative reconnection rate predictions

**What This Shows:**
✓ How prescribed test particles respond to a spatially varying magnetic field
✓ The difference between a static current-sheet profile and active reconnection
✓ Why a magnetic-field visualization alone cannot establish energy conversion
✓ Field topology effects on orbits

**NOT a simulation of:**
✗ Magnetic energy conversion to particle energy
✗ Reconnection rate (requires self-consistent evolution)
✗ Plasma heating mechanisms
✗ Turbulent cascade
✗ Collisionless tearing instability

---

### 4. Symmetry & Complexity Laboratory

**Classification:** Synthetic Mathematical System

**Physical Description:**
Analysis of a 1D potential energy landscape with controllable symmetry breaking and perturbations. This is a pure mathematical system, NOT a physical plasma model.

**Mathematical Model:**

**Base Symmetric Potential:**
```
V_sym(x) = -αx²/2 + βx⁴/4

Symmetry: V(x) = V(-x) ✓
```

**Broken-Symmetry Perturbation:**
```
V_broken(x) = -αx²/2 + βx⁴/4 + λx

Symmetry: V(x) ≠ V(-x) ✗ (broken by λx term)
```

**Standard Parameters:**
```
α = 2.0
β = 1.0
λ = 0 to 1.0 (perturbation strength)
```

**Dynamical Analysis:**
- **Force:** F(x) = -dV/dx = αx - βx³ - λ
- **Critical points:** Solutions to F(x) = 0
- **Stability:** d²V/dx² determines if minima are stable

**Trajectory Integration:**
```
dx/dt = v
dv/dt = -F(x)/m - γv    [with damping γ]
```

Damping parameter: γ ≈ 0.1 (artificial friction for stability)

**Complexity Metrics:**
1. **Symmetry residual:** R(x) = |V(x) - V(-x)|
2. **RMS deviation:** √[(1/N)Σ(V_perturbed - V_sym)²]
3. **Harmonic analysis:** Frequency content of potential
4. **Critical point count:** Number of equilibrium positions

**Assumptions:**
- **1D system:** Only one spatial coordinate
- **Conservative dynamics:** No energy input or dissipation (except added damping)
- **Potential function known exactly:** V(x) is analytical
- **No quantum effects:** Classical mechanics only
- **Separable from physics:** Pure mathematics, no connection to actual physical systems

**Key Limitation:**
✗ **This is NOT a physical plasma system**

The double-well potential is a pedagogical tool for understanding symmetry and complexity concepts. It is used for:
- Illustrating how symmetry breaking creates different dynamical regimes
- Demonstrating model complexity vs. accuracy trade-off
- Teaching perturbation analysis
- Exploring emergence of new behaviors

**Educational Purpose:**
✓ Understand symmetry and symmetry breaking
✓ See how small perturbations can have large effects
✓ Explore the complexity-accuracy trade-off
✓ Learn about critical points and bifurcations
✓ Practice analyzing mathematical models

---

### 5. MMS Explorer Laboratory

**Classification:** Synthetic Spacecraft Constellation Simulation

**Physical Description:**
Simulation of the NASA MMS (Magnetospheric Multiscale) four-satellite constellation in a prescribed magnetic reconnection environment.

**Mathematical Model:**

**Spacecraft Formation:**
```
Tetrahedral configuration with vertices at:
(r, r, r), (r, -r, -r), (-r, r, -r), (-r, -r, r)
where r = 5 m
```

**Magnetic Field:** Harris current sheet (same as Reconnection Lab)
```
B_x(y) = B₀ tanh(y/δ)
B_z = B_guide
```

**Telemetry Calculations:**
1. **Local measurements:** B-field at each spacecraft
2. **Gradient estimation:** ∇B via finite differences across spacecraft pairs
3. **Divergence check:** ∇·B ≈ 0 (validation)
4. **Rotation matrix:** Transforms MMS frame to field-aligned coordinates

**Standard Parameters:**
```
Separation: 10 m (MMS typical)
Field gradient scale: δ = 0.5 m
Measurement rate: 10 Hz (MMS FGM)
```

**Assumptions:**
- **Prescribed field:** Current sheet doesn't evolve
- **Perfect measurements:** No sensor noise or calibration errors
- **Instantaneous spacecraft:** No orbital dynamics, formation fixed
- **Analytical fields:** Exact field values known at each point
- **Linear gradient:** Assumes constant ∇B over formation scale

**Key Relationships:**

**Gradient tensor:**
```
(∂B_i/∂x_j) ≈ [B_i(S2) - B_i(S1)] / Δx_j
```

**Divergence (validation):**
```
∇·B = ∂B_x/∂x + ∂B_y/∂y + ∂B_z/∂z ≈ 0
```

For Harris sheet: ∂B_x/∂x ≈ 0, ∂B_z/∂z ≈ 0, so ∇·B ≈ 0 ✓

**Limitations:**
- ❌ NOT an orbital simulator (MMS actually orbits at ~20 km/s)
- ❌ No spacecraft dynamics or attitude control
- ❌ No instrumental effects (noise, calibration, telemetry delay)
- ❌ No mission operations or data processing algorithms
- ❌ Field doesn't respond to spacecraft presence
- ❌ Assumes linear interpolation (Δx < δ)

**What This Demonstrates:**
✓ How constellation measurements relate to field structure
✓ Gradient calculation methods
✓ Vector transformation to field-aligned coordinates
✓ Divergence-free constraint on magnetic fields
✓ Multi-point measurement advantages

**NOT an MMS Mission Simulator:**
✗ No actual orbital mechanics
✗ No real telemetry formats
✗ No spacecraft attitude or attitude determination
✗ No data compression or relay
✗ No comparison to actual MMS data

---

### 6. Research Notebook Laboratory

**Classification:** Data Management and Learning Tool

**Purpose:** 
Local browser-based research notebook for recording hypotheses, observations, experiments, and findings.

**Features:**
- Entry types: Hypothesis, Observation, Calculation, Finding, Note
- Laboratory association: Link entries to specific simulation
- Tags and metadata: Organize and search entries
- Experiment capture: Serialize simulation parameters and results
- Export formats: JSON, CSV, Markdown

**Data Storage:**
- Browser localStorage (5 MB typical limit)
- No cloud synchronization
- Full user data privacy

**Use Cases:**
✓ Record experimental procedures
✓ Document observations during simulations
✓ Capture hypotheses before testing
✓ Store calculations and analysis
✓ Create research reports

---

### 7. References & Mathematics Laboratory

**Classification:** Educational Documentation

**Contents:**
- Physical constants and definitions
- Electromagnetic wave equations
- Photon energy calculations
- Lorentz force and gyromotion
- Boris algorithm derivation
- Magnetic reconnection physics
- Plasma physics formulas
- Symmetry and complexity theory
- Numerical methods and validation

**Purpose:**
✓ Support mathematical learning
✓ Provide exact formulas with SI constants
✓ Explain numerical algorithms
✓ Reference scientific literature

---

## What PHOTON Does NOT Simulate

### Explicitly Excluded Models and Phenomena

**1. Particle-in-Cell (PIC) Simulations**
- ❌ No self-consistent Poisson equation solution for φ
- ❌ No space-charge limited current calculations
- ❌ No plasma instabilities (without self-consistent fields)
- ❌ No Debye screening dynamics

**2. Magnetohydrodynamics (MHD)**
- ❌ No fluid velocity field
- ❌ No pressure tensor or stress
- ❌ No energy equation or heating
- ❌ No magnetic diffusivity

**3. Kinetic Theory**
- ❌ No velocity distribution functions
- ❌ No collision operator (Boltzmann or Fokker-Planck)
- ❌ No transport coefficients (viscosity, thermal conductivity)
- ❌ No entropy generation

**4. Radiation Processes**
- ❌ No synchrotron radiation
- ❌ No bremsstrahlung
- ❌ No inverse Compton scattering
- ❌ No line radiation from atoms

**5. Relativistic Effects**
- ❌ Assumes v << c
- ❌ No Lorentz transformation of fields
- ❌ No relativistic mass increase
- ❌ No pair production

**6. Collisional Processes**
- ❌ No binary Coulomb collisions
- ❌ No collision cross-sections
- ❌ No velocity-dependent scattering
- ❌ No ionization or excitation

**7. Realistic Geometric Features**
- ❌ No gravity
- ❌ No spacecraft orbital dynamics
- ❌ No planetary magnetosphere
- ❌ No real Earth coordinates

**8. Instrument Physics**
- ❌ No sensor noise
- ❌ No calibration uncertainties
- ❌ No telemetry compression
- ❌ No instrumental artifacts

---

## Physical Units and Scaling

### SI Units (Everywhere)

PHOTON v2.0 uses SI units exclusively for all internal calculations:

| Quantity | Unit | Symbol |
|----------|------|--------|
| Charge | Coulomb | C = A·s |
| Mass | Kilogram | kg |
| Magnetic field | Tesla | T = kg/(A·s²) |
| Electric field | Volt/meter | V/m = kg·m/(A·s³) |
| Frequency | Hertz | Hz = s^-1 |
| Wavelength | Meter | m |
| Velocity | Meter/second | m/s |
| Momentum | Kilogram·meter/second | kg·m/s |
| Energy | Joule | J = kg·m²/s² |

### Visual Normalization

For visualization, some quantities are scaled for readability:

```
Visual representation ≠ Physical units

Examples:
- Wave amplitude displayed at fixed visual scale (not 1:1 to field values)
- Particle size for visibility (not actual size, particles are point charges)
- Color mapping to data range (not intrinsic property)
- Animation speed adjusted for perceptual clarity (not real time)
```

**Key Principle:** 
Calculations use exact SI constants. Display scaling is ONLY for visualization clarity and does NOT affect the underlying physics.

---

## Validation and Error Bounds

### Analytical Solution Tests

For configurations with known analytical solutions, the numerical code is validated:

**Gyromotion Test:**
```
Particle in uniform B field → circular orbit
Expected: r_L = mv/(qB), T = 2πm/(qB)
Numerical error: O(Δt²) from Boris algorithm
```

**Plane Wave Test:**
```
Maxwell equations in vacuum → analytical wave solution
Verification: ∇×E = -∂B/∂t, ∇×B = μ₀ε₀∂E/∂t
Display: E and B in correct phase relationship, correct E_0/B_0 = c
```

### Numerical Accuracy

**Boris Algorithm:**
- Local truncation error: O(Δt³)
- Global error: O(Δt²)
- Speed conservation: exact for a pure magnetic rotation up to floating-point
  roundoff
- Gyro phase: second-order accurate; the discrete Boris rotation angle is not
  the exact continuous-orbit angle for finite Δt

**Time Step Requirements:**
```
Recommended: Δt << 2π/ω_c

For electrons in B = 1 T:
ω_c = 1.76 × 10^11 rad/s
Period = 3.6 × 10^-11 s
Recommended Δt < 3.6 × 10^-12 s
```

### Analytical identities and verification status

- **Wavelength:** λ = c/f is implemented in `src/physics/constants.js`.
- **Photon energy:** E = hf is implemented in `src/physics/constants.js`.
- **Larmor radius:** r_L = mv⊥/(|q|B) is an analytical reference; it is not an
  exact trajectory property of the finite-step Boris update.
- **E×B drift:** vE×B = E×B/B² is a theoretical result; the current UI does not
  expose a controlled drift measurement.
- **Plasma frequency:** the formula exists in the particle integrator but is
  not currently presented as an interactive plasma-propagation model.

The focused automated tests currently verify Boris rotation, magnetic-only
speed conservation, electric impulse, a symmetric tanh current sheet, symmetry
metrics, and original question preservation. See `VALIDATION.md` for exact
coverage. None of the listed formulas or static pages alone establish model or
observational validation.

### Error Sources and Limitations

| Source | Impact | Mitigation |
|--------|--------|-----------|
| Spatial discretization | O(Δx²) | Use fine grid for fields |
| Time stepping | O(Δt²) | Use small Δt << ω_c^-1 |
| Roundoff error | Accumulation over long runs | Use double precision |
| Boundary effects | Reflections at domain edges | Use sufficiently large domain |
| Prescribed field assumption | No feedback | Acknowledge test-particle limitation |

---

## Conclusions

PHOTON v2.0 is designed as an educational tool that:

1. **Uses exact SI constants** for scientific accuracy
2. **Implements validated algorithms** (Boris integration)
3. **Demonstrates core physics concepts** (waves, particles, reconnection)
4. **Explicitly classifies models** to prevent misuse
5. **Documents limitations** clearly
6. **Provides analytical verification** where possible
7. **Scales visuals separately** from physics
8. **Avoids unphysical claims** about numerical simulations

**NOT suitable for:**
- Quantitative predictions without validation
- Research without analytical verification
- Claims about real plasma or space environments
- Comparisons to mission data without uncertainty analysis

**Suitable for:**
- Learning electromagnetic physics and plasma concepts
- Understanding numerical simulation methods
- Exploring how field configurations affect particle dynamics
- Research into symmetry, complexity, and model validation
- Student investigations with proper scientific method

---

**Document Version:** PHOTON v2.0 (2024)
**Author:** Copilot AI Assistant
**Purpose:** Educational, not for operational or research use without additional validation
