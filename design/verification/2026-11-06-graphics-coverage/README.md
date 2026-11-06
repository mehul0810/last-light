# Graphics coverage — 0.16.4 candidate

This pass extends the already approved HUD/pause visual language to the rest of the interface and the existing material treatment across the campaign. It does not claim completion of the requested realistic character/environment art.

## Changes verified

- Same weathered metal case, amber primary controls, condensed headings and readable warm text across briefing, arsenal, campaign selection, settings, records, tactical map, checkpoints, victory/defeat, graphics recovery and field loadout.
- Control reference and the sixty-wave list can expand without hiding equipment by default. Mobile nine-slice case borders preserve the corner proportions.
- Records closes back into the original pause layout with live button handlers intact.
- Roads, concrete shells, cover and shelters use metre-scaled textures through instanced geometry. Existing licensed maps supply surface detail to metal, wood and painted props. Surface and height-haze shader hooks compose in either order. No new texture download or geometry cost.
- Improved revolver image is also available in Classic; missing images retain the original usable 3D model.

## Evidence

`report.json` records screen bounds, material backgrounds and per-sector draw/triangle counts. PNG captures from the local browser were converted losslessly to the adjacent WebP files. `check.cjs` is a reproducible local browser fixture; set LAST_LIGHT_PLAYWRIGHT to the installed module path if needed. It serves `/play/` on 127.0.0.1:4180, runs isolated browser storage, replaces online API requests with offline responses and adds QA hooks by intercepting the game module in that test browser only. These hooks are not shipped by the package preparer.

The browser entered Story using actual Start buttons, opened/closed Pause, Settings, Records, Map and Loadout, checked Records-to-Pause restoration, and expanded wave intel. Desktop is 960×600, portrait 390×844 and small landscape 640×400. All captured case bounds fit their viewports. All twelve sectors rendered at 640×400 using low quality and SwiftShader, with no page or graphics errors. Chapter selection, result and recovery captures use local fixture state; they are not evidence of completing those battles. The 215-test suite separately traverses all sixty actual wave queues with injected damage and checks progression, checkpoints and weapons.

Validation: 215/215 automated tests, syntax checks, production build, 42-module source/package equality, asset-budget/package checks and source manifest. Existing Site was read only and remained private version 20; this candidate was not deployed here.

## Remaining limits

The nine later sectors and some characters remain visibly simplified, repetitive and below the cinematic references. This pass does not replace the six character rigs or their artwork. No human-speed full campaign, real-device FPS, audible speaker output, live score API or live Site graphics verification was performed. Shader and draw-count evidence is not an FPS measurement. Earlier supported reference transfers remain failed; no route was retried or bypassed.
