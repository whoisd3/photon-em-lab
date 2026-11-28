# Mathematics and physical interpretation

## An ideal plane wave

For a monochromatic plane wave traveling in the positive x-direction in vacuum,
one convenient model is

```text
E(x,t) = ŷ E₀ sin(kx − ωt + φ)
B(x,t) = ẑ B₀ sin(kx − ωt + φ)
```

Here ŷ and ẑ are unit vectors, E₀ and B₀ are amplitudes, φ is a phase offset,
`k = 2π/λ` is the angular wavenumber, and `ω = 2πf` is angular frequency.
The fields oscillate in phase and are perpendicular to each other and to the
direction of propagation. The sign of `kx − ωt` makes constant-phase points
move in the positive x-direction. For this ideal vacuum wave,

```text
c = λf = ω/k       and       B₀ = E₀/c.
```

`E` is measured in volts per meter (V/m), `B` in tesla (T), `λ` in meters,
`f` in hertz (Hz), `ω` in radians per second, and `k` in radians per meter.
The speed of light in vacuum is exactly `c = 299,792,458 m/s`.

The phase satisfies the one-dimensional wave equation, for example
`∂²Eᵧ/∂x² = (1/c²) ∂²Eᵧ/∂t²`. This is a useful connection to partial
differential equations: both spatial curvature and temporal acceleration are
proportional to the same sinusoid. The picture illustrates such a wave; it
does not numerically solve this equation or Maxwell's equations.

## Frequency and wavelength

The frequency control covers 400–790 THz (`1 THz = 10¹² Hz`) and defaults
to 500 THz. In vacuum, `λ = c/f` and the period is `T = 1/f`.

| Frequency | Vacuum wavelength | Period |
| --- | ---: | ---: |
| 400 THz | 749.5 nm | 2.50 fs |
| 500 THz | 599.6 nm | 2.00 fs |
| 790 THz | 379.5 nm | 1.27 fs |

`1 nm = 10⁻⁹ m` and `1 fs = 10⁻¹⁵ s`. These wavelengths span roughly
the visible range and its edges; perceived color depends on viewing conditions
and cannot be inferred exactly from a screen color. Increasing frequency
decreases the vacuum wavelength and period.

## Energy and field strength

For a photon of frequency `f`, the energy is `E_photon = hf`, where
`h = 6.62607015 × 10⁻³⁴ J·s` exactly. At 500 THz this is approximately
`3.313 × 10⁻¹⁹ J`, or `2.068 eV` using
`1 eV = 1.602176634 × 10⁻¹⁹ J`. This is energy **per photon**, not the
energy represented by a decorative particle in the display.

For the ideal sinusoidal vacuum wave above, the time-averaged intensity is
`I = ½ ε₀cE₀²`, in W/m². The instantaneous energy-flow direction is given
by the Poynting vector `S = (1/μ₀) E × B`: with the orientations above it
points along +x. Frequency alone does not determine intensity or the field
amplitude; those require additional physical information.

## Reading the visualization responsibly

The rendering uses normalized shapes and independent visual scales for Eᵧ
and Bᶻ. A displayed height or a ratio of heights is not a measurement in V/m
or T, and the physical relation `E₀ = cB₀` cannot be read from their relative
screen heights. Animation time and distance are visual aids, not necessarily
literal femtoseconds and nanometers. The particle effect is decorative.

This simplified plane-wave discussion assumes vacuum and does not model
sources, boundaries, polarization mixtures, material dispersion, quantum
measurement, reconnection, or gravity. The visualization is not a Maxwell
solver and should not be used to calculate physical field strengths or
experimental predictions from screen measurements.
