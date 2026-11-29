# PHOTON v2.0 — Electromagnetic Research Laboratory

PHOTON v2.0 is a comprehensive, interactive multiscale electromagnetic research laboratory built for educators and physics learners. Explore the visible-light electromagnetic spectrum, charged particle dynamics, magnetic reconnection, symmetry and complexity, NASA's MMS spacecraft mission, and use a local research notebook to record discoveries.

## 🔬 What is PHOTON?

PHOTON is not a game—it's a **research laboratory**. Each section (laboratory) lets you:

- **Visualize** electromagnetic phenomena with interactive Three.js 3D graphics
- **Calculate** exact physical quantities (wavelength, photon energy, plasma frequency)
- **Experiment** with sliders and parameters to build physical intuition
- **Document** hypotheses, observations, and findings in a local research notebook
- **Reference** mathematical derivations and scientific literature

No installation required. No backend server. No API keys. Just open `index.html` in a modern web browser.

## 🧪 Seven Interactive Laboratories

The 3D laboratories share one canvas. Switch tabs to explore each scene; drag
the canvas to orbit and use the mouse wheel to zoom.

| Lab | Focus | Key Concepts |
|-----|-------|--------------|
| **01 Wave** | Electromagnetic spectrum | Frequency ↔ wavelength, phase, polarization |
| **02 Particles** | Charged particle dynamics | Lorentz force, gyromotion, E×B drift |
| **03 Reconnection** | Magnetic field restructuring | Harris current sheet, X-points, particle acceleration |
| **04 Symmetry** | Emergent complexity | Symmetry breaking, perturbation analysis |
| **05 MMS** | Multi-scale measurements | Tetrahedral constellation, gradients, telemetry |
| **06 Notebook** | Research documentation | Hypothesis tracking, experiment capture, export |
| **07 References** | Mathematical foundations | Equations, constants, scientific literature |

## 📊 Key Features

### Wave Laboratory
- Real-time electromagnetic wave visualization (400–790 THz visible light range)
- Independent electric field (blue, Y-axis) and magnetic field (orange, Z-axis)
- Live calculations: wavelength, photon energy, angular frequency, wave number
- Frequency slider, amplitude control, phase adjustment, animation speed
- Decorative glowing particle density (0–3000 particles)
- Visible spectrum color indicator
- Reduced-motion accessibility support

### Particle Dynamics Laboratory
- Boris integration algorithm for charged particle motion
- Separate electron (mass m_e) and ion (mass m_p) populations
- Lorentz force: F = q(E + v × B)
- Gyromotion observation around magnetic field lines
- E×B drift in crossed fields (velocity independent of q and m!)
- Plasma frequency and Debye length calculations
- Configurable magnetic and electric field strengths
- Elastic boundary conditions

### Magnetic Reconnection Laboratory
- Harris current sheet configuration (standard reconnection research model)
- Prescribed-field test-particle approximation
- Particle acceleration at magnetic null (X-point)
- Symmetric vs. asymmetric reconnection modes
- Guide field strength parameter
- Real-time particle outflow diagnostics
- Reference to NASA MMS mission observations

### Symmetry & Complexity Laboratory
- Double-well potential visualization (canonical symmetry-breaking system)
- Explicit symmetry breaking with adjustable perturbation parameter
- Harmonic analysis of system complexity
- Comparison: symmetric vs. broken potentials side-by-side
- Complexity metrics and residual calculation
- Educational model for emergence of structure

### MMS Spacecraft Explorer
- Tetrahedral constellation formation (4 spacecraft)
- Gradient and divergence measurements across formation
- Field-aligned coordinate transformation
- Validation of ∇·B ≈ 0 (divergence-free constraint)
- Realistic MMS mission parameters
- Formation-size adjustment (10–50 m inter-spacecraft distance)
- Reference to actual magnetospheric reconnection

### Research Notebook
- Local browser-based data storage (no server required)
- Entry types: hypothesis, observation, calculation, finding
- Tag system for organization
- Experiment state capture from active laboratories
- Export formats: JSON, CSV, Markdown
- 4 research questions for investigation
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

See [MATHEMATICS.md](docs/MATHEMATICS.md), [SCIENTIFIC-ASSUMPTIONS.md](docs/SCIENTIFIC-ASSUMPTIONS.md), and [VALIDATION.md](docs/VALIDATION.md) for comprehensive validation results.

## 🚀 Quick Start

### No Installation Required

PHOTON v2.0 is pure HTML, CSS, and ES modules. No build step, no npm, no Node.js.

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
- Choose "Deploy from branch" (main/docs folder)

**Option 3: CodePen**
- See [CODEPEN.md](docs/CODEPEN.md) for step-by-step instructions
- Use CodePen's package manager to add Three.js 0.160.0
- Paste HTML/CSS/simplified JavaScript

## 📚 Learning Resources

| Resource | Description |
|----------|-------------|
| [LEARNING-GUIDE.md](docs/LEARNING-GUIDE.md) | Student-focused overview, learning objectives, suggested experiments, glossary |
| [MATHEMATICS.md](docs/MATHEMATICS.md) | Detailed mathematical derivations, formulas, reference values |
| [SCIENTIFIC-ASSUMPTIONS.md](docs/SCIENTIFIC-ASSUMPTIONS.md) | Model classifications, limitations, what PHOTON doesn't simulate |
| [VALIDATION.md](docs/VALIDATION.md) | Numerical validation, accuracy analysis, QA checklist |
| [CODEPEN.md](docs/CODEPEN.md) | Instructions for CodePen setup and customization |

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
│   └── CODEPEN.md                # CodePen setup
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

PHOTON v2.0 is licensed under the MIT License. See LICENSE file for details.

## 🔗 References

- [Three.js Documentation](https://threejs.org/docs/)
- [MDN Web Docs — WebGL](https://developer.mozilla.org/en-US/docs/Web/API/WebGL_API)
- [NIST Physical Constants](https://physics.nist.gov/cuu/Constants/)
- [NASA MMS Mission](https://mms.gsfc.nasa.gov/)
- [Maxwell's Equations](https://en.wikipedia.org/wiki/Maxwell%27s_equations)

## 💡 Credits

**PHOTON v2.0** is built as an educational tool for exploring electromagnetic phenomena through interactive visualization and rigorous physical validation. It represents the culmination of pedagogical research into how complex physics concepts can be made accessible and engaging through modern web technologies.

---

**Version:** 2.0  
**Status:** Complete (Priorities 1–6 implemented)  
**Last Updated:** 2024

🚀 **Start exploring at [index.html](index.html)!**
