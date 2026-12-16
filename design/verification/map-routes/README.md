# Last Light: three contrasting route structures

Source baseline: published v27, `0a24f42cb1ade61cd129a6ac921b857669bfff3e`. Candidate: `0.16.11-candidate.1`.

## What changed

- Underground: a true carved tunnel network, with west and east branches, bends that break long sightlines, a middle cross-link and connections to all four existing door/hatch shelters. Collision mass is generated from the same authored corridor rectangles used by its conduits and wayfinding. Map-specific spawns and supplies stay on reachable floor.
- Dead Station: three parallel platforms divided by two rows of solid, long train cars. North, middle and south crossings connect the lanes. Rails, platform edges, tactile markings and canopies follow this structure instead of the old street.
- Signal Nine: a solid central transmitter core forces a ring route on either flank. A is in the west loading yard, B in the east power yard, C in the south court. Generator cases and real relay interactions move together. The central mast replaces the displaced corner masts.
- The tactical map includes a plain-text route description. Relay states retain their labels, progress bars and lever positions, so the objective is not communicated by color alone.

All other chapter layouts, wave compositions, score rules, save schema, movement controls, weapon rules and access settings are unchanged. No dependencies or third-party assets were added.

## Comparison artifact

`blind-overhead.png` / `.svg` compares the actual collision rectangles at the same scale, in the same palette, without map names. Roofs are omitted and shelter door openings are shown open. **These are tactical collision diagrams, not gameplay screenshots.**

A: Underground. B: Dead Station. C: Signal Nine. `legend.json` records the source identities. Recreate the SVG with `node tools/render-route-study.mjs`.

The diagram confirms genuinely different geometry; it is not a human blind-recognition study.

## Verification

The new route tests check exact survivor and Warden endpoints, all path segments (not just snapped grid nodes), authored spawns, pickups, doors, hatches and relay approach rays. They verify the tunnel's blocked straight route and connected branches, the station's crossovers/occlusion/parallel lanes, and both sides of the transmitter ring.

The final serialized full suite passed **260/260 tests** in 109.2 seconds, with no failures or skipped tests (`tests.txt`). A separate final Signal visual regression passed **3/3** (`signal-visuals.txt`). The runtime suite drives all 60 Story queues, twelve sector transitions/checkpoint restores, all five Signal Trial queues, relay linking/interruption, combat-cover rules, touch controls and accessibility setting handlers. The runtime harness uses the actual game code and assets but a stub WebGL renderer.

Architectural detailing remains under the existing 7,000-triangle per-layer budget. Underground decorates six exposed service-wall masses rather than decorating every generated sliver. Signal's retained art layer is 9 batches / 517 instances / 2 shadow-free lights, under its existing 10-batch / 520-instance caps. The new route markings are additional instanced geometry, not a promise about hardware FPS.

## Browser and real-device limits

The supported preview booted at its assigned local URL, but the cloud browser could not create a WebGL context. Its diagnostic explicitly reported `GL_VENDOR = Disabled, GL_RENDERER = Disabled` and `BindToCurrentSequence failed`. No alternative browser-control route or security change was used. The preview was stopped afterward.

Therefore this change has **no new first-person visual/browser gameplay verification**, no uninterrupted human-speed balance playthrough, and no real mobile-device/FPS/audio verification. Existing v27 screenshots are not evidence for the new layouts. Review the actual private game before treating art quality or difficulty balance as final.

## Scope comparison

The six untouched expanded-sector definitions are deeply equal to the v27 source. All nine untouched campaign environment profiles are equal; the legacy map/environment files are unchanged. The new renderer is gated to the three redesigned sectors.
