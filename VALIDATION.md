# PHOTON 3.0 Validation Status

This document records checks actually run for the current source milestone. It
is not scientific validation of the application as a whole.

## Automated checks

Run the focused Node test suite with:

```bash
node --test tests/*.test.js
```

The current suite passes **12 tests** covering:

- Boris rotation angle and charge-sign direction, magnetic-only speed
  conservation, and a uniform electric impulse.
- The symmetric tanh current-sheet field, guide field, current density, and
  rejection of nonpositive sheet thickness.
- RMS and mean-absolute-deviation calculations, nonfinite-output handling,
  and symmetry classification.
- Experiment-configuration validation and exact preservation/order of the
  four research questions.

These are focused mathematical and data-validation tests. They do not establish
physical validity of a complete plasma or reconnection model.

The following source checks also passed:

```bash
find . -name '*.js' -not -path './node_modules/*' -print0 | xargs -0 -n1 node --check
git diff --check
```

## Runtime smoke checks

- The local static server returned HTTP 200 for `http://localhost:8000/`.
- The default GitHub Pages URL
  `https://whoisd3.github.io/photon-em-lab/` returned HTTP 404. The configured
  production URL and Pages settings have not been verified.

## Not tested

- Interactive browser behavior, WebGL rendering, mobile layouts, accessibility,
  or cross-browser compatibility. No browser executable was available in the
  environment.
- Production deployment, the portfolio integration route, or deployed asset
  loading.
- Plasma measurements, self-consistent reconnection, mission telemetry, or
  comparisons with experimental data.

See the [source audit](docs/PHOTON-3-AUDIT.md) and
[deployment status](DEPLOYMENT-CHECKLIST.md) for limitations and remaining
work.
