**Expanded campaign foundation (not yet playable):** `campaign-v2.js` defines the approved four acts, twelve named chapters and 60 wave queues, including wave 3/4 Hounds and a staggered chapter-number Warden count in wave 5. `campaign-v2-scoring.js` provides separate versioned score validation; `campaign-v2-checkpoints.js` and `campaign-v2-survivor.js` validate chapter-boundary persistence and equipment state, but are not connected to the running game or a Site score session. `campaign-v2-armory.js` describes a pistol/knife start and staged weapons; none of the new weapons or grenades are playable yet. The live build is still the three-chapter season. Nine additional playable maps, actual pickup/fire/grenade systems, checkpoint UI and account-session integration, proper licensed/original weapon art, balancing, end-to-end play, audible output, and direct comparison to the approved UI and enemy references remain unfinished. Do not advertise or deploy this foundation as the requested full campaign. The user approved private staged releases when coherent; coordinate publication with the parent.

**Current staged candidate:** `0.15.4-candidate.1` adds optional windowed arrow-key look and free-cursor controls, game-styled dialogs, less box-like cars, and bounded Shambler clothing variation. It is still the existing three-chapter game. The user subsequently approved a **four-act, twelve-chapter** campaign with five waves per checkpoint, progression, a minimal starting loadout, discoverable firearms and grenades, and HUD/modal concepts. That expansion is **not implemented** in this stage. See `COMPUTER-USE-TESTING.md` for control and verification limits. The approved HUD/modal Library IDs resolved but both supported signed downloads failed in this cloud executor; their pixels were not inspected. Do not claim reference fidelity, actual Computer Use play, normal-speed performance, audible output, or a completed expanded campaign. Coordinate any private preview with the parent through the authorized Site workflow; preserve audience and data.

**Latest cloud candidate:** `0.15.3-candidate.1` improves the Mercer Lab material, initializes the weapon before its first render, and fixes small-landscape notice/countdown overlap. The integrated browser run covers all fifteen queues, both actual chapter buttons, HUD painting and digital audio using injected damage; see `design/verification/2026-11-04-integrated-campaign/README.md`. Normal-speed GPU/device performance, speaker/mobile audio and direct comparison with the approved six-enemy image remain unverified. The visuals are not a finished match. This executor did not publish the candidate; coordinate the existing private Site through the parent’s supported access.

# Last Light cloud continuation

**Current follow-up:** Site v18 loads but the user reports old-looking maps and enemies, cartoonish Hounds, missing sound and mismatched notifications. The candidate has separate playable map prototypes, audio/HUD changes and an iterated lineup pass with a generated Hound hide. Stalkers now enter gradually from wave two; direct comparison with the approved lineup, detailed map fidelity, normal-speed gameplay, balance and audible output remain unresolved. See LIVE-FEEDBACK.md before continuing. Publication descriptions below are historical unless explicitly marked current.

Updated 2026-11-04 after the Mac source/art push was reconciled into an isolated cloud checkout. Coordinate a single active implementation owner; fetch and inspect the remote before editing to preserve later work.

## Repository and starting point

Reuse the existing **private** repository https://github.com/mehul0810/last-light and branch **candidate/0.11-follow-through**. Fetch before editing, inspect local/remote changes, and preserve remote work. The earlier gameplay tag `v0.15.1-candidate.1` points to `3879eb36bda116aa6f733267615addae230c42fc`; later cloud gameplay and handoff commits are on the candidate branch. Fetch its current head before continuing. Main remains `93a104d42fb039646249d38e299193da89e0bf70`; do not merge or force-push.

The Mac source checkout was `/Users/mehulgohil/Documents/Codex/2026-10-15/task-3/last-light`; that path is not portable. Work in the actual authorized cloud checkout. Do not create another game or a duplicate GitHub repository. All runtime game assets/vendor modules and the lockfile are tracked. Three approved chapter concepts travel with the repository under design/. The approved six-enemy lineup image is not tracked; its Library reference and inaccessible-transfer details are in LIVE-FEEDBACK.md.

## Current work and next dependency

`0.15.1-candidate.1` repairs a startup fault in the cinematic opening: native animation functions were invoked with a menu-object receiver, potentially throwing before district loading began. The fix preserves the global receiver, falls back to native controls after an opening-constructor failure and displays actual asset-loading errors. STARTUP-FIX.md records the red/green regression and limits.

**Historical:** The startup fix was subsequently deployed as private Site v18, which the user reported loads. The previous owner-private **Site v17 / 0.15.0-candidate.1** was at https://last-light-zombie-rpg.mehul-gohil0810.chatgpt.site/play/. The v17 canonical Site source was `7d143573542e831409aabbaa1106028ba41c270e`; its separate Mac checkout is not GitHub main. Project ID: `appgprj_6ac92b328c6c819197ecc4107bfd97cd`. Site v16 remains saved for rollback. DEPLOYMENTS.json and SITE-V17-RECEIPT.md preserve version/deployment/hash evidence.

The user now requests that future changes be tested and refined on the assistant’s computer and published to the existing ChatGPT Site before asking for a user test. Preserve its owner-private audience and use the supported Sites workflow. The user approved a specific persistent Site source-write credential in the parent thread; this cloud environment does not have the supported Site source workflow. Do not create or expand other persistent credentials without per-action approval. Coordinate publishing with the parent using supported access. Do not merge, force-push, publish a release, change access, or overwrite work from another active checkout.

## Preserve the game

The current build has three chapters with five waves each, automatic three-second inter-wave countdowns and an explicit prompt before each next chapter; the user now requests twelve chapters across four acts, so expand this only with playable maps and durable checkpoints. Wave five has 1/2/3 staggered Wardens; hounds occur in waves three/four at 2/4, 4/6 and 6/8 by chapter. Other shamblers/runners/armored variants fill 410 total enemies. Preserve the permanent knife and twelve-unit backpack while implementing the newly requested minimal opening loadout, discoverable weapons and grenades. Human NPCs, food and cure objectives were deliberately retired by later user feedback; do not restore earlier requirements accidentally.

Retain the layered opening, existing HUD/controls/settings, local device records and existing owner-private board. V quick-slashes, 3 equips the knife, G throws and E recovers blades. U toggles the desktop HUD cursor while playing; U or a scene click resumes mouse aim. WASD moves, Shift runs, X ducks, Space jumps, R reloads, M opens the map, 1/2 select primary/secondary and 4 accesses the stored shotgun. Art remains modest-poly 3D with original cinematic 2D menu layers; no movie-art or photorealism claim.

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
