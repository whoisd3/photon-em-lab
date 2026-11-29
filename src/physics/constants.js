/**
 * Physical Constants Module
 * 
 * Provides exact physical constants in SI units for all electromagnetic and particle
 * calculations throughout PHOTON v2.0.
 * 
 * All constants are taken from the 2019 SI Redefinition (NIST CODATA 2018).
 * See: https://physics.nist.gov/cuu/Constants/
 */

export const PHYSICAL_CONSTANTS = {
  // Speed of light in vacuum (exact by definition in SI 2019)
  c: 299792458, // m/s

  // Planck constant (exact by definition in SI 2019)
  h: 6.62607015e-34, // J·s

  // Reduced Planck constant
  hbar: 1.054571817e-34, // J·s

  // Elementary charge (exact by definition in SI 2019)
  e: 1.602176634e-19, // C

  // Electron mass
  m_e: 9.1093837015e-31, // kg

  // Proton mass
  m_p: 1.67262192369e-27, // kg

  // Vacuum permittivity (derived from c and μ₀)
  epsilon_0: 8.8541878128e-12, // F/m

  // Vacuum permeability
  mu_0: 1.25663706212e-6, // H/m (or T·m/A)

  // Electron volt to joules conversion (exact by definition)
  eV_to_J: 1.602176634e-19, // J/eV

  // Fine structure constant (derived)
  alpha: 7.2973525693e-3, // dimensionless

  // Bohr magneton
  mu_B: 9.2847647043e-24, // J/T

  // Classical electron radius
  r_e: 2.8179403262e-15, // m

  // Compton wavelength of electron
  lambda_c: 2.42631023867e-12, // m
};

/**
 * Derived Constants and Utility Functions
 */
export function computeWavelength(frequencyHz) {
  /**
   * Wavelength = c / f
   * 
   * @param {number} frequencyHz - Frequency in Hz
   * @returns {number} Wavelength in meters
   */
  return PHYSICAL_CONSTANTS.c / frequencyHz;
}

export function computePhotonEnergy(frequencyHz) {
  /**
   * Photon energy E = h·f
   * 
   * @param {number} frequencyHz - Frequency in Hz
   * @returns {number} Energy in joules
   */
  return PHYSICAL_CONSTANTS.h * frequencyHz;
}

export function computePhotonEnergyEv(frequencyHz) {
  /**
   * Photon energy in electron volts
   * 
   * @param {number} frequencyHz - Frequency in Hz
   * @returns {number} Energy in eV
   */
  return computePhotonEnergy(frequencyHz) / PHYSICAL_CONSTANTS.eV_to_J;
}

export function computeAngularFrequency(frequencyHz) {
  /**
   * Angular frequency ω = 2π·f
   * 
   * @param {number} frequencyHz - Frequency in Hz
   * @returns {number} Angular frequency in rad/s
   */
  return 2 * Math.PI * frequencyHz;
}

export function computeWaveNumber(wavelengthM) {
  /**
   * Wave number k = 2π / λ
   * 
   * @param {number} wavelengthM - Wavelength in meters
   * @returns {number} Wave number in rad/m
   */
  return 2 * Math.PI / wavelengthM;
}

export function computeWaveNumberFromFrequency(frequencyHz) {
  /**
   * Wave number k = 2π·f / c
   * 
   * @param {number} frequencyHz - Frequency in Hz
   * @returns {number} Wave number in rad/m
   */
  const wavelength = computeWavelength(frequencyHz);
  return computeWaveNumber(wavelength);
}

export function computeVisibleLightWavelength(frequencyHz) {
  /**
   * Returns the perceived color of visible light at a given frequency.
   * Visible spectrum: 400 THz (790 nm, red) to 790 THz (380 nm, violet)
   * 
   * @param {number} frequencyHz - Frequency in Hz
   * @returns {object} Color information { wavelengthNm, colorName, hexColor }
   */
  const wavelengthM = computeWavelength(frequencyHz);
  const wavelengthNm = wavelengthM * 1e9;

  if (wavelengthNm < 380) {
    return { wavelengthNm, colorName: "UV", hexColor: "#9500d3" };
  } else if (wavelengthNm < 420) {
    return { wavelengthNm, colorName: "Violet", hexColor: "#7c3dfa" };
  } else if (wavelengthNm < 450) {
    return { wavelengthNm, colorName: "Blue", hexColor: "#0066ff" };
  } else if (wavelengthNm < 495) {
    return { wavelengthNm, colorName: "Cyan", hexColor: "#00ccff" };
  } else if (wavelengthNm < 570) {
    return { wavelengthNm, colorName: "Green", hexColor: "#00ff00" };
  } else if (wavelengthNm < 590) {
    return { wavelengthNm, colorName: "Yellow", hexColor: "#ffff00" };
  } else if (wavelengthNm < 620) {
    return { wavelengthNm, colorName: "Orange", hexColor: "#ff9900" };
  } else if (wavelengthNm < 750) {
    return { wavelengthNm, colorName: "Red", hexColor: "#ff0000" };
  } else {
    return { wavelengthNm, colorName: "IR", hexColor: "#ff0000" };
  }
}

export const VISIBLE_SPECTRUM_MIN_FREQ = 400e12; // 400 THz (red edge)
export const VISIBLE_SPECTRUM_MAX_FREQ = 790e12; // 790 THz (violet edge)

/**
 * Reference Values
 * 
 * At 500 THz (green light):
 */
export const REFERENCE_FREQUENCY = 500e12; // Hz
export const REFERENCE_WAVELENGTH = computeWavelength(REFERENCE_FREQUENCY); // ≈ 599.584916 nm
export const REFERENCE_ENERGY_EV = computePhotonEnergyEv(REFERENCE_FREQUENCY); // ≈ 2.067834 eV
export const REFERENCE_ANGULAR_FREQUENCY = computeAngularFrequency(REFERENCE_FREQUENCY); // ≈ 3.141593e15 rad/s

export default PHYSICAL_CONSTANTS;
