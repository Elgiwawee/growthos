# ADR 0012: Landing-page 3D rendering strategy

- **Status:** Accepted for M1.3
- **Date:** 2026-12-01
- **Related:** Handbook XII.3, Part IX; M1.3

## Context

The landing page needs video-like product demonstrations built with real Three.js, not
embedded video or decorative rotating spheres. The scenes must be legible, fast on
mid-range mobile and accessible without WebGL or motion.

## Decision

- React + TypeScript + Vite, with `@react-three/fiber` and `@react-three/drei`.
- One lazy-loaded Canvas per demonstration, each with a deterministic timeline.
- Interface panels are real 3D meshes whose surfaces are CanvasTextures drawn with the
  Canvas 2D API. This keeps text crisp, avoids external font/CDN dependencies, and lets
  the demo animate charts, tables, approvals and progress like a screen recording while
  remaining genuine Three.js rendering.
- `IntersectionObserver` controls playback; `frameloop="never"` when off-screen or when
  reduced motion is requested. Quality tier derives from viewport width, DPR and
  `navigator.hardwareConcurrency`.
- Static HTML fallback for no WebGL and reduced motion, plus a visible "illustrative
  concept" label.
- No actual video files, no live API calls, no analytics or tracking.

## Consequences

- Demonstrations are self-contained and do not depend on network assets after load.
- Canvas texture redraw has a CPU cost; it is throttled and only runs while visible.
- Real DOM UI inside 3D is avoided, so the demos are not screen-reader content; the
  surrounding text carries the meaning and a static fallback is provided.

## Validation

Build, automated accessibility checks, manual keyboard/screen-reader check, off-screen
pause test, reduced-motion test, WebGL fallback test, Lighthouse performance and
screenshots at mobile/tablet/desktop.

## Reversal plan

If CanvasTextures become a bottleneck, replace individual panels with Drei `Html`
transforms or pre-rendered textures, keeping the same scene composition and timeline.
