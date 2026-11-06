# Weapon/crosshair alignment — 0.16.5-candidate.1

The revolver, service pistol and compact SMG use transparent first-person artwork. Previously it was stretched to the viewport and shifted with unrelated viewport percentages for each aim pose. The visible barrel could point above the camera's central hit ray, especially after rotating the screen.

`weapon-view.js` records measured front/rear sight anchors in each original 1536 × 1024 image. Uniform scaling preserves proportions. Translation makes the extended sight line intersect the crosshair throughout the aim blend. The front sight approaches the target on aiming; hip fire leaves more clearance. Tall viewports crop the wrists below the bottom edge, avoiding a detached-arm appearance. Recoil kicks upward and reload lowers the image. This is view presentation only; the camera ray, spread, damage, cover checks, ammo, progression and scoring are unchanged. Missing artwork retains the existing usable 3D model.

## Verification

- Regression cases: three artwork weapons × five viewport shapes × five aim blends, with less than 0.001 CSS-pixel calibrated sight-line error at rest, uniform scale, visible front sight and concealed lower crop.
- Actual game runtime: equip each discovery, aim, fire, reload and re-aim; verify ammo and restored transform. Existing artwork failure/fallback tests remain.
- Full suite: 218 tests; syntax checks, production build, 43 source/build byte matches and asset/package budgets.
- Local browser: Chromium with SwiftShader, normal Story start buttons and isolated API failures to keep test scores off the live Site. Fixture-controlled poses cover all five firearms in hip/aim at 960×600 and 390×844 (20 captures). The fixture explicitly enables the weapon root as the regular frame loop does. A test shot consumes ammunition; no page errors.
- Selected actual screenshots and the repeatable browser script are included here. The full screenshot set and JSON report remain under `output/qa/weapon-alignment/`.

These are software-rendered pose and functional checks, not a normal-speed human playthrough or a measurement of real-device FPS. Oblique 2D firearm artwork remains an illustration, not a fully articulated 3D iron-sight model. Existing environment/character fidelity limitations remain.
