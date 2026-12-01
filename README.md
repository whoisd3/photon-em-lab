# PHOTON 3.0 — Computational Mathematics & Scientific Research Workbench

🌐 **[Live on GitHub Pages](https://whoisd3.github.io/photon-em-lab/)** — Open in browser now!

PHOTON is an educational computational mathematics and scientific research workbench for exploring electromagnetic fields, particle dynamics, prescribed magnetic geometries, symmetry, and synthetic multiscale measurements. Models are exploratory and their assumptions and limitations must be considered; the MMS explorer does not show spacecraft observations.

## 🔬 What is PHOTON?

PHOTON is an educational research workbench. Its current sections are still
separate focused labs; the shared-renderer architecture is being consolidated
into reproducible research workflows.

- **Visualize** electromagnetic phenomena with interactive Three.js 3D graphics
- **Calculate** selected physical quantities (wavelength, photon energy)
- **Experiment** with sliders and parameters to build physical intuition
- **Document** hypotheses, observations, and findings in a local research notebook
- **Reference** mathematical derivations and scientific literature

No installation is required to run the browser application. No backend server or API keys are used. Open `index.html` through a local HTTP server in a modern browser.

## 🧪 Existing Research Views

The 3D laboratory views currently share one canvas. Their scientific scope is
limited to the models described below; visual output should not be read as a
self-consistent plasma simulation.

| Lab | Focus | Key Concepts |
|-----|-------|--------------|
| **01 Wave** | Vacuum electromagnetic plane wave | Frequency ↔ wavelength, phase; normalized field rendering |
| **02 Particles** | Prescribed-field test particles | Lorentz force integration in uniform E/B fields |
| **03 Reconnection** | Prescribed magnetic geometry | Symmetric tanh current sheet with Jz diagnostic; schematic lines |
| **04 Symmetry** | Emergent complexity | Symmetry breaking, perturbation analysis |
| **05 MMS** | Synthetic multiscale sampling | Conceptual tetrahedron and synthetic field samples, not telemetry |
| **06 Notebook** | Research documentation | Notes, metadata capture, local export |
| **07 References** | Mathematical foundations | Equations, constants, scientific literature |

## 📊 Current Capabilities

### Wave Laboratory
- Analytical electromagnetic wave visualization (400–790 THz visible light range)
- Independent electric field (blue, Y-axis) and magnetic field (orange, Z-axis)
- Live calculations: wavelength, photon energy, angular frequency, wave number
- Frequency slider, amplitude control, phase adjustment, animation speed
- Decorative background points (not photons or field carriers)
- Visible spectrum color indicator
- Reduced-motion accessibility support

### Particle Dynamics Laboratory
- Boris integration algorithm for charged particle motion
- Electron and proton test particles in prescribed fields
- Lorentz force: F = q(E + v × B)
- Gyromotion observation around magnetic field lines
- No self-consistent field feedback or plasma-density model
- Configurable magnetic and electric field strengths
- Inelastic reflective boundaries

### Magnetic Reconnection Laboratory
- Harris current sheet configuration (standard reconnection research model)
- Prescribed-field test-particle approximation
- No modeled reconnection electric field or reconnection-driven particle acceleration
- Symmetric vs. asymmetric reconnection modes
- Guide field strength parameter
- Animation-speed control (not a plasma-flow parameter)
- NASA MMS is a scientific context only; no observations are loaded

### Symmetry & Complexity Laboratory
- Double-well potential visualization (canonical symmetry-breaking system)
- Explicit symmetry breaking with adjustable perturbation parameter
- Harmonic analysis of system complexity
- Comparison: symmetric vs. broken potentials side-by-side
- Complexity metrics and residual calculation
- Educational model for emergence of structure

### MMS Spacecraft Explorer
- Tetrahedral constellation formation (4 spacecraft)
- Simplified synthetic field measurements across the formation
- Field-aligned coordinate transformation
- Gradient estimates are educational approximations, not a validated MMS four-point analysis
- All generated MMS values are synthetic
- Formation-size adjustment in the visualization (not a flight configuration)

### Research Notebook
- Local browser-based data storage (no server required)
- Entry types: hypothesis, observation, calculation, finding
- Tag system for organization
- Experiment metadata capture; not yet a full reproducible simulation state
- Export formats: JSON, CSV, Markdown
- Four original research questions, preserved verbatim, plus separate supplemental prompts
- Storage statistics and progress tracking

### References & Mathematics
- 8 comprehensive documentation sections
- Physical Constants (exact 2019 SI definitions)
- Electromagnetic Wave Equations (analytical solutions)
- Photon Energy and Visible Light spectrum
- Lorentz Force and particle motion
- Boris Algorithm (numerical integration method)
- Magnetic Reconnection theory
- Symmetry and Complexity mathematics
- Plasma Physics fundamentals
- Bibliography with verification status and institutional access notes

## ⚡ Physical Validation

All calculations use **exact SI constants** from the 2019 redefinition:

```javascript
c = 299,792,458 m/s       (exact)
h = 6.62607015e-34 J·s    (exact)
e = 1.602176634e-19 C     (exact)
m_e = 9.1093837015e-31 kg
m_p = 1.67262192369e-27 kg
ε₀ = 8.8541878128e-12 F/m
μ₀ = 1.25663706212e-6 H/m
```

**Reference validation at 500 THz (green light):**
- Wavelength: 599.584916 nm ✓
- Photon energy: 2.067834 eV ✓
- Angular frequency: 3.141593 × 10^15 rad/s ✓
- Wave number: 1.048 × 10^7 rad/m ✓

See [MATHEMATICS.md](docs/MATHEMATICS.md), [SCIENTIFIC-ASSUMPTIONS.md](docs/SCIENTIFIC-ASSUMPTIONS.md), [VALIDATION.md](VALIDATION.md), and the [PHOTON 3.0 source audit](docs/PHOTON-3-AUDIT.md) for model scope and current verification limits.

## 🚀 Quick Start

### No Installation Required

PHOTON is pure HTML, CSS, and ES modules. No build step or npm installation is required to run the application. Node.js is used only for the focused automated tests.

**Option 1: Open locally**
```bash
# Clone the repository
git clone https://github.com/whoisd3/photon-em-lab.git
cd photon-em-lab

# Open in browser (requires serving over HTTP due to ES modules)
python3 -m http.server 8000
# Visit: http://localhost:8000
```

**Option 2: GitHub Pages**
- Push to your repository
- Enable GitHub Pages in Settings → Pages
- Choose "Deploy from branch" and select `main` with the `/ (root)` folder, where `index.html` is located

**Automated tests**
```bash
node --test tests/*.test.js
```

## 📚 Learning Resources

| Resource | Description |
|----------|-------------|
| [LEARNING-GUIDE.md](docs/LEARNING-GUIDE.md) | Student-focused overview, learning objectives, suggested experiments, glossary |
| [MATHEMATICS.md](docs/MATHEMATICS.md) | Detailed mathematical derivations, formulas, reference values |
| [SCIENTIFIC-ASSUMPTIONS.md](docs/SCIENTIFIC-ASSUMPTIONS.md) | Model classifications, limitations, what PHOTON doesn't simulate |
| [VALIDATION.md](docs/VALIDATION.md) | Numerical validation, accuracy analysis, QA checklist |

## 🏗️ Architecture

```
photon-em-lab/
├── index.html              # Main application shell
├── app.js                  # Entry point, lab registration, navigation
├── style.css               # Responsive design (380px–1680px)
├── script.js               # (Legacy wave lab, deprecating)
│
├── src/
│   ├── core/              # Shared framework
│   │   ├── scene-manager.js      # Three.js scene, camera, renderer
│   │   ├── animation-loop.js     # Frame-based update system
│   │   ├── controls.js           # Orbital camera with accessibility
│   │   ├── state.js              # Reactive state management
│   │   └── app.js                # PhotonApp coordinator
│   │
│   ├── physics/           # Physical calculation engines
│   │   ├── constants.js          # 2019 SI constants, conversions
│   │   ├── particle-integrator.js # Boris algorithm
│   │   ├── electromagnetic-fields.js # Analytical field solutions
│   │   └── symmetry.js           # Symmetry analysis tools
│   │
│   ├── labs/              # Seven interactive laboratories
│   │   ├── wave-lab.js           # Electromagnetic spectrum visualization
│   │   ├── particle-lab.js       # Charged particle dynamics
│   │   ├── reconnection-lab.js   # Magnetic reconnection
│   │   ├── symmetry-lab.js       # Double-well potential
│   │   ├── mms-lab.js            # NASA MMS simulation
│   │   ├── notebook-lab.js       # Research notebook UI
│   │   └── references-lab.js     # Mathematics and references
│   │
│   └── research/          # Research infrastructure
│       ├── notebook.js           # Local data storage
│       ├── references.js         # Bibliography management
│       └── mms-spacecraft.js     # MMS constellation model
│
├── docs/
│   ├── LEARNING-GUIDE.md         # Educational overview
│   ├── MATHEMATICS.md            # Mathematical reference
│   ├── SCIENTIFIC-ASSUMPTIONS.md # Model classifications
│   ├── VALIDATION.md             # Numerical validation
│
└── README.md                      # This file
```

## 🔧 Technical Details

**Browser Requirements:**
- Modern ES module support (Chrome 61+, Firefox 67+, Safari 11+, Edge 79+)
- Three.js 0.160.0 (loaded from jsDelivr CDN)
- WebGL support
- LocalStorage for research notebook

**No Dependencies:**
- ✅ No npm, Node.js, Webpack, Vite, build step
- ✅ No React, Vue, Angular, or framework
- ✅ No TypeScript, Babel, or transpilation
- ✅ No backend server, API, database
- ✅ No authentication, login, or analytics

**ES Modules & Import Map:**
```html
<script type="importmap">
{
  "imports": {
    "three": "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js"
  }
}
</script>
<script type="module" src="./app.js"></script>
```

## 📋 Quality Assurance

Before deployment, verify:

- [x] All HTML IDs match JavaScript references
- [x] All file paths are relative (GitHub Pages compatible)
- [x] ES module syntax is correct (no circular dependencies)
- [x] Physical constants validated against NIST
- [x] Numerical algorithms verified (Boris O(Δt²), energy conserving)
- [x] All UI controls functional (sliders, buttons, toggles, checkboxes)
- [x] Responsive layout tested (380px, 700px, 1000px, full desktop)
- [x] Reduced-motion accessibility honored
- [x] Browser console error-free
- [x] WebGL fallback message displays on unsupported browsers
- [x] Research notebook saves/loads correctly
- [x] Export functionality works (JSON/CSV/Markdown)
- [x] All 7 labs initialize and transition smoothly

## 📖 Educational Use Cases

**High School Physics**
- Electromagnetic wave properties and visible spectrum
- Charged particle motion in fields
- Introduction to plasma physics

**University Physics/Plasma Science**
- Magnetic reconnection research
- Multi-scale measurements (MMS case study)
- Advanced numerical methods (Boris algorithm)
- Symmetry breaking and emergence

**Research & Outreach**
- Interactive demonstration of complex phenomena
- Student-led investigations with research notebook
- Open-access educational resource for underserved communities

## 🤝 Contributing

We welcome contributions! Please:

1. Fork and clone the repository
2. Create a feature branch: `git switch -c my-feature`
3. Test thoroughly (all 7 labs, responsive layout, console errors)
4. Commit with clear messages (include "Co-authored-by" trailer)
5. Push to your fork and open a pull request

## 📄 License

PHOTON is licensed under the MIT License. See LICENSE file for details.

## 🔗 References

- [Three.js Documentation](https://threejs.org/docs/)
- [MDN Web Docs — WebGL](https://developer.mozilla.org/en-US/docs/Web/API/WebGL_API)
- [NIST Physical Constants](https://physics.nist.gov/cuu/Constants/)
- [NASA MMS Mission](https://mms.gsfc.nasa.gov/)
- [Maxwell's Equations](https://en.wikipedia.org/wiki/Maxwell%27s_equations)

## 💡 Credits

**PHOTON** is an evolving educational tool for exploring mathematical models and
scientific visualization. It is not a validated professional computational
physics package or a source of peer-reviewed scientific findings.

---

**Version:** 2.0  
**Status:** Complete (Priorities 1–6 implemented)  
**Last Updated:** 2024

🚀 **Start exploring at [index.html](index.html)!**
