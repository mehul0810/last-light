# Last Light cloud continuation

**Current follow-up:** Site v18 was reported to load, but its gameplay did not match the approved maps and lineup. The candidate has an in-progress separate-map pass; the approved lineup and faithful 3D character work remain outstanding. See LIVE-FEEDBACK.md before continuing. Older publication descriptions below are historical.

Updated 2026-11-04 after the Mac source/art push was reconciled into an isolated cloud checkout. Coordinate a single active implementation owner; fetch and inspect the remote before editing to preserve later work.

## Repository and starting point

Reuse the existing **private** repository https://github.com/mehul0810/last-light and branch **candidate/0.11-follow-through**. Fetch before editing, inspect local/remote changes, and preserve remote work. Latest gameplay source/tag: `3879eb36bda116aa6f733267615addae230c42fc` / `v0.15.1-candidate.1`. A later documentation/art handoff commit on that branch contains this file. Main remains `93a104d42fb039646249d38e299193da89e0bf70`; do not merge or force-push.

The Mac source checkout was `/Users/mehulgohil/Documents/Codex/2026-10-15/task-3/last-light`; that path is not portable. Work in the actual authorized cloud checkout. Do not create another game or a duplicate GitHub repository. All runtime game assets/vendor modules and the lockfile are tracked. Approved concepts and original generated PNGs now travel with the repository under design/; local Library/Downloads paths are no longer necessary for those references.

## Current work and next dependency

`0.15.1-candidate.1` repairs a startup fault in the cinematic opening: native animation functions were invoked with a menu-object receiver, potentially throwing before district loading began. The fix preserves the global receiver, falls back to native controls after an opening-constructor failure and displays actual asset-loading errors. STARTUP-FIX.md records the red/green regression and limits.

**The fix is not deployed.** Last verified live build is owner-private **Site v17 / 0.15.0-candidate.1** at https://last-light-zombie-rpg.mehul-gohil0810.chatgpt.site/play/. Canonical Site source is `7d143573542e831409aabbaa1106028ba41c270e`; its separate Mac checkout is not GitHub main. Project ID: `appgprj_6ac92b328c6c819197ecc4107bfd97cd`. Site v16 remains saved for rollback. DEPLOYMENTS.json and SITE-V17-RECEIPT.md preserve version/deployment/hash evidence.

The user now requests that future changes be tested and refined on the assistant’s computer and published to the existing ChatGPT Site before asking for a user test. Preserve its owner-private audience and use the supported Sites workflow. The current source-write credential request still awaits per-action user approval; do not create or expand persistent credentials without that approval. No reusable Site source-write credential was available in this cloud session. Do not merge, force-push, publish a release, change access, or overwrite work from another active checkout.

## Preserve the game

Keep three chapters with five waves each, automatic three-second inter-wave countdowns and an explicit prompt before each next chapter. Wave five has 1/2/3 staggered Wardens; hounds occur in waves three/four at 2/4, 4/6 and 6/8 by chapter. Other shamblers/runners/armored variants fill 410 total enemies. Preserve the permanent knife, weapon/ammunition-only inventory and twelve-unit backpack. Human NPCs, food and cure objectives were deliberately retired by later user feedback; do not restore earlier requirements accidentally.

Retain the layered opening, existing HUD/controls/settings, local device records and existing owner-private board. V quick-slashes, 3 equips the knife, G throws and E recovers blades. WASD moves, Shift runs, X ducks, Space jumps, R reloads, M opens the map, 1/2 select primary/secondary and 4 accesses the stored shotgun. Art remains modest-poly 3D with original cinematic 2D menu layers; no movie-art or photorealism claim.

## Verification and bootstrapping

The unchanged gameplay commit passed **134/134 automated tests**, syntax, production build and package checks on the Mac. These are historical verified results, not cloud execution evidence. Two new tests cover native receiver preservation and a failed menu constructor still reaching the chapter countdown. The final build matched 25 runtime source/build files plus menu/armor and sampled assets. Live v17 had 251 canonical non-HTML files verified exactly; that did not prove browser startup recovery. design/verification-handoff.json records the portable summary.

Use Node **24** (package minimum 22.13.0), the locked npm dependencies and repository scripts. On a clean authorized checkout:

```sh
npm run install:ci
npm test
npm run check
npm run build
node tools/verify-package.mjs
python3 tools/manifest.py --check
```

Inspect the chosen cloud environment's instructions and network policy before installation. The isolated cloud checkout passed the 134-test suite, syntax checks, production build, package verification and manifest verification on Node 24. A clean clone defaults to the portable execution profile; .sites-runtime is intentionally local and ignored. Follow the current environment/Sites skill when a managed profile is required, rather than copying the Mac's settings or installing alternate browser infrastructure. If build inputs change, regenerate BUILD-MANIFEST.json after intentional edits and verify it before commit. Tests use CPU/DOM/audio/network/WebGL adapters; they are not a human playthrough.

The user has explicitly authorized browser testing, superseding the earlier pause. On 2026-11-04, cloud Chromium loaded the local candidate menu, enabled Start Game, opened the chapter briefing and began the wave-one countdown. Software rendering was too slow for a reliable playthrough; the static test server did not support the online API. Actual hosted recovery, normal-speed gameplay, audio, touch, balance and signed-in score sync remain unverified. Repeat appropriate browser and functional checks for future changes, make necessary fixes, then publish when authorized Site source access is available.

Ignored dependencies, dist/public-play copies, runtime databases, caches, deployment archives, raw QA downloads and process state remain local. They are generated or session-specific and must not be blindly committed. Existing source asset licenses/provenance are in ASSET_CREDITS.md, assets/ and design/. Earlier work-stage notes in other documents may say local-only/v16; current state is governed by STARTUP-FIX.md and this handoff.
