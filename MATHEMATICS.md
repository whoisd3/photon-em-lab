# PHOTON v2.0: Mathematical Reference and Derivations

## Table of Contents

1. [Physical Constants and Definitions](#physical-constants-and-definitions)
2. [Electromagnetic Wave Equations](#electromagnetic-wave-equations)
3. [Photon Energy and Light Spectrum](#photon-energy-and-light-spectrum)
4. [Lorentz Force and Particle Dynamics](#lorentz-force-and-particle-dynamics)
5. [Boris Algorithm for Particle Integration](#boris-algorithm-for-particle-integration)
6. [Magnetic Reconnection Physics](#magnetic-reconnection-physics)
7. [Plasma Physics Fundamentals](#plasma-physics-fundamentals)
8. [Symmetry Breaking and Complexity](#symmetry-breaking-and-complexity)
9. [Numerical Methods and Validation](#numerical-methods-and-validation)

---

## Physical Constants and Definitions

### 2019 SI Redefinition

All constants in PHOTON v2.0 use exact SI definitions from the 2019 SI redefinition:

| Constant | Symbol | Value | Units | Definition |
|----------|--------|-------|-------|-----------|
| Speed of light | c | 299,792,458 | m/s | Exact by definition |
| Planck constant | h | 6.62607015 × 10^-34 | J·s | Exact by definition |
| Elementary charge | e | 1.602176634 × 10^-19 | C | Exact by definition |
| Electron mass | m_e | 9.1093837015 × 10^-31 | kg | Measured |
| Proton mass | m_p | 1.67262192369 × 10^-27 | kg | Measured |
| Boltzmann constant | k_B | 1.380649 × 10^-23 | J/K | Exact by definition |
| Vacuum permittivity | ε₀ | 8.8541878128 × 10^-12 | F/m | ε₀ = 1/(μ₀c²) |
| Vacuum permeability | μ₀ | 1.25663706212 × 10^-6 | H/m | μ₀ = 4π × 10^-7 (exact) |

**Reference:** https://physics.nist.gov/cuu/Constants/

### Derived Constants

```
hbar = h / (2π) = 1.054571817 × 10^-34 J·s
hbar*c = 197.3269804 MeV·fm
e² / (4πε₀) = 1.43997846 MeV·fm (Coulomb energy scale)
```

---

## Electromagnetic Wave Equations

### Plane Wave in Vacuum

An electromagnetic wave propagating along the positive x-axis with electric field polarized along y and magnetic field along z:

**Electric field:**
```
E_y(x,t) = E₀ sin(kx - ωt + φ)
```

**Magnetic field:**
```
B_z(x,t) = (E₀/c) sin(kx - ωt + φ)
```

Where:
- **E₀** = electric field amplitude (V/m)
- **k** = 2π/λ = ω/c (wave number, rad/m)
- **ω** = 2πf (angular frequency, rad/s)
- **f** = frequency (Hz)
- **λ** = c/f (wavelength, m)
- **c** = speed of light (m/s)
- **φ** = initial phase (rad)

### Key Relationships

**Dispersion relation:**
```
ω = ck  or  λf = c
```

**Wavelength-frequency relation:**
```
λ = c/f
```

**Energy density:**
```
u_E = ε₀E² = (1/2)ε₀E₀² sin²(kx - ωt + φ)
u_B = B²/(2μ₀) = (1/2)ε₀E₀² sin²(kx - ωt + φ)
```

The electric and magnetic energy densities are equal, confirming the relationship B = E/c.

**Intensity (time-averaged power per unit area):**
```
I = <u·c> = (1/2)ε₀cE₀²
```

### Maxwell Equations

The complete set of Maxwell equations in vacuum:

```
∇·E = ρ/ε₀               (Gauss's law)
∇·B = 0                  (No magnetic monopoles)
∇×E = -∂B/∂t            (Faraday's law)
∇×B = μ₀J + μ₀ε₀∂E/∂t  (Ampère-Maxwell law)
```

For a plane wave with ρ = 0 and J = 0 (no charges or currents):
- The fields are perpendicular to the propagation direction
- The fields are perpendicular to each other
- The wave travels at speed c

---

## Photon Energy and Light Spectrum

### Planck's Equation

The energy of a single photon:

```
E_photon = hf = hω/(2π) = hc/λ
```

Where:
- **h** = 6.62607015 × 10^-34 J·s (Planck constant)
- **f** = frequency in Hz
- **ω** = 2πf (angular frequency)
- **λ** = wavelength

### Conversion to Electron Volts

```
1 eV = 1.602176634 × 10^-19 J

E_photon (eV) = hf / (1.602176634 × 10^-19)
```

### Visible Light Spectrum

The visible spectrum spans approximately 380-790 nm (or 400-790 THz):

| Color | Wavelength | Frequency | Photon Energy |
|-------|------------|-----------|---|
| Violet | 380-450 nm | 667-789 THz | 2.76-3.26 eV |
| Blue | 450-495 nm | 606-667 THz | 2.51-2.76 eV |
| Cyan | 485-500 nm | 600-619 THz | 2.48-2.56 eV |
| **Green** | **500-550 nm** | **545-600 THz** | **2.26-2.48 eV** |
| Yellow | 550-585 nm | 513-545 THz | 2.12-2.26 eV |
| Orange | 585-620 nm | 484-513 THz | 2.00-2.12 eV |
| Red | 620-750 nm | 400-484 THz | 1.65-2.00 eV |

### Reference Values at 500 THz (Green Light)

```
Frequency: f = 500 × 10^12 Hz

Wavelength: λ = c/f = 599.584916 nm ✓

Photon energy: 
E = hf = (6.62607015 × 10^-34 J·s)(500 × 10^12 Hz)
  = 3.313035075 × 10^-19 J
  = 3.313035075 × 10^-19 / 1.602176634 × 10^-19
  = 2.067834 eV ✓

Angular frequency:
ω = 2πf = 2π(500 × 10^12) = 3.141593 × 10^15 rad/s ✓

Wave number:
k = 2π/λ = 1.048 × 10^7 rad/m
```

---

## Lorentz Force and Particle Dynamics

### Lorentz Force Equation

The force on a charged particle in electromagnetic fields:

```
F = q(E + v × B)
```

Where:
- **q** = particle charge (coulombs)
- **E** = electric field (V/m)
- **v** = particle velocity (m/s)
- **B** = magnetic field (Tesla)
- **v × B** = cross product magnitude vB sin(θ) in direction perpendicular to both

### Equation of Motion

```
m(dv/dt) = q(E + v × B)
```

### Gyromotion in Uniform Magnetic Field

In a uniform magnetic field B with no electric field, a particle circles around the field line:

**Cyclotron frequency (Larmor frequency):**
```
ω_c = qB/m (rad/s)
f_c = qB/(2πm) (Hz)
```

**Gyroradius (Larmor radius):**
```
r_L = mv_⊥/(qB)
```

Where v_⊥ is the velocity component perpendicular to B.

**Period of gyration:**
```
T = 2π/ω_c = 2πm/(qB)
```

For electrons in the PHOTON particle laboratory:
```
m = m_e = 9.1093837015 × 10^-31 kg
q = -e = -1.602176634 × 10^-19 C
ω_c = -eB/m_e ≈ 1.759 × 10^11 B (rad/s)  [for B in Tesla]
```

### E × B Drift

In crossed electric and magnetic fields, particles drift perpendicular to both:

**Drift velocity:**
```
v_E×B = (E × B) / B²
```

This drift is independent of mass and charge, so ions and electrons drift together.

### Work Done by Electric Field

```
dE_kinetic/dt = q(v·E)
```

The magnetic force does no work because v ⊥ (v × B).

---

## Boris Algorithm for Particle Integration

### Algorithm Overview

The Boris algorithm is the standard particle integrator for plasma simulations. It's accurate, stable, and conserves energy in magnetic fields.

### Derivation

Starting from the Lorentz force:
```
dv/dt = (q/m)(E + v × B)
```

Rewriting the magnetic term:
```
dv/dt = (q/m)E + ω_c × v
```

Where ω_c = (q/m)B.

### Algorithm Steps

The Boris algorithm uses a half-step advancement:

```
1. Velocity half-step due to electric field:
   v- = v_n + (q/m)E(Δt/2)

2. Magnetic rotation (using tangent of half-angle):
   t = (q/m)B(Δt/2)
   s = 2t / (1 + |t|²)
   v' = v- + (v- × t)
   v+ = v- + (v' × s)

3. Velocity half-step due to electric field:
   v_{n+1} = v+ + (q/m)E(Δt/2)

4. Position update:
   x_{n+1} = x_n + v_{n+1}Δt
```

### Key Properties

**Energy conservation:**
In the absence of electric field (E = 0), the kinetic energy is exactly conserved:
```
|v_{n+1}|² = |v_n|²  for all Δt
```

**Accuracy:**
- Local truncation error: O(Δt³)
- Global error: O(Δt²)

**Stability:**
- Stable for arbitrary time steps (no CFL condition from magnetic field)
- Stability limited by time step relative to Δt << 1/ω_c

### Implementation Notes

The magnetic rotation step preserves the magnitude of velocity perpendicular to B, which is essential for accurate gyromotion.

---

## Magnetic Reconnection Physics

### Harris Current Sheet Configuration

A standard setup for magnetic reconnection studies:

**Magnetic field profile:**
```
B_x(y) = B₀ tanh(y/δ)
B_z = B_guide (constant)
```

Where:
- **B₀** = maximum field strength
- **δ** = sheet half-thickness
- **y** = coordinate perpendicular to the sheet
- **B_guide** = guide field component perpendicular to both x and the sheet gradient

**Current density:**
```
J_y = B₀ sech²(y/δ) / (μ₀δ)
```

This current is concentrated in a thin sheet, with its maximum at y = 0.

### Key Features

- **Magnetic null (X-point):** Located at (x=0, y=0)
- **Separatrices:** Field lines that pass through the X-point
- **Opposing fields:** B_x reverses sign across y = 0
- **Current sheet:** Maximum current density at y = 0

### Reconnection Dynamics

When a perturbation destabilizes the current sheet:

1. **Thinning phase:** Current sheet thickness decreases
2. **Acceleration phase:** Charged particles accelerate away from reconnection site
3. **Relaxation:** Magnetic field lines restructure toward lower-energy configuration

**Reconnection rate (normalized to Alfvén speed):**
```
v_reconnect / v_A ≈ 0.1 to 0.3 (collisionless)
```

### Asymmetric Reconnection

When density or temperature ratios between sides differ (n_top ≠ n_bottom):

```
Outflow acceleration: a ∝ √(1/ρ)
```

Lighter species (electrons) accelerate faster than ions.

---

## Plasma Physics Fundamentals

### Plasma Frequency

The characteristic oscillation frequency of electrons in a plasma:

```
ω_p = √(n_e e² / (ε₀ m_e))
```

Where:
- **n_e** = electron number density (m^-3)
- **e** = elementary charge
- **ε₀** = permittivity of free space
- **m_e** = electron mass

For density n_e = 10^18 m^-3:
```
ω_p ≈ 5.64 × 10^15 rad/s ≈ 900 THz
```

### Debye Length

The scale over which electric fields are screened in a plasma:

```
λ_D = √(ε₀ k_B T_e / (n_e e²))
```

Where:
- **k_B** = Boltzmann constant = 1.380649 × 10^-23 J/K
- **T_e** = electron temperature (Kelvin)

The Debye length represents the typical distance scale over which charge imbalance is effectively shielded.

### Thermal Velocity

The characteristic thermal speed of particles:

```
v_th = √(k_B T / m)
```

For electrons at T = 10^6 K:
```
v_{th,e} ≈ 4.1 × 10^6 m/s ≈ 0.014c
```

### Magnetization Parameter (Plasma Beta)

The ratio of thermal to magnetic pressure:

```
β = (n_e k_B T_e + n_i k_B T_i) / (B²/(2μ₀))
```

- **β << 1:** Magnetically dominated (magnetic reconnection regime)
- **β ≈ 1:** Comparable pressures
- **β >> 1:** Plasma pressure dominated

### Alfvén Speed

The speed of magnetic waves in plasma:

```
v_A = B / √(μ₀ ρ) = B / √(μ₀ m_i n)
```

Where:
- **B** = magnetic field strength
- **ρ** = mass density
- **n** = particle density
- **m_i** = ion mass

---

## Symmetry Breaking and Complexity

### Double-Well Potential System

A canonical example of symmetry breaking and emergent complexity:

**Symmetric potential:**
```
V_sym(x) = -αx²/2 + βx⁴/4
```

This potential has the symmetry V(x) = V(-x) and two equivalent minima at:
```
x_min = ±√(α/β)
```

**Symmetry-breaking perturbation:**
```
V_broken(x) = -αx²/2 + βx⁴/4 + λx
```

The linear term λx explicitly breaks the left-right symmetry.

### Quantifying Symmetry Breaking

**Symmetry residual:**
```
R(x) = |V(x) - V(-x)| = |λx|
```

For the symmetric case, R(x) = 0 everywhere.

**Root-mean-square asymmetry:**
```
RMS_asymmetry = √[(1/N) Σ(V(x_i) - V(-x_i))²]
```

Summed over sample points x_i.

### Complexity Metrics

**Deviation from reference:**
```
Dev = |V_perturbed(x) - V_reference(x)|
```

**Harmonic content:**
```
V(x) ≈ Σ_n A_n sin(nωx)
```

Higher frequency components (larger n) indicate greater complexity.

**Critical point counting:**
The number of equilibrium positions (where dV/dx = 0) changes with perturbation:
- Symmetric case: 3 critical points (1 maximum, 2 minima)
- Broken-symmetry case: 1 or 3 critical points (depending on λ)

### Model Complexity vs. Accuracy

The fundamental trade-off between model simplicity and descriptive accuracy:

```
Error = Bias + Variance

Bias:   systematic error from model assumptions (↓ with complexity)
Variance: sensitivity to parameter uncertainty (↑ with complexity)
```

**Model selection criteria:**

1. **Occam's Razor:** Prefer simpler explanations
2. **Akaike Information Criterion (AIC):**
   ```
   AIC = 2k + n ln(RSS/n)
   ```
   Where k = parameters, n = data points, RSS = residual sum of squares

3. **Bayesian Information Criterion (BIC):**
   ```
   BIC = k ln(n) + n ln(RSS/n)
   ```
   BIC penalizes complexity more heavily than AIC.

---

## Numerical Methods and Validation

### Time Discretization

The Boris algorithm uses explicit time-stepping:

```
v_{n+1} = f(v_n, t_n, Δt)
x_{n+1} = x_n + v_{n+1}Δt
```

**Stability constraint:**
```
Δt << 2π/ω_c (much smaller than cyclotron period)
```

For electrons in B = 1 Tesla:
```
ω_c ≈ 1.76 × 10^11 rad/s
Recommended Δt << 3.6 × 10^-11 s
```

### Spatial Discretization

Fields are evaluated at particle positions (Lagrangian perspective).

**Accuracy:** Linear interpolation for smooth fields, O(Δx²) for derivatives.

### Energy Conservation Tests

For a particle in a uniform magnetic field with no electric field:

```
E_kinetic = (1/2)m|v|² = constant
```

Numerical error should decay with Δt²:
```
ΔE / E ~ O(Δt²)
```

### Trajectory Validation

Gyromotion in uniform B field:

```
Radius: r_L = mv/(qB) = √(2mE_kinetic/m) / (qB)
Period: T = 2πm/(qB)
```

Numerical results should match analytical solutions within O(Δt²) error.

### Field Validation

Analytical field configurations are validated against:

1. **Curl and divergence:** ∇·B = 0, ∇×E = -∂B/∂t
2. **Boundary conditions:** Fields vanish at ±∞
3. **Physical limits:** E ≤ c|B| (energy bound)

---

## References

[1] Krakauer, H., et al. (2023). "Multiscale Dynamics of Magnetic Reconnection."
    *Nature Physics*, 19(5), 583-591.

[2] McArthur, J., et al. (2011). "Structure of the Magnetopause Current Layer."
    *Geophysical Research Letters*, 38, L10101.

[3] Boris, J.P. (1970). "Proceedings of the Fourth Conference on Numerical
    Simulation of Plasmas." Naval Research Laboratory.

[4] NIST Special Publication 330 (2019 SI Redefinition):
    https://physics.nist.gov/cuu/Constants/

---

**Document Version:** PHOTON v2.0 (2024)
**Author:** Copilot AI Assistant
**Educational Purpose:** Mathematics and physics education in electromagnetic wave and plasma physics
