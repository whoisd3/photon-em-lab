# PHOTON 3.0 Deployment Status

**Status: Not deployed and not release-signed-off.** The current source
milestone passes focused automated checks, but browser/WebGL behavior, the
configured production URL, and the portfolio integration remain unverified.

## Verified locally

- The focused Node suite passes: `node --test tests/*.test.js` (12 tests).
- JavaScript syntax checks and `git diff --check` pass.
- The local HTTP server serves the application root with HTTP 200.
- The repository entry point is the root [`index.html`](index.html). For GitHub
  Pages, select the `main` branch and `/ (root)` folder if that is the intended
  deployment configuration.

## Required before release

- Confirm the repository's actual GitHub Pages settings and canonical URL.
- Load the deployed application in a browser and verify ES modules, CDN imports,
  WebGL initialization, console output, navigation, and core controls.
- Check responsive layouts, keyboard operation, reduced-motion behavior, and
  accessibility with browser tooling.
- Identify the portfolio source and confirm its intended PHOTON route before
  adding or changing any portfolio link.
- Verify the deployed page and static assets at their real URLs.

The default Pages URL tested during this milestone returned HTTP 404; this does
not identify whether Pages is disabled or configured at a different URL. No
deployment or portfolio route was changed.
