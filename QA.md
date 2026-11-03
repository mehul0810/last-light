# 0.15.1-candidate.1 — startup repair, publication blocked

Startup repair **0.15.1-candidate.1** is built and tested locally. Native animation schedulers retain their global receiver; a decorative-menu constructor failure now falls back and continues district loading. New regression reproduced the old `Illegal invocation` before the repair. **134/134 tests, syntax, production build and package checks pass.** Live v17 canonical asset audit passed; browser recovery remains unverified under the QA pause. **Not published:** the current request prohibits new credentials and Sites returned no existing source-write credential, so canonical synchronization/publication is blocked. The live URL still serves v17 / 0.15.0-candidate.1. See [STARTUP-FIX.md](STARTUP-FIX.md) for evidence and exact dependency.

---

# 2026-11-03 — private Site v17 published

Published owner-private as **Site v17 / 0.15.0-candidate.1** at https://last-light-zombie-rpg.mehul-gohil0810.chatgpt.site/play/. Gameplay commit/tag `3abf18f71f50be3dc625504c366481798780f78f` / `v0.15.0-candidate.1`; canonical source `7d143573542e831409aabbaa1106028ba41c270e`. Native deployment succeeded. Post-publication read-back confirmed exact saved source, unchanged owner-only policy revision 1, zero external visitors and retained v16 rollback. Both checkouts passed 132 tests, syntax and builds. Live service checks verified 43 exact files plus canonical HTML with all source retained and one insertion; release/season match, anonymous game and identity-free player API both return 401. Browser/WebGL/audio/touch/FPS, human balance and fresh signed-in score sync remain unverified. [SITE-V17-RECEIPT.md](SITE-V17-RECEIPT.md) records exact IDs, hashes and limits. This receipt was committed after packaging; the deployed source remains immutable. Earlier local-only/hold notes below describe the implementation stage, superseded by this publication receipt.

---

# Last Light review evidence

## 0.12.0-candidate.2 — AI, Patient Zero and HUD (2 November 2026)

Published as private **Site v13**, native deployment succeeded. Source/tag `0b79932` / `v0.12.0-candidate.2`; saved Site source `56d5863cbb37411bb655afc7b920e65e3c40b65a`. Saved provenance and owner-only policy revision 1/zero external visitors were read back. Site v12 remains saved and was verified for rollback. This is a later documentation receipt, outside the deployed artifact.

- **66 tests pass**. Sixteen new cases verify intelligence-stage changes, opposite flank approaches and near-target closing, blocked-lane fallback, last-known-only hidden pursuit, visible lead capped to 1.2 m, deterministic local search, actual shared sightings without hidden tracking, and unique first boss in wave five.
- Boss fixtures verify harmless telegraph, committed heading/sidestep, one contact per dash, recovery, collision stopping, no charge without sight/route, readable enraged windup, real-geometry door blocking, 1,150 HP, scaled upper-body firearm hits and resistance to stagger. Closed-door damage remains blocked. The same 100-enemy full-wave source fixture reaches victory using injected damage; it does not establish human difficulty/ammunition balance.
- HUD binding cases exercise the actual on-screen throw handler, belt count, disabled/readiness state, E hint, kill tally and boss phase/health visibility. Static/generated control IDs resolve. Actual browser/CSS layout is not evaluated by the DOM adapter.
- A shared procedural material map and three garment batches remain bounded, including 24 ordinary enemies + Patient Zero without overflow. Actual district headroom admits a regular body and rejects the larger boss at a raised ladder. The boss has a separate clearance grid, updated on door state changes. No GPU FPS claim is made.
- Syntax, production Vinext/Worker build and **18** source/build byte matches pass; existing framework source-map/native-config warnings remain. Existing firing, knife, inventory, movement, cover, wave gates and scoring regressions pass. Scoring uses zombie-rush-v2 to retain previous-difficulty records separately, without database migration/deletion.
- Offline CPU character study was regenerated and inspected with actual licensed skinned geometry and original boss/decay additions. It does not render PBR surface maps like WebGL and is not a browser screenshot or gameplay capture. Retained mobile-model quality limits remain.

No browser or desktop input was used. Browser QA remains paused. Actual movie-like appearance has not been established; HUD readability/layout, charge/AI fairness, encounter/ammunition balance, physical mobile input and GPU pacing need the user's playtest. Both source checkouts passed 66 tests, syntax and production builds; all 296 tracked files matched before packaging. Final built loopback HTTP checks returned exact source bytes for all 18 shipped files (200) and rejected the unauthenticated profile API request (401). The owned server was stopped. Exact native IDs/hashes are in DEPLOYMENTS.json; no production profile/score fixtures were created.

## 0.12.0-candidate.1 — Zombie Rush (2 November 2026)

Published as private **Site v12**, native deployment succeeded. Source/tag `1492e4b` / `v0.12.0-candidate.1`; saved Site source `9a49bd56979965f864729ff8b56f3cead0efc900`. Exact provenance and owner-only policy revision 1 (zero external visitors) were read back. Site v11 remains saved and was verified for rollback. This receipt is a later documentation commit, outside the deployed artifact.

- 50 current tests pass, including exact five-wave composition (100 total), active desktop/touch caps, deterministic order, failed-spawn preservation, duplicate-kill protection, one-shot rewards and gated victory in actual source. These use controlled/injected damage and state, not normal-input progression.
- V quick knife, instant 3 equip, contact timing/damage, hit/miss/low-stamina feedback, wall/door occlusion, reload interruption without ammunition gain, throwing and direct belt recovery pass. Keyboard and touch handlers pass; the knife cannot be dropped/stowed. Living NPC count is zero; all world interactions are doors or permitted weapon-related items.
- Weapon-only backpack transactions, health-damage bites, committed dodge windows, gun reload/hits, pursuit/door breaking, hatches/braces, faster movement and motion-off behavior pass. The prior rescue/infection/cure/repair/food scenarios are deliberately retired with those requested mode changes.
- New zombie-rush-v1 scoring isolates old runs without schema/data deletion; pure validation tests enforce wave kill totals and full 100-kill victory. Existing profiles/authentication routes remain. Hosted authenticated sync is not freshly verified.
- Syntax, production Vinext/Worker build and 17 deployed source/metadata byte matches pass; existing framework source-map/native-config warnings remain. Static HUD/control ID checks pass and removed cure/heal/patient controls are absent.
- An actual licensed rig + original decay/garment CPU sheet was generated and inspected: pale facial shapes, eye sockets, mouth/teeth, three different body/attack poses. This is offline geometry/texture projection, not WebGL rendering, gameplay capture or GPU profiling. Original garments remain three bounded batches with no overflow at 25 live enemies; the new wave cap is lower.

No browser or desktop input was used. Last Light browser QA remains paused. Actual knife feel, combat difficulty, spawn fairness, HUD/mobile layout, lighting/material appearance, GPU frame pacing and physical-device play remain human verification dependencies. The user is the playtester. Prior screenshots/FPS/normal-input completion are historical and do not qualify this redesign. Final built loopback HTTP checks passed for game/modules/CSS/release (200, exact source bytes), the retired infection module (404) and unauthenticated profile/run APIs (401). Both source checkouts passed 50 tests, syntax and production builds; all 293 tracked files matched before packaging and all 17 final served modules/metadata matched source bytes. The owned HTTP server was stopped. Exact native IDs and both archive hashes are in DEPLOYMENTS.json. No production profile/score fixtures were created.

## 0.11.0-candidate.4 — running and presentation checks (2 November 2026)

Published as private **Site v11** at https://last-light-zombie-rpg.mehul-gohil0810.chatgpt.site/play/. GitHub source/tag: `6e65510` / `v0.11.0-candidate.4`; canonical Site source: `9b0c4339458f269e13be53d9ed794bb3441dd4bb`. Native deployment succeeded and the saved source/version plus owner-only policy revision 1 (zero external visitors) were read back. Prior Site v10 remains saved and was verified as the rollback. This receipt is a later documentation commit outside the deployed artifact.

- **63 tests pass**, including 11 new movement/scene regressions. Actual-source fixtures cover about 6.83 metres travelled during the first second of running, immediate shot/ammo consumption with Shift held, touch full-stick running and touch-fire interruption, door blocking without phantom footsteps/drain, diagonal speed limits, analogue scaling, no stop/turn drift, approximately 6.25-second sprint budget, exhaustion/recovery hysteresis and fixed FOV/zero lean with Camera motion disabled. Aim still settles to 54°. Existing five-round, inventory, 15-second infection/cure, human/dog conversion, hiding/pursuit and melee/throwing knife regressions pass.
- Syntax checks and the production Vinext/Worker build pass. **17 files** are compared byte-for-byte between source and built /play/. The real-assets Node harness substitutes DOM, audio, network, texture decoding and WebGL; these are simulation/geometry checks, not normal-input browser gameplay.
- Scene checks establish that the sky texture is assigned to the background; street accents remain three instanced batches with 600 triangles, 24 wet patches and six low amber markers. District dynamic light count stays seven; repeated updates do not grow geometry/object counts. This is a structural performance bound, not a GPU FPS measurement or a visual assessment.
- Last Light browser control remains paused. No browser/desktop input was used. Actual WebGL appearance, frame pacing, sprint/aim comfort, cross-round difficulty, mobile layout and physical-device play remain unverified. The precise dependency is a later authorized supported Last Light playtest with relative mouse look. Historical captures/metrics below remain scoped to their older releases.

Source preparation starts at `f13af0c`. Both GitHub and Site source checkouts passed 63 tests, syntax and production builds; all 295 tracked files matched before packaging. Fresh final built loopback HTTP checks passed for root/game/HUD/CSS/modules/release (200, candidate.4, exact served source bytes) and unauthenticated profile API (401). The owned server was stopped. DEPLOYMENTS.json records exact deployment/version IDs and both archive hashes. Logs are in ignored `output/qa/pace-*` files. No production profile/score fixtures were created.

## Earlier private test build — 2 November 2026

Release **0.11.0-candidate.3**, GitHub source/tag `7edc98b` / `v0.11.0-candidate.3`, is published as private **Site v10** at https://last-light-zombie-rpg.mehul-gohil0810.chatgpt.site/play/. The native deployment succeeded; saved source `4fb75ebe2b53edda65ea857c09545195aa04f199` and owner-only access (policy revision 1, zero external visitors) were read back. Prior v9 is retained for rollback. Exact deployment IDs and both archive hashes are in DEPLOYMENTS.json. This receipt was committed after packaging.

- Both GitHub and Site checkouts passed **52 tests** and the production Vinext/Worker build. Syntax checks passed. These include actual-source simulation/model/combat checks; the integration harness substitutes browser rendering/input services and is not a browser playtest.
- All 291 tracked source files matched across checkouts before packaging; 14 built gameplay files matched source bytes. A fresh built Worker served root, `/play/`, gameplay modules and candidate.3 release metadata with HTTP 200; `/api/player` returned 401 without identity. Served JS bytes were compared with source. The owned server was stopped after verification.
- The candidate includes the previous follow-through and zombie combat/presentation work, with gameplay byte-identical to candidate.2 `f013807`; this publication pass adds Next.js 16.4.1 and release metadata. GitHub main and the independent Dependabot branch were preserved. Current dependency-review limits are in DEPENDENCY-REVIEW.md.
- No browser or desktop input was used. Last Light browser QA remains paused. Actual WebGL appearance, pointer capture, combat feel, GPU frame pacing, touch layout and a fresh complete normal-input chapter run remain unverified. A later visual pass requires the user to resume the supported Last Light browser workflow with working relative mouse look. Hosted signed-in cross-device persistence remains unverified. Historical FPS, mobile and playthrough evidence below applies only to its stated older release.

Logs are in the ignored `output/qa/november-preview-{tests,check,prepare,build,worker}.txt` and `november-preview-http.json`. See CANDIDATE.md for the combat and reference-evidence boundaries. No production profile or score fixture was created.

## Chapter 1 review — 14 October 2026

## Environment and method

MacBook Pro, Apple M1 Max, 32 GB memory. Isolated Playwright-controlled Chrome session, reported user agent HeadlessChrome 155.0.0.0, viewport 1440 × 900. Standard render quality and Standard textures for the chapter playthrough. All game assets served over loopback; existing user tabs were not operated. No teleport, invulnerability, forced progression, inventory injection or enemy-state mutation was used. Automation used actual keyboard, mouse and visible UI interactions; read-only diagnostics supplied position, health, enemy state and frame timing.

## Observed passes

- Exact R5 ZIP SHA-256 verified, safe archive extraction, all 207 baseline manifest entries matched. Baseline remains the initial Git commit.
- The final repository checkout was replayed after the quest-priority fix with assertions at every stage, using the Hardened upgrade through the visible UI. It reached round 5 victory with three kills, 19 health, an empty backpack and no console errors; rolling FPS was 60.00 over 600 recent frames.
- Required local models and textures loaded. Low, High and Standard selected through the settings UI and reloaded successfully; each reported its intended tier, 59 compatible texture signatures, four duplicate texture releases, and no final-page console errors. Standard was restored.
- WASD walking and arrow-key camera turning worked. The player moved from the start through clinic and market doorways and into the watch post and radio yard. A diagonal shortcut met the market doorway jamb and stopped; routing through the opening worked.
- All five journey rounds completed through held E interactions: clinic fuse, market battery, watch-post frequency, 35-second radio defence and river-gate extraction. Victory reported four infected eliminated, survivor level 3 and 1m 50s simulation time. No victory could occur before the required sequence in the chapter logic tests.
- During the radio defence, actual rifle aim/fire and reload inputs killed four infected. Enemy pursuit, walk, attack, damage and death states were observed. An unattended earlier run died at zero health during defence; a fresh run reset chapter and inventory state.
- A medical kit was used during combat. Food subsequently restored health from 66 to 91 and left the backpack empty after both consumables were used.
- Rifle pickup entered storage at 8/12 load. Equipping it moved the weapon to primary and reduced storage to 3/12, while secondary and tertiary remained intact. Food was dropped, then gathered again; it re-entered storage as a new item.
- A backpack at 8/12 rejected the five-unit shotgun. Using an ammunition bundle reduced storage to 6/12; the same world shotgun remained available, could then be gathered, and equipped primary. Pure logic tests additionally cover primary replacement, stowing, invalid categories, duplicate weapons, full-pack failure and exact consumable weight changes.
- Shotgun firing consumed two shells and per-shell reload restored 4/18 to 6/16. Pistol firing/reload restored 1/36 to 2/35. Right-click aim views and hip views were captured. The initially pale shotgun stock was revised with original runtime wood and steel maps and re-rendered.
- Crowbar contact killed one approaching zombie in a separate run, with health 83 and stamina about 65 afterward. A swing outside range consumed stamina but did not damage the distant enemy.
- Two aimed pistol shots toward an occluded zombie behind the solid garage wall left its health at 105. Diagnostics confirmed the target was occluded.
- A simulated window blur during held movement paused the run and cleared input. This was an intentional focus-loss test in the isolated page, not an interruption caused by the user's browser activity.
- Empty equipped slots were tested: stowed pistol/crowbar left safe empty hands; fire/reload consumed nothing, and equipping the stored crowbar restored its active slot.
- The final route check exposed nearby supply pickups taking priority over quest interactions. Available quest interactions now take precedence within reach and line of sight.
- The victory screen's restart button returned to a fresh run. Pause/notes keep the simulation stopped; closing notes resumes gameplay. Texture selection explicitly applies on the next reload and ends the current run.

## Performance observations

Rolling frame-time averages during movement and the active defence were approximately **58.9–60.0 FPS** on this Mac/session. One 600-frame sample reported 16.5–16.8 ms frame intervals. The opening street reported about 589k rendered triangles and 137 draw calls; an interior view reported about 396k triangles and 49 calls. These are browser-frame and Three.js counters, not GPU profiling or a supported-device guarantee. Headless browser scheduling and this strong GPU limit generalization; mobile, integrated GPUs and prolonged high-tier play need separate measurements.

## Visual assessment and limits

The revision preserves real textured facades, asphalt, rigged hands and the licensed zombie, then adds cool dusk atmosphere, warm flickering emergency fires, original signs, modest masonry debris, ration/ammunition dressing, star muzzle flashes and richer impacts. It keeps an urban zombie evacuation journey rather than the reference's fantasy arena.

The retained zombie is an older mobile character with one base appearance. Reload gestures remain abbreviated; there is no articulated magazine/shell handling mechanism. Shotgun geometry remains visibly low-poly despite its improved material pass. Sky and fires are authored gradients/sprites, with no volumetric smoke or full weather system. Mara is represented through story messages and the evacuation objective, not a voiced companion or cinematic NPC. No persistent saves or Chapter 2 content are included. These are review-build limits, not hidden production-quality claims.

Screenshots are supplied separately from source in the task's `output/playwright` folder: baseline and revised street, backpack/equipment, full-pack rejection/recovery, rifle/shotgun/melee views, occlusion test, death and Chapter 1 completion. Browser console and action evidence remain in the local QA transcript. CI is not configured; this review uses local automated source/content checks and real browser play QA.

## Release 0.7.0 online verification

- Eight automated gameplay/scoring tests pass, including invalid score bounds, elapsed-time checks and markup-safe Unicode names.
- Local Vinext/D1 API integration: unauthenticated/spoofed-header requests rejected; profile create/rename/delete; origin rejection; missing/not-owned run rejection; server scoring; repeated result returns the original score; leaderboard updates and profile deletion removes scores. Disposable local fixtures only. Local auth simulator has one fixed account; two real hosted accounts/devices have not been exercised.
- Isolated Chrome UI: profile created through real form, leaderboard/scoring instructions displayed, game started with online registration. No production test score seeded.
- This supplements the full five-round desktop game and combat QA above. Mobile remains unverified. Client-reported play results are a casual leaderboard, not strong anti-cheat.

- A real local game-over automatically saved a run and displayed it in the leaderboard. Closing the profile dialog restored the game-over/restart controls.
- Published Site v3 / release 0.7.0: actual hosted HTML, 59 texture signatures and 3D assets loaded through supported service access in the isolated browser. Movement changed z −27 → −22.125, one shot reduced pistol ammo 2 → 1, Escape paused. Service-access relay deliberately supports read-only requests and supplies no visitor identity; its two POST errors (Cloudflare challenge and ranked registration) are relay limitations, not a hosted authenticated-session test. Live multi-device sign-in/score sync and mobile remain unverified.
- Access policy remains revision 1, owner only, no external visitors. Saved Site versions 1 and 2 remain available for rollback. DEPLOYMENTS.json maps release tag, GitHub source commit, Site source commit and saved version/deployment IDs.

## Release 0.7.1

Updated framework and security dependencies, removed unused template packages, and retested all eight tests, syntax checks, production build and local authenticated profile/scoring API integration. No database schema or scoring-season change. Remaining transitive dependency alerts are recorded in DEPENDENCY-REVIEW.md.

Release 0.7.1 was deployed as private Site v4. Live menu and release.json both report 0.7.1, the actual district assets load, and the deployed profile API returns 401 without visitor identity. Owner-only policy remains revision 1; Site versions 1–4 are retained. Multi-device authenticated hosted sync and mobile remain unverified. Screenshots: published-0.7.1-menu.png, online-profile.png, online-run-saved.png, online-leaderboard.png in the separate output/playwright evidence directory.

## 0.7.2 preparation / extended persistence and mobile QA

- Two separately launched isolated Chrome sessions (A and B), both using the supported loopback `local_seedy` sign-in simulator, saw the same synthetic profile and best score. A was closed before B verified the result; B reload and a full local server restart retained it. A subsequent lower score left the best score at 100. This proves local D1 persistence across browser sessions/process restart; it does not prove hosted identity/D1 integration or physical cross-device sync.
- Synthetic fixture was created only after confirming the local account had no profile. Normal UI profile deletion removed both finished synthetic results and all abandoned synthetic runs; GET then returned no profile, zero runs and no fixture leaderboard entry. No production records were created or deleted.
- Prototype scoring limit was demonstrated through normal local APIs: a client-reported one-kill result with zero elapsed gameplay was accepted for 100 points. Raw `score` is calculated server-side, but gameplay metrics are not authoritative. Scores must not be represented as verified competitive results.
- Emulated mobile 390×844 with touch enabled: menu, leaderboard and HUD render. A profile panel overflow/margin bug was fixed: x=20, width=350, right=370 in a 390px viewport. Touch FIRE reduced pistol ammo 2→1; touch pause opened the dialog. Full real-device/mobile gameplay, GPU performance and thermal behavior are still unverified.
- Eight automated tests, syntax checks and production build passed for 0.7.2. Source changes are the dialog width constraint and explicit UNVERIFIED SCORES label/disclosure; no schema or scoring-season change.
- Hosted session verification requires an automation-accessible owner ChatGPT sign-in session. Available browser controls create isolated Chrome contexts; supported service-access tokens carry no visitor identity. No credentials or access settings were created/changed in this follow-up.
- 0.7.2 publication completed as private Site v5 after clarification permitted standard temporary project-scoped source authorization. Native deployment succeeded and the saved source commit/version were verified; access policy remains revision 1, owner only, zero external visitors. Versions 1–5 remain saved. No persistent account/API/OAuth access or security-setting expansion occurred. Hosted signed-in persistence remains owner-session dependent.

Evidence in output/playwright: persistence-session-a.png, persistence-session-b.png, persistence-after-server-restart.png, mobile-390-menu.png, mobile-390-profile.png, mobile-390-hud.png, mobile-390-profile-fixed.png, mobile-390-pause-fixed.png, hosted-sign-in-required.png.

## Release 0.8.0 — task and interaction revision

- Reference: the supplied 15.76-second, 3192×1896 menu video was inspected locally. Its left-aligned title/stacked actions and immersive environment inform the new opening; no reference pixels/assets are distributed.
- Isolated Chrome at 1280×720, Standard quality/textures, actual keys/mouse and read-only diagnostics. Default rifle 30/90, revolver 6/60, shotgun 30/60, crowbar and stored shotgun observed without world weapon pickup.
- Tap-E ammo pickup changed backpack load 8→10 and removed the world item after its pickup animation. No held interaction input.
- Closed clinic door blocked traversal; tapping E opened it and allowed entrance. Clinic, market and watch repairs each advanced exactly one stage with a single E tap; completed clinic marker became green on the map.
- A rifle shot produced a 35m hearing event; five previously idle infected changed to investigate and moved, including occluded enemies. Sound was muted, confirming hearing is independent of audio playback.
- Two real radio-defence runs reached stage 5; one died before extraction with seven kills, and another with eight. Route scripts initially met the visible courtyard fence/road barrier, then passed through their openings. Failed runs were not used as victory evidence.
- Ten gameplay/scoring/inventory tests and syntax checks pass. Starter kit test verifies all four types with primary already equipped.
- Online regression through supported local mock sign-in: profile creation, run registration, score save, idempotent finish, leaderboard count and profile/score deletion passed. Disposable fixture removed. No production records changed. A hot-reload-only Vinext async-context stack overflow appeared after repeated preparation copies; clean preview restart restored 401 without identity and working authenticated APIs. Production packaging uses a fresh build.
- Hosted authenticated cross-device persistence and full physical mobile gameplay remain unverified. Scoring remains explicitly client-reported/prototype.

- Final successful real-input run: all five tasks completed, victory=true/complete=true, five kills, 160 surviving health after normal Hardened upgrades, 1m35s simulation time, rolling 60.00 FPS in this isolated Mac browser. No teleport, progression, inventory or enemy-state injection. Screenshot v08-chapter-complete.png.
- Final source weapon checks: rifle single fire 30→29→30, revolver 6→5→6 and shotgun 30→29→30, with one reserve round consumed by each reload. New beveled revolver and visible shotgun drum captured.
- Emulated touch 390×844: title and briefing map render within viewport, map panel x=20/width=350, close works after scroll, touch rifle fire 30→29 and pause work. This is viewport/input emulation, not physical-device performance qualification.
- Final dropped-primary test found a capacity error when recovering a weapon into an empty slot. Fixed by equipping the world pickup directly; regression test covers unchanged backpack weight and occupied-slot rejection.
- Fixed empty-slot recovery passed real UI retest: dropped rifle left primary empty, one E tap started one pickup animation, after 350ms primary was rifle again and animation count zero; backpack remained 8/12.
- Production build passed. Private deployment succeeded as saved Site v6; exact Site source db6812031290e8e969d51a543a5e655a515738f3 verified. Audience remains policy revision 1 with zero external viewers. Existing saved versions retained.

## 0.9.0 outbreak checks

Node 24 logic suite: 13 passing checks, including 15-second boundaries, serum rescue before the deadline and immediate player conversion. Syntax checks and Vinext production build passed. Browser gameplay and touch emulation were unavailable to this executor because computer-use access to Brave was denied; no physical-device claim is made. The profile/leaderboard schema and scoring season were not changed.

## 0.9.1 propagation check

The target-selection test confirms an infected attacker chooses an unbitten lab neighbor, then an animal after that neighbor is bitten, and both conversions obey 15-second timing. Arc loaded local assets and started the chapter with 14 crowd actors and eight infected; it kept the tab hidden while DevTools was open, so visual playthrough and touch emulation remain unverified.


## Release 0.10.0 — recovery and non-browser verification (15 October 2026)

The fresh Mac task had working exec/filesystem tools. The clean v0.9.1 checkout at `9e3cfc2` was cloned into the writable recovery task; the older checkout was left unchanged. GitHub origin was fetched and still matched that base. The Site source was separately opened at `cd9606c6db67ec399f1f84feccc05f574855d54f`; Site v8 was confirmed owner-private, policy revision 1, zero external visitors. No repository AGENTS.md or repository .agents/skills instructions were found. Node 24.18.0 was used explicitly because the default shell node is 16.15.1.

### Passing evidence

- 33 tests: the prior 14 tests plus four movement/perception/navigation tests, fourteen runtime integration scenarios and a repeat-treatment rescue regression. The runtime fixture loads the actual GLB scene geometry, skeletons and animations, builds the actual district, executes production game.js, and substitutes only DOM, audio, texture decoding, network and WebGL. Fixture positions/state isolate scenarios; these are not claimed as normal-input browser playthroughs.
- All fourteen civilians moved away from the outbreak, navigated through actual doorways, occupied distinct hiding positions in all four buildings, and closed the doors after a 62-second simulated evacuation. No pair overlapped within 0.4 m; fewer than 200 path searches were needed. Discovered civilians exited and selected another shelter.
- Closed doors prevented selection and bites. A pursuer that saw its target before the door shut broke the door, entered and bit the target. Pursuit expired at the last seen location when visibility and hearing ended.
- Movement fixtures verified physical low-barrier clearance, landing, full-wall blocking, no double jump and headroom-aware ducking/standing. Actual keyboard and touch handlers dispatched jump, duck and throw; touch PACK opened the backpack; focus loss paused and stopped simulation.
- Melee/throwing knives damaged actual enemy instances. A knife thrown point-blank at a closed door did not tunnel through. A thrown knife consumed one belt blade, produced a recoverable world blade, entered the limited backpack and restored exactly one belt blade when used. Wall-blocked melee did no damage.
- A patient could not be cured through a closed door. Serum at 14.99 seconds stopped conversion; exact 15-second boundaries are covered in the outbreak tests. Player conversion ended the run. Infected dogs became quadruped enemies, and conversion happened only once.
- All four refuge hatches blocked a standing body and admitted the ducking body while their main door stayed shut. Bracing consumed stamina only once, added three seconds of resistance and was removed on opening. A missed knife emitted its distraction at the impact, not at the player. Repeated treatment counted one unique rescue.
- Actual mission interaction dispatch progressed clinic, market, watch receiver, transmitter and extraction; the existing chapter test verifies the 35-second holdout and gated completion.
- Syntax checks and production Vinext/Worker build passed. Build emitted existing framework source-map/dynamic-import/native-config warnings; no build errors.
- Package verification compares eleven deployed gameplay files byte-for-byte against source, including the two new modules and release metadata. New touch/HUD elements are checked.
- Built Worker HTTP smoke: `/play/`, game.js, characters.js, survival-sim.js and release.json returned 200; release reported 0.10.0; `/api/player` returned 401 without identity. No production profile/score data was changed.
- CPU-rendered character sheet and three-second motion fixture generated from the actual procedural geometry and joint poses. These show proportions/pose variation only. Evidence is in the recovery checkout's ignored output/qa folder (final tests/check/build logs, HTTP results, characters.png and character-motion.mp4).

### Limits and next visual check

No browser was opened or controlled, and no Brave or alternate automation path was used. Actual WebGL visual quality, pointer capture, melee timing/feel, GPU frame pacing, the mobile layout and a fresh full normal-input survival playthrough remain unverified. A later visual pass needs the user to resume the approved isolated browser workflow, then play a flight/doorway/hiding/pursuit/cure encounter, the full five-round route, and touch controls. CPU simulation or geometry previews cannot establish those results. The older FPS/playthrough evidence above belongs to its stated releases and is not transferred to 0.10.0. Hosted signed-in cross-device persistence remains unverified as before.


0.10.0 publication receipt: native owner-private deployment succeeded as **Site v9**, deployment `appgdep_6ad06e67eec48191bd132122f7dbf2cc`. Saved source `93a4d05d065175211b8ec3389bc0b133ecb39715` matches GitHub gameplay/tag commit `6211d3d22d24c52d0c11274cfa6c52b828dbbe32` across all 283 tracked files. Policy revision remains 1, only the owner is allowed, zero external visitors; v8 is the rollback version. The gameplay commit is immutable; this receipt is a later documentation commit.

One local Worker hot reload after rebuilding dist temporarily redirected `/play/` to a 404. Stopping that owned process and launching the final built Worker afresh restored all HTTP checks, including exact served-source comparisons. The smoke server was stopped after verification. No browser control was used. GitHub's push response reported three existing dependency alerts (one high, two moderate); dependency versions were unchanged in this gameplay pass and those alerts were not re-audited or claimed fixed.

The recommendations were applied to the connected evacuation/shelter/pursuit/cure/combat core. The established five chapter objectives remain; randomized blocked-route variants and civilian escort/follow missions were not added in this pass.


# 0.13.0-candidate.1 — sculpted infected and interface overhaul

Prepared from clean candidate `c204cc5` in `/Users/mehulgohil/Documents/Codex/2026-10-15/task-3/last-light`. Reuses the existing private repository, `candidate/0.11-follow-through` and existing owner-private Site; no main merge. Site v13 remains the intended rollback. Browser/desktop automation remains paused. No applicable repository AGENTS.md/.agents skill instructions were present.

- Replaced the mobile zombie body and primitive clothing/face overlays with Pixelhouse's fully rigged, textured zombie anatomy: recessed eyes, a damaged mouth, sculpted hands and torn clothing. High has the supplied 2K albedo/normal maps; standard uses 1K maps and low 512px. Identical vertex records are welded to 2,169 vertices / 3,574 triangles. One skin material per humanoid; geometry/maps remain shared. Removed all three garment draw batches. GPU frame pacing is unmeasured; no photorealism or movie-production equivalence is claimed.
- Converted the credited CC BY 3.0 FBX offline with ufbx and adapted all 17 existing Rosswet clips onto the new skeleton. Corrected source-axis orientation, FBX/glTF V-coordinate convention, hip displacement, grounded locomotion and corpse settling; retained windup/contact timing, bite dodge windows and existing combat logic. The conversion scripts and source attribution are reviewable. Fonts are bundled under OFL with notices. No new runtime dependencies or external font requests.
- Rebuilt the opening as a condensed two-line title, transmission/briefing information, prominent start action, numbered navigation, concise run facts and a live Patient Zero showcase. Two non-shadowed showcase lights and its separate mixer exist only in the menu and are removed before a run; it is never counted as a wave enemy or kill.
- Replaced accumulated HUD overrides with one responsive stylesheet: condensed wave/health/ammo numerals, restrained chart lines, corner-anchored vitals/ammunition, four silhouette weapon buttons with selected/ownership state, smaller utility guidance, consistent boss/target feedback and map. Persistent G throwing action/count and V/3 knife guidance remain. Touch retains direct fire/melee/throw controls, reserved control space and safe-area rules.
- Added native dialog semantics and inert background controls; menu/dialog Tab and Space no longer get swallowed by gameplay bindings. Reduced-motion support remains and disables idle menu motion. Actual browser focus traversal/layout and mobile physical-device use still need the user's review.
- Five-wave compositions, progressively smarter pursuit, Patient Zero charge, 100-total progression, 12-unit pack, weapon-only pickups, knife controls, movement speed, scoring season/data and private access remain unchanged.

## Verification

74 tests pass: the prior 66 scenarios retained, four obsolete primitive-render assertions revised for actual shared skins/materials and eight new presentation/asset/UI cases. Tests execute production gameplay and real GLB geometry with DOM/audio/network/WebGL adapters. They include all five waves/100 enemies, knife/gun hits and occlusion, boss charge timing/collision, feet/height across idle/walk/run, grounded death pose, retained strike contact, local texture tier resolution, exact V flip, menu actor/light teardown, weapon hotbar dispatch/ownership, native menu keys and dialog background state. They are not a human playthrough.

Offline CPU textured-geometry sheet and 24 pose samples were generated and inspected in `output/qa/zombie-study/`. The study uses actual skinned vertices, UVs and albedo with simple CPU lighting. It does not evaluate WebGL normal maps, actual scene lighting, screen layout or GPU performance. Current source/rendering is reviewable; browser visuals, HUD overlap/feel, physical mobile and fresh signed-in persistence remain unverified under the existing hold. No browser/desktop inputs or production profile data were used.

Final verification for 0.13.0-candidate.1: 74/74 tests, syntax checks, 290 parsed CSS rules and the production Vinext/Worker build passed. Eighteen source/build runtime files and six sampled new assets matched; loopback HTTP verified 28 game/model/map/font files byte-for-byte, /play/ returned 200 and unauthenticated /api/player returned 401. The local build emitted the existing framework sourcemap/route-classification warnings without errors. Browser visual/play-feel QA remained paused.


Published owner-private as Site v14: https://last-light-zombie-rpg.mehul-gohil0810.chatgpt.site/play/. Source/tag `61dc268611fc8be49c02c32206817c04ac8105eb` / `v0.13.0-candidate.1`; canonical Site source `94d2b6562bdf9d1d0a99d8c9c20c45d8977ffdff`. Native deployment `appgdep_6ae8aaaa1a4c81918904e80d2d936ecb` succeeded; owner-only revision 1 policy and zero external visitors read back; Site v13 rollback retained. All 315 tracked files matched before packaging. The later receipt is outside the immutable tagged/deployed source.


# 0.13.0-candidate.2 — reference-informed atmosphere and infected variation

Continues clean `4ba8dd6` on the same private candidate branch. User-supplied House of the Dead: Remake, Undead Nightmare and State of Decay 2 references were reviewed through accessible official publisher/store stills; the three IGN fetches failed and trailer sampling produced no frames. No footage was watched and no browser/desktop input was used. [REFERENCE-REVIEW.md](REFERENCE-REVIEW.md) records exact sources, inspected material, translation and limitations. Site v14 is the intended rollback.

- Added original, cached weighted mesh variants over the credited sculpted zombie: slim runner chest, heavier brute/boss torso, asymmetrical boss arm volume and three subtle shambler head widths. Six geometry variants maximum, shared albedo/normal maps, same 3,574 triangles per skin, one material and no accessory draw batches. UV seams are smoothed without merging intentional source hard normals. Head hit-volume fitting follows the final geometry.
- Changed the district to cooler blue-gray fill/key light, a more subdued sky and warm light pools at existing street fixtures. Seven practical/fire lights remain, with no new gameplay shadow/light count. Added single-pass height-dependent haze: absent close to the camera, gradually thicker over distant pavement and lighter around faces. First-person weapons are excluded. No new render targets, compositing passes or motion blur.
- Added an adjustable 0.75–1.5 scene-brightness control. Added 64 small original curb weed tufts and 20 curled paper scraps in two opaque instanced batches. The atmosphere now uses five batches / 1,152 triangles; no route/door collision, spawn, wave, attack, inventory, scoring or movement behavior changed.
- The v14 title-screen/HUD overhaul and persistent G/V/3 knife guidance remain. Browser visual/play-feel QA remains paused. The reference images are evidence only in ignored output and are excluded from source/package assets.

78 tests pass, including four new haze/depth/geometry-cache/lighting/brightness cases, all retained five-wave/AI/knife/boss regressions and grounded new-mesh pose checks. The CPU textured-geometry sheet and 24 pose samples were regenerated and inspected. Shader source integration is checked against vendored Three.js templates, including instancing and skinned transformed positions; this is not a GPU shader compilation or appearance test. Actual WebGL lighting/normal maps/haze, HUD layout/contrast, frame pacing and physical mobile still require the user's playtest. No AAA/photorealistic or reference-game-fidelity claim is made.

Final 0.13.0-candidate.2 checks: 78/78 tests and syntax passed; production Vinext/Worker build passed with the existing framework warnings. Nineteen runtime files plus six sampled new assets matched source/build bytes. The built loopback Worker served 29 runtime/model/texture/font files with exact source bytes, /play/ returned 200 and unauthenticated /api/player returned 401. No browser or production profiles were used.


Published owner-private as Site v15: https://last-light-zombie-rpg.mehul-gohil0810.chatgpt.site/play/. Source/tag `6eb3155cb0400dba1f8740a9d813d8bb57e6c097` / `v0.13.0-candidate.2`; canonical Site source `d000f2711b82d817525ac592c843ae61c9b6ce93`. Native deployment `appgdep_6ae8ae5eb3408191bd25206635b7dab7` succeeded; exact saved source and owner-only policy revision 1 / zero external visitors read back. Site v14 is retained for rollback. Both checkouts passed 78 tests, syntax, build and package comparisons; all 318 tracked files matched before packaging. The owned HTTP server and reference media-sampling process were stopped. No browser, desktop input, public access change or main merge occurred. This later receipt remains outside the immutable tagged/deployed source.


# 0.14.0-candidate.1 — three chapters and game instruments

Prepared from clean candidate/receipt `d5c3300` in the existing checkout and private branch. Reuses the same owner-private Site; Site v15 is the intended rollback. Repository instruction search found no AGENTS.md/.agents skills. Browser/desktop automation remains paused.

- Added three named chapters with five waves each: Blackwater (100 enemies), Containment (140), Last Light (170), 410 overall. All remain in the existing district. Each fifth wave contains one escalating boss encounter (Patient Zero / The Warden / The Origin); these use the existing boss archetype. Peak wave caps remain 18 desktop / 14 touch.
- Replaced per-wave confirmation with a visible three-second countdown. Ordinary wave clears auto-advance; movement/weapon input continue. Countdown uses active simulation time, so pause/focus loss/hidden tabs freeze it. Enter cannot skip it. Chapters 1/2 end in an explicit paused START NEXT CHAPTER screen; no timer advances past that gate. Final victory occurs only after all 15 waves / 410 enemies, with a single score submission. Rewards are idempotent, and the finale does not inflate remaining health before scoring.
- Added later-chapter encirclement around visible targets, bounded stronger perception/search and direct closing at melee distance. Hounds now use 0.8m clearance and explicit low-hatch portal waypoints; all four closed-door hatch routes pass. Targeting/search/head gaze still use observed/heard positions, not unseen player coordinates. Navigation caches are prepared during loading and updated on doors.
- Substantially replaced the stat layout with original production Canvas instruments: health/stamina arcs, ammunition ticks, chapter marks, wave pips, kill tally and central countdown ring. Native weapon/throw/pause/touch controls and assistive DOM text remain; no 2D context falls back to DOM stats. Completion screens use a larger game debrief treatment. Persistent G/V/3 knife guidance remains.
- Added skin-only vertex discoloration and animated head tracking toward observed positions, without extra skin materials/draws or new asset downloads. Existing model/normal maps, six-geometry cache, warm/cool lighting and height haze remain. No photorealism/AAA promise.
- New score season three-chapter-campaign-v1 preserves prior rows. Validators support 15 waves / 410 kills and reject chapter-one 'victory' or impossible partial-wave totals. Database schema, access policy, dependencies and script permissions remain unchanged.

Details: [CAMPAIGN.md](CAMPAIGN.md). Logic fixtures use real source/GLB with adapters and injected scenario damage; they are not a human campaign playthrough. Offline production HUD canvas studies at four sizes and updated skinned-geometry/24-pose studies were inspected; portrait title/tally and landscape countdown overlaps were fixed. These do not establish WebGL appearance, full DOM/canvas scene compositing, touch feel, frame pacing or 15-wave balance. Browser QA remains paused.

Final 0.14.0-candidate.1 verification: 88/88 tests, syntax, 332 parsed CSS rules and the production Vinext/Worker build passed. Twenty runtime source/build files and six sampled assets match bytes. Thirty loopback HTTP game/model/texture/font files matched source exactly; /play/ returned 200 and unauthenticated /api/player returned 401. Offline production HUD renders at desktop/countdown/touch portrait/touch landscape sizes and real skin/24-pose studies were inspected. These are not a browser or human campaign playthrough. Existing framework build warnings remain; no errors.


Published owner-private as Site v16: https://last-light-zombie-rpg.mehul-gohil0810.chatgpt.site/play/. Source/tag `f3d8477c571fe30058cb6a7e3848391b136b9516` / `v0.14.0-candidate.1`; canonical Site source `2eed5c6f9fdc6881644f51b3fe388b671fc58fb8`. Native deployment `appgdep_6ae8c115c18c819185e1fe5c3682e64c` succeeded. Exact saved source, owner-only policy revision 1 and zero external visitors were read back; Site v15 is retained for rollback. Both checkouts passed 88 tests, syntax, builds and package checks; all 322 tracked files matched before packaging. The owned loopback server was stopped. No browser/desktop input, public access change or GitHub main merge occurred. This later receipt is outside the immutable tagged/deployed gameplay source.


## 0.14.1-candidate.1 — device records and complete HUD controls

Review candidate on `candidate/0.11-follow-through`, based on clean `1d75a5a68bddf8b0ab5a5f8fcef62368b6512c76`. The live owner-private link remains 0.14.0-candidate.1 / Site v16. **This candidate is not deployed**: the supported canonical source helper needs a fresh source-write credential and the current request explicitly says not to create credentials. No reusable credential was returned; the helper was cancelled without canonical changes. No new Site version, access change or main merge occurred. [LEADERBOARD.md](LEADERBOARD.md) records scope, behavior and the exact publishing dependency.

- Added persistent device run records (last 50, best/recent, victories and defeats) without a profile; page-only fallback is honestly labeled. Local save precedes private requests, with idempotent finish/retry, original server run IDs and clear-during-save tombstones.
- Completed the existing private-board view with best-per-survivor ranking, personal standing, campaign/time/run details, YOU marking and current-season isolation. Only existing profiles can rename/save/delete; no signup, new account, backend or collection service was added. Existing audience/schema/scoring rules remain. Device-only past runs are never uploaded as invented private runs.
- Fixed stale panel responses, close/Escape restoration, inert state and original pause/result handlers. Added saved control/render/sound preferences, an actually clickable stored-shotgun slot and a pause-menu tactical map that returns to Pause.
- Fixed stale static-game staging: the build wrapper refreshes current source before bundling and fails before framework execution if preparation fails. A subprocess regression verifies stale-copy replacement and fail-closed behavior.
- Extended the original Canvas HUD across weapon silhouette plates, G throw belt/count/readiness, V/3 knife guidance, pause and curved touch action deck. Native accessible controls and the fallback remain; Canvas graphics and hit areas share coordinates. Narrow touch layouts preserve 44px targets and reserve space above controls. No extra WebGL passes/lights/dependencies or campaign/AI/combat changes.

114 tests, syntax, 361 parsed CSS rules and production build pass. Tests include actual-source campaign/combat regressions, storage/finish/retry/clear races, existing-schema SQLite ranking/ownership/idempotence, preferences, panel restoration/stale responses and touch target bounds. Twenty-two source/build runtime files and six sampled assets match. Built loopback HTTP matches 32 runtime/asset files; /play/ 200, unsigned API 401, wrong-origin write 403, server-only helper under /play/ 404. Mock authenticated local GET returns 503 because the pre-existing local database has no tables; no migration/data writes were applied to it. Private SQL behavior is tested in isolated memory, not freshly verified against the hosted service.

Five offline production Canvas studies were inspected at desktop/countdown/390×844/320×568/844×390 sizes. They do not verify actual scene/DOM composition, browser fonts, physical touch, WebGL, FPS or game feel. Browser/desktop QA remains paused. Production build retains existing framework sourcemap/dynamic-import/classification warnings. Versioned Site v16 and its rollback remain intact.

---

# 0.14.2-candidate.1 — cinematic Blackwater opening (local only)

Continues clean `791365a1aadedaaf26305efd9c564ff50f8d0ad7` on the existing candidate. The approved Downloads image was visually inspected before implementation; its hash and provenance are recorded in [OPENING-MENU.md](OPENING-MENU.md) and assets/menu/PROVENANCE.md. No browser input, credential creation, push, Site version/deployment or access change.

- Replaced the website-like opening layout with a full-screen blue-grey city/river crossing, distant radio beacon, warm fires, infected figures, separate weathered title and compact native menu. Added live Mission Briefing; retained Start, Arsenal, Leaderboard, Settings, Sound and Credits actions.
- Four original generated art layers total 509,814 bytes. Bounded Canvas fog/fire/beacon/river/idle motion uses 30/15 desktop/touch paint caps and 1.5/1 DPR caps. Native accessible controls share layout coordinates; static, hidden, modal, fallback/error and teardown behavior are tested. No hidden 3D scene render, menu-only boss or added gameplay lights.
- Campaign, HUD, combat, inventory, records/preferences and score season remain unchanged. No new runtime dependency or third-party game artwork.

123 tests and syntax pass. Seven production Canvas layout studies plus error/focus states and an approved-reference comparison were inspected offline. Full browser design QA remains blocked under the explicit pause; these are not browser, GPU-performance or human-playability evidence. [design-qa.md](design-qa.md) records the exact gate. Publication remains on hold; the last verified live version is private Site v16 / 0.14.0-candidate.1.

---

# 0.15.0-candidate.1 — chapter environments and Warden encounters (local only)

Continues local cinematic opening checkpoint `8ba9ab8` on the same candidate. All three approved chapter images were materialized on this Mac and visually inspected. [CHAPTER-ENVIRONMENTS.md](CHAPTER-ENVIRONMENTS.md) records exact reference identities/hashes, environments, counts, limits and verification. No browser input, credential creation, hosted version/deployment, audience change or main merge.

- Added three environment evolutions within existing Blackwater: lab breach, failed workshop containment and dawn river/radio siege. Prebuilt cover has matching phased collision, checked sector arrivals, cache rebuild/rollback, tactical-map labels and a bounded original river/bridge/tower vista. No additional lights or growing per-transition scene allocations.
- Wave five contains 1/2/3 staggered Wardens. Hounds occur only in waves three/four at 2/4, 4/6 and 6/8 per chapter. Other variants fill the retained wave totals (410 overall), active caps, countdowns and explicit chapter gates. Multi-Warden counts/target health remain readable in the existing HUD.
- Added a positioned two-pulse hound warning plus 650ms pause before a bounded rush, with a silent-mode visual cue. Added original textured/bone-following armored vests, body resistance and bare-head weakness over the existing licensed heavy character. One new 57,378-byte original generated texture; menu imagery stays separate. No new runtime dependency.
- Uses `blackwater-wardens-v1` to separate changed difficulty while preserving older server rows/device keys and existing leaderboard/auth/access behavior.

132 tests and syntax pass, including exact counts/stagger, full 15-wave source progression, chapter collision/arrivals/reachable spawns/hatches, rollback, cue timing/cancel/recovery, armor damage/transforms and multi-boss HUD. Production opening/map and CPU pose studies were inspected offline. Browser/WebGL/audio/physical-touch/performance and human balance verification remain unavailable under the pause. The live private Site is not updated; a verified loopback build is the intended user-test route for this pass.

---

Final 0.15.0 checks: 132/132 tests, syntax, 431 parsed CSS rules and production build pass. Twenty-five runtime and eleven sampled asset comparisons pass. Loopback HTTP matches 44 files and 0.15.0-candidate.1 metadata, with 200/401/403/404 route checks. Read-only authenticated local board returns 503 (no local tables; no schema/data creation). The owned 127.0.0.1:8787 server is retained for the user's own test. Browser/WebGL/audio/physical-touch/FPS/human balance and hosted score sync remain unverified. Source is kept local under the publication hold.
