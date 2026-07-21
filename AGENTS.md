# Repository Instructions

## Design system

- Read `DESIGN.md` before changing UI, 3D presentation, motion, assets, or visual copy.
- Treat the 3D world as the primary game surface. HTML overlays must support interaction without visually replacing the modeled board.
- Every deployed argument slot must be represented by its named 3D monument and readable silhouette.
- Use the color, type, composition, motion, and asset rules in `DESIGN.md`; do not introduce a parallel theme or generic dashboard components.
- Keep deterministic rules in `src/game/` independent from Three.js and DOM presentation.
- Record every imported asset and license in `docs/asset-manifest.csv` and preserve source license files.
- Verify visual changes with rendered desktop and mobile screenshots, not DOM inspection alone.
