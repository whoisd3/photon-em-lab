# Learning guide

This guide pairs the visualization with pencil-and-paper reasoning. Start at
the default **500 THz**, then vary frequency over **400–790 THz**. The
[experiments](EXPERIMENTS.md) provide exercises, hints, and expected
observations; see [Mathematics](MATHEMATICS.md) for formulas and assumptions.

## 1. Identify the geometry

Treat x as the direction of travel, y as the direction of the electric field
Eᵧ, and z as the direction of the magnetic field Bᶻ. Sketch three
perpendicular axes. For the ideal wave traveling in +x, `E × B` also points
in +x. Positive and negative field values indicate opposite directions along
the relevant axis, not positive and negative amounts of light.

## 2. Read a wave in space and time

At one instant, the distance between neighboring crests is the wavelength
`λ`. At one location, the time between successive crests is the period `T`.
Frequency `f = 1/T` counts cycles per second. A moving crest travels one
wavelength in one period, giving `λf = c` for a plane wave in vacuum.

Compare low and high frequencies. At fixed vacuum speed, higher frequency
means shorter wavelength and period. The display is normalized for visibility:
do not infer literal distances or times from pixels or animation speed.

## 3. Connect the two fields

The ideal Eᵧ and Bᶻ waves have the same phase: their zeros and their positive
and negative extrema coincide. In physical SI units the amplitudes obey
`E₀ = cB₀` in vacuum. The renderer uses **independent visual scales**, so the
relative heights of the curves do not demonstrate that numerical relation.
Decorative particles do not represent tracked physical particles.

## 4. Connect to energy

Use `E_photon = hf` to calculate the energy of one photon, then compare
frequencies. A higher frequency means higher photon energy. This is different
from the intensity of a beam, which also depends on field amplitude or photon
flux. Neither the displayed amplitudes nor the decorative particles provide
an intensity measurement.

## 5. Take the next mathematical step

Write `Eᵧ = E₀ sin(kx − ωt + φ)`, with `k = 2π/λ` and `ω = 2πf`.
Differentiate twice in space and in time and substitute into the wave
equation. Ask what assumptions are needed to obtain `ω/k = c`. Then contrast
this ideal analytical solution with a numerical Maxwell solver: the latter
would evolve fields subject to initial conditions, sources, and boundaries.
This visualization is not such a solver and does not simulate reconnection or
gravitation.

## Suggested path

Work through exercises 1–4 for basic wave concepts, 5–8 for fields and energy,
and 9–12 for mathematical and critical interpretation. Make a prediction
before changing a value, record the result, and distinguish an observation on
screen from a physical conclusion based on the model.
