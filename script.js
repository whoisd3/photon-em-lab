"use strict";

// 00 / Import Three.js as an ES module. Modern Three.js requires named import.
import * as THREE from "three";

// 01 / Physical constants: exact SI definitions. Frequency controls use THz, not Hz.
const LIGHT_SPEED = 299792458; // metres per second
const PLANCK = 6.62607015e-34; // joule seconds
const ELEMENTARY_CHARGE = 1.602176634e-19; // joules per electronvolt
const TAU = 2 * Math.PI;

// 02 / The DOM (Document Object Model) exposes HTML elements to JavaScript.
// An object groups related references; the IDs must match those in index.html.
const ui = {
  container: document.getElementById("scene-container"),
  fallback: document.getElementById("fallback"),
  frequency: document.getElementById("frequency"),
  amplitude: document.getElementById("amplitude"),
  phase: document.getElementById("phase"),
  speed: document.getElementById("speed"),
  camera: document.getElementById("camera"),
  electric: document.getElementById("show-electric"),
  magnetic: document.getElementById("show-magnetic"),
  particles: document.getElementById("show-particles"),
  pause: document.getElementById("pause"),
  reset: document.getElementById("reset")
};
const outputs = {
  frequency: document.getElementById("frequency-value"),
  amplitude: document.getElementById("amplitude-value"),
  phase: document.getElementById("phase-value"),
  speed: document.getElementById("speed-value"),
  camera: document.getElementById("camera-value"),
  wavelength: document.getElementById("wavelength"),
  energy: document.getElementById("energy"),
  angularFrequency: document.getElementById("angular-frequency"),
  waveNumber: document.getElementById("wave-number")
};
const reducedMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
let paused = Boolean(reducedMotion);
let elapsed = 0; // normalized animation seconds; never real optical time
let lastFrame = null;
let scene, camera, renderer, electricField, magneticField, particles;

// 03 / Calculate SI quantities first, then convert units for display.
// 1 THz = 10^12 Hz, 1 m = 10^9 nm, and 1 eV = elementary charge joules.
function updateMeasurements() {
  const frequencyHz = Number(ui.frequency.value) * 1e12;
  const wavelengthMetres = LIGHT_SPEED / frequencyHz;
  const energyJoules = PLANCK * frequencyHz;
  outputs.frequency.textContent = ui.frequency.value + " THz";
  outputs.amplitude.textContent = Number(ui.amplitude.value).toFixed(2) + "×";
  outputs.phase.textContent = ui.phase.value + "°";
  outputs.speed.textContent = Number(ui.speed.value).toFixed(2) + "×";
  outputs.camera.textContent = ui.camera.value + "°";
  outputs.wavelength.textContent = (wavelengthMetres * 1e9).toFixed(3);
  outputs.energy.textContent = (energyJoules / ELEMENTARY_CHARGE).toFixed(6);
  outputs.angularFrequency.textContent = (TAU * frequencyHz).toExponential(3);
  outputs.waveNumber.textContent = (TAU / wavelengthMetres).toExponential(3);
}

// 04 / A Three.js scene contains objects; a perspective camera views them.
// Cartesian coordinates use X for propagation, Y for E, and Z for B.
// Each field has a curve and vector segments sharing a colour and visibility.
function createField(color) {
  const group = new THREE.Group();
  const sampleCount = 241;
  const vectorCount = 31;
  // Float32Array is a typed array: compact numeric storage for GPU geometry.
  const curvePositions = new Float32Array(sampleCount * 3);
  const vectorPositions = new Float32Array(vectorCount * 2 * 3);
  const curveGeometry = new THREE.BufferGeometry();
  curveGeometry.setAttribute("position", new THREE.BufferAttribute(curvePositions, 3));
  const vectorGeometry = new THREE.BufferGeometry();
  vectorGeometry.setAttribute("position", new THREE.BufferAttribute(vectorPositions, 3));
  // Materials tell Three.js how to draw the geometry.
  const lineMaterial = new THREE.LineBasicMaterial({ color: color });
  const vectorMaterial = new THREE.LineBasicMaterial({ color: color, transparent: true, opacity: 0.45 });
  group.add(new THREE.Line(curveGeometry, lineMaterial));
  group.add(new THREE.LineSegments(vectorGeometry, vectorMaterial));
  scene.add(group);
  return { group, sampleCount, vectorCount, curvePositions, vectorPositions, curveGeometry, vectorGeometry };
}

function createParticles() {
  const count = 320;
  const positions = new Float32Array(count * 3);
  // A loop fills XYZ triples in a BufferGeometry, rather than creating many meshes.
  for (let i = 0; i < count; i++) {
    positions[i * 3] = (Math.random() - 0.5) * 24;
    positions[i * 3 + 1] = (Math.random() - 0.5) * 12;
    positions[i * 3 + 2] = (Math.random() - 0.5) * 12;
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  const material = new THREE.PointsMaterial({ color: 0x7794b2, size: 0.045, transparent: true, opacity: 0.6, depthWrite: false });
  particles = new THREE.Points(geometry, material);
  scene.add(particles); // Decorative background points, not simulated photon paths.
}

function initScene() {
  if (typeof THREE === "undefined") throw new Error("Three.js could not be loaded.");
  scene = new THREE.Scene();
  camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
  renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  ui.container.insertBefore(renderer.domElement, ui.fallback);

  // GridHelper lies in the XZ plane. Offset it below the wave for a reference.
  const grid = new THREE.GridHelper(20, 20, 0x35526c, 0x1b2e40);
  grid.position.y = -2.6;
  scene.add(grid);
  const axisGeometry = new THREE.BufferGeometry();
  axisGeometry.setAttribute("position", new THREE.BufferAttribute(new Float32Array([-8.5, 0, 0, 8.5, 0, 0]), 3));
  scene.add(new THREE.Line(axisGeometry, new THREE.LineBasicMaterial({ color: 0x59748d })));
  electricField = createField(0x49baff);
  magneticField = createField(0xff9b50);
  createParticles();
  updateCamera();
  resizeScene();
  ui.fallback.hidden = true;
  // ResizeObserver catches container changes, not just window changes.
  if (typeof ResizeObserver !== "undefined") new ResizeObserver(resizeScene).observe(ui.container);
  window.addEventListener("resize", resizeScene);
  requestAnimationFrame(animate);
}

// 05 / Degrees are convenient for controls; sin and cos require radians.
function updateCamera() {
  if (!camera) return;
  const angleRadians = Number(ui.camera.value) * Math.PI / 180;
  camera.position.set(11, 14 * Math.sin(angleRadians) - 1.3, 14 * Math.cos(angleRadians));
  camera.lookAt(0, -1.3, 0);
}

function resizeScene() {
  if (!renderer) return;
  const width = ui.container.clientWidth;
  const height = ui.container.clientHeight;
  if (!width || !height) return;
  camera.aspect = width / height;
  camera.updateProjectionMatrix();
  renderer.setSize(width, height, false);
}

// 06 / Normalization: at 500 THz the drawn wavelength is 4 scene units,
// and the temporal frequency is 0.35 cycles per animation second. Both k
// and omega scale by f/500, so their ratio (visual speed) stays constant.
// These arbitrary scales make optical oscillations visible; they are not SI.
function updateField(field, component, visualScale) {
  const frequencyRatio = Number(ui.frequency.value) / 500;
  const phaseRadians = Number(ui.phase.value) * Math.PI / 180;
  const amplitude = Number(ui.amplitude.value) * visualScale;
  const k = TAU / 4 * frequencyRatio;
  const omega = TAU * 0.35 * frequencyRatio;
  // sin(kx - omega*t + phase) moves in the +X direction. E and B use
  // the same phase, but separate display scales, not equal physical units.
  function valueAt(x) {
    return amplitude * Math.sin(k * x - omega * elapsed + phaseRadians);
  }
  for (let i = 0; i < field.sampleCount; i++) {
    const x = -8 + 16 * i / (field.sampleCount - 1);
    const index = i * 3;
    field.curvePositions[index] = x;
    field.curvePositions[index + 1] = component === "y" ? valueAt(x) : 0;
    field.curvePositions[index + 2] = component === "z" ? valueAt(x) : 0;
  }
  for (let i = 0; i < field.vectorCount; i++) {
    const x = -8 + 16 * i / (field.vectorCount - 1);
    const index = i * 6;
    field.vectorPositions[index] = x;
    field.vectorPositions[index + 1] = 0;
    field.vectorPositions[index + 2] = 0;
    field.vectorPositions[index + 3] = x;
    field.vectorPositions[index + 4] = component === "y" ? valueAt(x) : 0;
    field.vectorPositions[index + 5] = component === "z" ? valueAt(x) : 0;
  }
  // Reuse the same arrays and geometries; mark their positions for GPU upload.
  field.curveGeometry.attributes.position.needsUpdate = true;
  field.vectorGeometry.attributes.position.needsUpdate = true;
}

// 07 / requestAnimationFrame provides timestamps. Delta time makes movement
// independent of frame rate; clamping avoids jumps after a background tab.
function animate(timestamp) {
  if (lastFrame !== null && !paused) {
    elapsed += Math.min((timestamp - lastFrame) / 1000, 0.1) * Number(ui.speed.value);
  }
  lastFrame = timestamp;
  updateField(electricField, "y", 1.65);
  updateField(magneticField, "z", 1.25);
  electricField.group.visible = ui.electric.checked;
  magneticField.group.visible = ui.magnetic.checked;
  particles.visible = ui.particles.checked;
  renderer.render(scene, camera);
  requestAnimationFrame(animate);
}

// 08 / Event listeners respond to input without reloading the document.
function updatePauseButton() {
  ui.pause.textContent = paused ? "▶  Resume" : "Ⅱ  Pause";
  ui.pause.setAttribute("aria-pressed", String(paused));
}
["frequency", "amplitude", "phase", "speed", "camera"].forEach(function (name) {
  ui[name].addEventListener("input", function () {
    updateMeasurements();
    if (name === "camera") updateCamera();
  });
});
ui.pause.addEventListener("click", function () {
  paused = !paused;
  lastFrame = null;
  updatePauseButton();
});
ui.reset.addEventListener("click", function () {
  // Default values come from the HTML, keeping reset and initial state aligned.
  ["frequency", "amplitude", "phase", "speed", "camera"].forEach(function (name) {
    ui[name].value = ui[name].defaultValue;
  });
  ["electric", "magnetic", "particles"].forEach(function (name) {
    ui[name].checked = ui[name].defaultChecked;
  });
  elapsed = 0;
  lastFrame = null;
  paused = Boolean(reducedMotion);
  updatePauseButton();
  updateMeasurements();
  updateCamera();
});

updateMeasurements();
updatePauseButton();
try {
  initScene();
} catch (error) {
  ui.fallback.textContent = "The 3D view could not start. This may be due to WebGL unavailability, module loading issues, or browser support. Wave properties and calculations remain available. Check the browser console for details.";
  ui.pause.disabled = true;
  console.error("3D visualization unavailable:", error.message);
  console.error("Full error:", error);
}
