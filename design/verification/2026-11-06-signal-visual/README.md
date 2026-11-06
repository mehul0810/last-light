# Signal Nine — rainy-dusk playable visual pass

Candidate: `0.16.10-candidate.1`, based on v26 GitHub receipt `0689b1f0d8d1066b5fea5bc9df623eb198b8ed0d`.

The user selected direction A: rainy dusk, cool blue-gray environment, weathered steel and restrained amber work lights, while keeping enemies, relays, routes and cover readable. This pass applies to Story chapter 10 and the existing unranked Signal Nine Trial. It does not change any map colliders, spawn composition, Warden rules, checkpoint or scoring schema. v26's early carbine discovery, ten throwing knives, recovery and revolver mechanism remain.

## Concrete changes

- Chapter-local material clones cool/desaturate the existing credited surfaces without changing other chapters' borrowed textures/materials. Original scratched-steel finish on lower equipment bays, seams, vented generator covers, handles, weather lips and rust rails.
- Braced transmitter towers, a dish and overhead cable spans identify the compound. Flush cable raceways and drainage-edge irregular wet patches retain walkable routes.
- Two added shadow-free amber work lights; no post-processing reflection pass, new dynamic shadows, external model downloads or dependencies. Nine instanced art batches / 495 instances; 21 local finish clones. A controlled low-quality relay frame reports 84 draws / 344,250 triangles, compared with the previous Signal frame's 56 / 336,834. The standard-quality browser spot check reports 85 draws / 344,250 triangles with no page or shader errors. These are render counters, not device FPS measurements.
- Inactive, ready, linking, online and cooling relays have readable labels, a progress bar and physical lever position. The percentage and left-to-right progress agree with the HUD. No blinking indicator is necessary to understand the state.
- Desaturated storm sky, cool distance haze and sustained cosmetic rain through the Signal front cycle. Existing weather/lightning/brightness settings still apply.

## Verification

`npm test`: **254/254 passed**, including all 60 Story queues / 12 map transitions, weapon discovery and checkpoint restoration, separate score behavior, Signal relay interruption / all five trial waves, and the v26 detail regressions.

New regression coverage checks single application of height fog to cloned world-surface materials, original material/texture ownership, bounded geometry/lights, relay state/progress/texture updates, path reachability and weather-off behavior.

`npm run check`, `npm run build`, `node tools/verify-package.mjs`: passed. Fifty gameplay source files match their packaged bytes, with existing texture/GLB/license budgets checked. Build retained the existing non-blocking framework sourcemap and route-classification warnings.

`browser-check.cjs` runs the built `dist/client/play/` files in installed Chromium via Playwright and SwiftShader. It injects test controls **only into the intercepted local response**, never into shipped sources. Native clicks, E, Escape and WASD operate the actual game; fixture placement and deterministic simulation steps make the checks repeatable. API requests are intercepted to prevent writes.

Observed:

- Native menu selection reaches the real trial and its three relays.
- E starts linking; Escape freezes it; Resume completes it. B and C link successfully.
- A powered relay interrupts the Warden's slam into recovery. A native shot consumes 30→29 rounds and reduces health 1000→928.37 during recovery.
- The charge lane remains readable against the dark street; native D sidesteps it, preserving 100 health and reaching recovery.
- Portrait and desktop renders retain controls, status and the scene. Weather-off removes particles/rain/flash; reduced-motion media preference defaults lightning off. The native settings controls and stored preference handler are exercised.
- Trial termination leaves the sentinel checkpoint unchanged and makes no score/session POST. This intentionally ended fixture reports 0 kills / 0 completed waves; it is **not** a claim of a human-speed five-wave win. Automated runtime tests separately traverse all five queues.
- Zero page or shader errors in the final packaged browser run. An earlier render exposed duplicated fog shader declarations; the cloning path was corrected and a regression added before these final captures.

Run locally after a build:

```sh
python3 -m http.server 4186 --bind 127.0.0.1 --directory dist/client
LAST_LIGHT_QA_URL=http://127.0.0.1:4186 node design/verification/2026-11-06-signal-visual/browser-check.cjs
```

The script expects the installed `/usr/bin/chromium` and this executor's Playwright path; it writes ignored `output/qa/signal-visual/` evidence. `browser-report.json` contains exact observations. Captures are actual rendered gameplay, not concept images.

## Limits

The selected Signal Nine concept's image content was not exposed by the conversation reader (`library_attachments: []`, partial result). No storage URL or Library identity was guessed, and no previously failed transfer was retried. This implementation follows the confirmed direction A brief; direct pixel comparison is unavailable. The previously supplied lineup and realistic concept remain substantially more detailed than the current character/environment models. This pass does not claim to close that larger art gap.

Hardware-speed FPS, mobile/touch hardware, speaker output and an uninterrupted human balance playthrough are unverified. Software-rendered screenshots show framing and readable states, not proof of real-device performance. No production save data was used in QA.
