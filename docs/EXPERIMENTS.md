# Experiments and exercises

Use the visualization with the [mathematics reference](MATHEMATICS.md).
Begin at 500 THz unless otherwise stated. The animation uses normalized
coordinates and independent visual field scales; compare shapes and trends
rather than treating screen distances, heights, or timing as physical
measurements. For calculations assume an ideal plane wave in vacuum.

## 1. Locate the directions

**Try:** Sketch the propagation direction and the directions of Eᵧ and Bᶻ.

**Hint:** Use x, y, and z as perpendicular axes.

**Expected observation:** Travel is along x, the electric field is along y,
and the magnetic field is along z. All three directions are perpendicular.

## 2. Find a cycle

**Try:** Follow the shape of either field from one crest to the next.

**Hint:** One full cycle returns to the same phase and direction of change.

**Expected observation:** Crest-to-crest is one spatial cycle; the
corresponding physical separation is the wavelength, though screen distance
is not a direct measurement in meters.

## 3. Compare field phases

**Try:** Compare the zeros and extrema of Eᵧ and Bᶻ.

**Hint:** Compare positions along the propagation axis, not curve heights.

**Expected observation:** The ideal field components have matching zeros and
positive and negative extrema: they are in phase.

## 4. Change frequency

**Try:** Compare the 400 THz and 790 THz settings.

**Hint:** At fixed vacuum speed, `λ = c/f`.

**Expected observation:** The higher-frequency physical wave has a shorter
wavelength and period. The normalized visualization is intended to show the
wave trend, not calibrated nanometer distances or femtosecond timing.

## 5. Calculate a wavelength

**Try:** Calculate the vacuum wavelength at 500 THz.

**Hint:** Convert THz to Hz, then divide `299,792,458 m/s` by frequency.

**Expected observation:** `λ ≈ 5.996 × 10⁻⁷ m = 599.6 nm`.

## 6. Calculate a period

**Try:** Calculate the period at 400 and 790 THz.

**Hint:** `T = 1/f`; convert seconds to femtoseconds.

**Expected observation:** Approximately 2.50 fs at 400 THz and 1.27 fs at
790 THz. The actual displayed animation need not run on this timescale.

## 7. Determine the energy-flow direction

**Try:** Use the right-hand rule for E along +y and B along +z.

**Hint:** The Poynting vector points along `E × B`.

**Expected observation:** The energy-flow direction is +x. When both field
components reverse, their cross product still points in +x.

## 8. Compare photon energies

**Try:** Calculate the photon energy at 500 THz and compare it with 400 THz.

**Hint:** Use `E_photon = hf`, with `h = 6.62607015 × 10⁻³⁴ J·s`.

**Expected observation:** The energies are approximately `3.313 × 10⁻¹⁹ J`
and `2.650 × 10⁻¹⁹ J`, respectively; the ratio is 1.25. The decorative
particles are not simulated photons.

## 9. Relate physical field amplitudes

**Try:** For an assumed physical electric amplitude of 300 V/m, calculate B₀.

**Hint:** For the ideal vacuum wave, `B₀ = E₀/c`.

**Expected observation:** `B₀ ≈ 1.00 × 10⁻⁶ T`. The independently scaled
rendered heights do not measure this ratio.

## 10. Separate frequency from intensity

**Try:** Ask whether changing only the frequency determines the beam's
intensity.

**Hint:** For an ideal sinusoidal vacuum wave, `I = ½ ε₀cE₀²`.

**Expected observation:** It does not: intensity also requires field
amplitude (or equivalent information). A normalized curve height is not a
physical amplitude.

## 11. Check the wave equation

**Try:** Substitute `Eᵧ = E₀ sin(kx − ωt)` into
`∂²Eᵧ/∂x² = (1/c²)∂²Eᵧ/∂t²`.

**Hint:** Each second derivative contributes a negative square: `−k²` in
space and `−ω²` in time.

**Expected observation:** The equation holds when `ω² = c²k²`, consistent
with `ω = ck` for positive frequency and wavenumber.

## 12. Test the model's limits

**Try:** Identify which observations could establish magnetic reconnection or
gravitational effects in this display.

**Hint:** Does the visualization solve for plasma, sources, boundaries, or
curved spacetime?

**Expected observation:** None can establish those phenomena. The picture is
an idealized educational illustration, not a Maxwell, plasma, particle, or
gravity solver.
