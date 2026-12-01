# Legacy CodePen Guide — Not Supported in PHOTON 3.0

> **This guide is retained only as a historical document.** CodePen setup and
> troubleshooting are not supported for PHOTON 3.0. Use the local HTTP server
> instructions in the repository README or the existing GitHub Pages workflow.

The instructions below describe the older PHOTON v2.0 setup and may no longer
work. Do not use them as a PHOTON 3.0 deployment path.

This guide explains how to run PHOTON v2.0 in CodePen for quick experimentation without installing Node.js or running a local development server.

## Overview

PHOTON v2.0 is built with ES modules and three.js from a CDN. CodePen can import packages via its built-in package manager, making it ideal for learning and rapid prototyping.

## Step-by-Step Setup

### 1. Create a New Pen

Go to [codepen.io](https://codepen.io) and click **Create → New Pen**.

### 2. Add Three.js Package

In the **Settings** panel (bottom-left gear icon), go to the **JavaScript** tab.

**Find the "Add External Scripts/Pens" section** and click the **Package Search** icon (or search field).

Type: `three` and select **three** (version **0.160.0** recommended).

This configures CodePen to resolve `import * as THREE from "three"`.

**Alternative: Manual Import Map**

If CodePen's package search doesn't work, you can add the import map manually in the HTML Pen Settings.

In the **HTML** settings, add to the top:

```html
<script type="importmap">
{
  "imports": {
    "three": "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js"
  }
}
</script>
```

### 3. Set Pen Layout

Go to the top menu bar → **Change View** → Choose your preferred layout (e.g., "Left" for editor on left, preview on right).

## Copying Code to CodePen

### HTML Pen

Copy **only the contents of the `<body>` tag** from [index.html](../index.html):

```html
<!-- Paste ONLY the body content, not the entire file -->
<div class="app-shell">
  <header class="topbar">
    <!-- Navigation and UI -->
  </header>
  <main>
    <!-- Laboratory containers -->
  </main>
  <footer>
    <!-- Footer -->
  </footer>
</div>
<!-- DO NOT PASTE the import map, DOCTYPE, <html>, <head>, or <script type="module"> tags -->
```

**Do not paste:**
- `<!DOCTYPE html>`, `<html>`, `<head>` tags
- `<meta>` tags
- The `<script type="importmap">` section
- The final `<script type="module" src="./app.js"></script>` tag

CodePen provides these automatically.

### CSS Pen

Copy the **entire contents** of [style.css](../style.css) into the **CSS** panel.

### JavaScript Pen

This is more complex because PHOTON uses a modular architecture. See **"Simplified Single-File Version"** below for an alternative.

**Option A: Import from CDN (Advanced)**

If you want to use the full modular version:

1. Host the files on a web server or use a service like **Glitch** or **GitHub Pages**
2. In the JavaScript panel, import the app:
   ```javascript
   import PhotonApp from "https://your-domain.com/app.js";
   ```

**Option B: Simplified Single-File Version (Recommended)**

For learning purposes, create a simplified version that doesn't require module imports. This version includes just the **Wave Laboratory**:

```javascript
import * as THREE from "three";

// Physical Constants (Exact SI 2019 Redefinition)
const c = 299792458;      // Speed of light (m/s)
const h = 6.62607015e-34; // Planck constant (J·s)
const e = 1.602176634e-19; // Elementary charge (C)

// Three.js Scene Setup
let scene, camera, renderer;
let waveVisualizer = null;

function initScene() {
  scene = new THREE.Scene();
  scene.background = new THREE.Color(0x050810);
  
  camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
  camera.position.set(15, 10, 15);
  camera.lookAt(0, 0, 0);
  
  renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(window.devicePixelRatio);
  
  const container = document.querySelector(".scene-container");
  if (container) {
    container.innerHTML = "";
    container.appendChild(renderer.domElement);
  }
  
  // Add lighting
  const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
  scene.add(ambientLight);
  
  const pointLight = new THREE.PointLight(0xffffff, 0.8);
  pointLight.position.set(20, 20, 20);
  scene.add(pointLight);
}

function createWaveVisualization() {
  waveVisualizer = {
    electricField: new THREE.Group(),
    magneticField: new THREE.Group(),
  };
  
  scene.add(waveVisualizer.electricField);
  scene.add(waveVisualizer.magneticField);
}

function updateWave(time, frequency = 500) {
  if (!waveVisualizer) return;
  
  // Clear previous visualization
  waveVisualizer.electricField.children.forEach(child => {
    waveVisualizer.electricField.remove(child);
  });
  waveVisualizer.magneticField.children.forEach(child => {
    waveVisualizer.magneticField.remove(child);
  });
  
  // Wave parameters
  const wavelength = c / (frequency * 1e12); // Convert THz to Hz
  const k = (2 * Math.PI) / wavelength;
  const omega = 2 * Math.PI * frequency * 1e12;
  const amplitude = 2;
  
  // Draw field vectors along propagation axis
  const positions = [];
  for (let x = -20; x <= 20; x += 1) {
    positions.push(x);
  }
  
  positions.forEach(x => {
    const ey = amplitude * Math.sin(k * x - omega * time);
    const bz = (amplitude / c) * Math.sin(k * x - omega * time);
    
    // Electric field (blue)
    if (Math.abs(ey) > 0.1) {
      const eGeom = new THREE.BufferGeometry();
      eGeom.setAttribute('position', new THREE.BufferAttribute(
        new Float32Array([x, 0, 0, x, ey, 0]), 3
      ));
      const eMaterial = new THREE.LineBasicMaterial({ color: 0x49BAFF });
      const eLine = new THREE.Line(eGeom, eMaterial);
      waveVisualizer.electricField.add(eLine);
    }
    
    // Magnetic field (orange)
    if (Math.abs(bz) > 0.001) {
      const bGeom = new THREE.BufferGeometry();
      bGeom.setAttribute('position', new THREE.BufferAttribute(
        new Float32Array([x, 0, 0, x, 0, bz * 500]), 3
      ));
      const bMaterial = new THREE.LineBasicMaterial({ color: 0xFF9B50 });
      const bLine = new THREE.Line(bGeom, bMaterial);
      waveVisualizer.magneticField.add(bLine);
    }
  });
}

function animate() {
  requestAnimationFrame(animate);
  
  const time = performance.now() / 1000;
  updateWave(time);
  
  renderer.render(scene, camera);
}

function handleResize() {
  const container = document.querySelector(".scene-container");
  if (container) {
    const w = container.clientWidth;
    const h = container.clientHeight;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  }
}

// Initialize and start animation
window.addEventListener("load", () => {
  initScene();
  createWaveVisualization();
  animate();
  window.addEventListener("resize", handleResize);
});
```

## Minimal HTML for CodePen

```html
<div class="app-shell">
  <header class="topbar">
    <div class="brand">
      <span class="brand-mark">✳</span>
      <span>PHOTON <small>/ WAVE LAB</small></span>
    </div>
    <nav class="topbar-nav">
      <button class="nav-button active">Wave Lab</button>
    </nav>
  </header>
  
  <main>
    <div class="lab-container" id="lab-wave-lab">
      <div class="intro">
        <div>
          <p class="eyebrow"><span>01</span> / THE ELECTROMAGNETIC SPECTRUM</p>
          <h1>See the invisible<span>.</span></h1>
          <p>Explore electromagnetic waves traveling through space.</p>
        </div>
      </div>
      
      <div class="workspace">
        <section class="visual-panel panel">
          <div class="panel-heading">
            <div>
              <p class="section-kicker">FIGURE 01 / REAL-TIME SIMULATION</p>
              <h2>Electromagnetic Wave</h2>
            </div>
          </div>
          <div class="scene-container">
            <!-- Three.js canvas renders here -->
          </div>
        </section>
      </div>
    </div>
  </main>
  
  <footer>
    <span><span class="brand-mark">✳</span> PHOTON</span>
  </footer>
</div>
```

## Customizing in CodePen

Once you have PHOTON running in CodePen, you can:

1. **Change Frequency**: Modify the `frequency` parameter in `updateWave(time, frequency)`
2. **Adjust Amplitude**: Change the `amplitude` variable
3. **Add Controls**: Create input sliders to change frequency in real-time
4. **Experiment with Colors**: Modify `0x49BAFF` (electric, blue) and `0xFF9B50` (magnetic, orange)

Example slider control:

```html
<div class="controls-content">
  <div class="control">
    <label>Frequency (THz): <output id="freq-output">500</output></label>
    <input type="range" id="freq-slider" min="400" max="790" value="500" step="10">
  </div>
</div>
```

```javascript
let currentFrequency = 500;

document.getElementById("freq-slider").addEventListener("input", (e) => {
  currentFrequency = parseFloat(e.target.value);
  document.getElementById("freq-output").textContent = currentFrequency;
});

function updateWave(time) {
  // Use currentFrequency instead of hardcoded 500
  updateWaveWithFrequency(time, currentFrequency);
}
```

## Troubleshooting

**"Cannot find module 'three'"**
- Ensure Three.js 0.160.0 is added via CodePen's Package Manager
- Check the JavaScript settings panel

**"import statement outside module context"**
- CodePen's JavaScript panel automatically supports ES modules
- No need to add `type="module"` to any tags

**Canvas not rendering**
- Check browser console (F12) for errors
- Ensure the HTML has a `.scene-container` element
- Verify CSS is loaded correctly

**Performance issues**
- Reduce the number of field vectors drawn
- Lower the resolution with fewer `x` positions in the loop
- Disable anti-aliasing in renderer settings

## Learning Resources

- **Three.js Docs**: https://threejs.org/docs/
- **Electromagnetic Waves**: https://physics.nist.gov/cuu/Constants/
- **MDN Web Docs**: https://developer.mozilla.org/

## Full Modular Version

For the complete PHOTON v2.0 experience with all laboratories, clone the repository:

```bash
git clone https://github.com/whoisd3/photon-em-lab.git
cd photon-em-lab
# Open index.html in a modern browser
```

No build step or server installation required—just open and explore!
