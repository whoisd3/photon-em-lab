# Photon EM Lab

Photon EM Lab is a beginner-friendly, interactive visualization for exploring
light as an electromagnetic wave. It connects a moving picture with the
mathematics of oscillations, wavelength, frequency, and the relationship
between electric and magnetic fields.

## Educational objectives

After exploring the lab, learners should be able to:

- Identify the perpendicular electric field, magnetic field, and propagation
  directions of an ideal electromagnetic wave.
- Explain the relationships among frequency, wavelength, period, and the
  speed of light in vacuum.
- Relate wave phase and amplitude to the shape of the fields, and calculate
  photon energy from frequency.
- Distinguish normalized visualization scales from physical measurements,
  and recognize the limitations of an idealized analytical model.

## Application features

- An animated Three.js view of in-phase Eᵧ and Bᶻ waves traveling along +x.
- Controls for frequency, relative amplitude, initial phase, animation speed,
  and viewing angle, plus pause/resume and reset.
- Toggles for the electric field, magnetic field, and decorative background
  particles.
- Calculated vacuum wavelength, photon energy, angular frequency, and
  wavenumber, with explanatory equations and links to learning materials.
- A static, responsive interface with labeled controls and a fallback message
  if the 3D view cannot start.

## What you are seeing

The idealized wave travels along the x-axis. Its electric field points in the
y-direction, **Eᵧ**, and its magnetic field points in the z-direction, **Bᶻ**.
The fields and the direction of travel are mutually perpendicular. Frequency
is adjustable from **400 to 790 THz**, with a default of **500 THz**.

The display uses normalized wave shapes and **independent visual scales** for
the electric and magnetic fields. Their displayed heights are not a physical
measurement or a direct comparison of field strengths. Particles in the
visualization are decorative; they are not simulated photons or charged
particles. This is an educational illustration, **not a Maxwell equation
solver**, a particle simulation, or a model of magnetic reconnection or
gravitation.

## Run locally

The application is plain static HTML, CSS, and JavaScript. No build step or
package installation is required. With the application files present, open
`index.html` in a modern browser, or serve the project directory locally:

```sh
python3 -m http.server 8000
```

Then visit <http://localhost:8000/>. An internet connection is required to load
Three.js from the CDN. The application uses a modern ES module import with an
import map that resolves Three.js 0.160.0 from jsDelivr:

```html
<script type="importmap">
{
  "imports": {
    "three": "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js"
  }
}
</script>
<script type="module" src="./script.js"></script>
```

If the visualization does not load, check your internet connection, browser
support for ES modules and import maps, and any network or security restrictions.

## Use on CodePen

The application uses modern JavaScript ES modules with an import map to resolve
Three.js. When copying to CodePen, follow these steps:

1. **HTML panel:**
   - Copy the contents *inside* the `<body>` tags, omitting `<body>` and `</body>`.
   - **Omit** the `<script type="importmap">` block and the `<script type="module">` tag.
   - Keep all element IDs and markup intact.

2. **CSS panel:**
   - Copy the application's CSS without `<style>` tags.

3. **JavaScript panel:**
   - Copy the application's JavaScript, **omitting** the `import * as THREE from "three";` line at the top.
   - In Pen Settings → JavaScript, add this external package **before** running the Pen:
     - Use the **Add External Scripts/Pens** feature or the package search.
     - Add `https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js` with the alias `three`.
     - Alternatively, in CodePen's JavaScript settings, search for and add Three.js version 0.160.0.
   - If your CodePen environment does not support import maps directly, use the global `THREE` variable
     instead of `import * as THREE`, and adjust the script loading order accordingly.

4. **Run the Pen:**
   - Save settings and run. The Three.js library will be available as a global or via the import alias.
   - If the visualization does not appear, check the browser console for errors related to Three.js or module loading.

## Publish with GitHub Pages

Push the static application and documentation to a GitHub repository. In
**Settings → Pages**, choose **Deploy from a branch**, select the branch and
the root folder containing `index.html`, and save. GitHub displays the
published URL after deployment. Three.js is loaded from jsDelivr via the import
map, so visitors need internet access to that CDN.

## Learn more

- [Mathematics and physical interpretation](docs/MATHEMATICS.md)
- [Learning guide](docs/LEARNING-GUIDE.md)
- [Experiments and exercises](docs/EXPERIMENTS.md)

## Future development roadmap

These are possible directions for future contributions, not current
capabilities or committed release dates:

- Add more guided exercises and accessibility improvements.
- Explore additional polarization states and comparisons between waves.
- Introduce clearly labeled models for propagation through materials and
  boundaries, with their assumptions and limitations documented.
- Investigate separate numerical-simulation modules for more advanced topics,
  with appropriate validation and without presenting the current illustration
  as a Maxwell solver.

## Contributing

Fork the repository, clone your fork, and create a branch:

```sh
git clone https://github.com/YOUR-USERNAME/photon-em-lab.git
cd photon-em-lab
git switch -c my-change
```

Make and test your changes, then use `git status` to review them. Commit and
push your branch, and open a pull request against the original repository:

```sh
git add <changed-files>
git commit -m "Describe the change"
git push -u origin my-change
```

Describe what changed and how you checked it. For visualization changes, a
screenshot or short description of the observed behavior is helpful.
