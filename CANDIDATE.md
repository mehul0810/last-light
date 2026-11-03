# 0.15.1-candidate.1 — startup repair, publication blocked

Startup repair **0.15.1-candidate.1** is built and tested locally. Native animation schedulers retain their global receiver; a decorative-menu constructor failure now falls back and continues district loading. New regression reproduced the old `Illegal invocation` before the repair. **134/134 tests, syntax, production build and package checks pass.** Live v17 canonical asset audit passed; browser recovery remains unverified under the QA pause. **Not published:** the current request prohibits new credentials and Sites returned no existing source-write credential, so canonical synchronization/publication is blocked. The live URL still serves v17 / 0.15.0-candidate.1. See [STARTUP-FIX.md](STARTUP-FIX.md) for evidence and exact dependency.

---

# 2026-11-03 — private Site v17 published

Published owner-private as **Site v17 / 0.15.0-candidate.1** at https://last-light-zombie-rpg.mehul-gohil0810.chatgpt.site/play/. Gameplay commit/tag `3abf18f71f50be3dc625504c366481798780f78f` / `v0.15.0-candidate.1`; canonical source `7d143573542e831409aabbaa1106028ba41c270e`. Native deployment succeeded. Post-publication read-back confirmed exact saved source, unchanged owner-only policy revision 1, zero external visitors and retained v16 rollback. Both checkouts passed 132 tests, syntax and builds. Live service checks verified 43 exact files plus canonical HTML with all source retained and one insertion; release/season match, anonymous game and identity-free player API both return 401. Browser/WebGL/audio/touch/FPS, human balance and fresh signed-in score sync remain unverified. [SITE-V17-RECEIPT.md](SITE-V17-RECEIPT.md) records exact IDs, hashes and limits. This receipt was committed after packaging; the deployed source remains immutable. Earlier local-only/hold notes below describe the implementation stage, superseded by this publication receipt.

---

# 0.15.0-candidate.1 — chapter environments and Warden encounters (local only)

Continues local cinematic opening checkpoint `8ba9ab8` on the same candidate. All three approved chapter images were materialized on this Mac and visually inspected. [CHAPTER-ENVIRONMENTS.md](CHAPTER-ENVIRONMENTS.md) records exact reference identities/hashes, environments, counts, limits and verification. No browser input, credential creation, hosted version/deployment, audience change or main merge.

- Added three environment evolutions within existing Blackwater: lab breach, failed workshop containment and dawn river/radio siege. Prebuilt cover has matching phased collision, checked sector arrivals, cache rebuild/rollback, tactical-map labels and a bounded original river/bridge/tower vista. No additional lights or growing per-transition scene allocations.
- Wave five contains 1/2/3 staggered Wardens. Hounds occur only in waves three/four at 2/4, 4/6 and 6/8 per chapter. Other variants fill the retained wave totals (410 overall), active caps, countdowns and explicit chapter gates. Multi-Warden counts/target health remain readable in the existing HUD.
- Added a positioned two-pulse hound warning plus 650ms pause before a bounded rush, with a silent-mode visual cue. Added original textured/bone-following armored vests, body resistance and bare-head weakness over the existing licensed heavy character. One new 57,378-byte original generated texture; menu imagery stays separate. No new runtime dependency.
- Uses `blackwater-wardens-v1` to separate changed difficulty while preserving older server rows/device keys and existing leaderboard/auth/access behavior.

132 tests, syntax and the production build pass. Twenty-five runtime and eleven sampled asset comparisons pass; 44 loopback HTTP files match final source. Local user-test URL: http://127.0.0.1:8787/play/. Tests include exact counts/stagger, full 15-wave source progression, chapter collision/arrivals/reachable spawns/hatches, rollback, cue timing/cancel/recovery, armor damage/transforms and multi-boss HUD. Production opening/map and CPU pose studies were inspected offline. Browser/WebGL/audio/physical-touch/performance and human balance verification remain unavailable under the pause. The live private Site is not updated; a verified loopback build is the intended user-test route for this pass.

---

# 0.14.2-candidate.1 — cinematic Blackwater opening (local only)

Continues clean `791365a1aadedaaf26305efd9c564ff50f8d0ad7` on the existing candidate. The approved Downloads image was visually inspected before implementation; its hash and provenance are recorded in [OPENING-MENU.md](OPENING-MENU.md) and assets/menu/PROVENANCE.md. No browser input, credential creation, push, Site version/deployment or access change.

- Replaced the website-like opening layout with a full-screen blue-grey city/river crossing, distant radio beacon, warm fires, infected figures, separate weathered title and compact native menu. Added live Mission Briefing; retained Start, Arsenal, Leaderboard, Settings, Sound and Credits actions.
- Four original generated art layers total 509,814 bytes. Bounded Canvas fog/fire/beacon/river/idle motion uses 30/15 desktop/touch paint caps and 1.5/1 DPR caps. Native accessible controls share layout coordinates; static, hidden, modal, fallback/error and teardown behavior are tested. No hidden 3D scene render, menu-only boss or added gameplay lights.
- Campaign, HUD, combat, inventory, records/preferences and score season remain unchanged. No new runtime dependency or third-party game artwork.

123 tests and syntax pass. Seven production Canvas layout studies plus error/focus states and an approved-reference comparison were inspected offline. Full browser design QA remains blocked under the explicit pause; these are not browser, GPU-performance or human-playability evidence. [design-qa.md](design-qa.md) records the exact gate. Publication remains on hold; the last verified live version is private Site v16 / 0.14.0-candidate.1.

---

# 0.14.1-candidate.1 — device records and complete HUD controls

Review candidate on `candidate/0.11-follow-through`, based on clean `1d75a5a68bddf8b0ab5a5f8fcef62368b6512c76`. The live owner-private link remains 0.14.0-candidate.1 / Site v16. **This candidate is not deployed**: the supported canonical source helper needs a fresh source-write credential and the current request explicitly says not to create credentials. No reusable credential was returned; the helper was cancelled without canonical changes. No new Site version, access change or main merge occurred. [LEADERBOARD.md](LEADERBOARD.md) records scope, behavior and the exact publishing dependency.

- Added persistent device run records (last 50, best/recent, victories and defeats) without a profile; page-only fallback is honestly labeled. Local save precedes private requests, with idempotent finish/retry, original server run IDs and clear-during-save tombstones.
- Completed the existing private-board view with best-per-survivor ranking, personal standing, campaign/time/run details, YOU marking and current-season isolation. Only existing profiles can rename/save/delete; no signup, new account, backend or collection service was added. Existing audience/schema/scoring rules remain. Device-only past runs are never uploaded as invented private runs.
- Fixed stale panel responses, close/Escape restoration, inert state and original pause/result handlers. Added saved control/render/sound preferences, an actually clickable stored-shotgun slot and a pause-menu tactical map that returns to Pause.
- Fixed stale static-game staging: the build wrapper refreshes current source before bundling and fails before framework execution if preparation fails. A subprocess regression verifies stale-copy replacement and fail-closed behavior.
- Extended the original Canvas HUD across weapon silhouette plates, G throw belt/count/readiness, V/3 knife guidance, pause and curved touch action deck. Native accessible controls and the fallback remain; Canvas graphics and hit areas share coordinates. Narrow touch layouts preserve 44px targets and reserve space above controls. No extra WebGL passes/lights/dependencies or campaign/AI/combat changes.

114 tests, syntax, 361 parsed CSS rules and production build pass. Tests include actual-source campaign/combat regressions, storage/finish/retry/clear races, existing-schema SQLite ranking/ownership/idempotence, preferences, panel restoration/stale responses and touch target bounds. Twenty-two source/build runtime files and six sampled assets match. Built loopback HTTP matches 32 runtime/asset files; /play/ 200, unsigned API 401, wrong-origin write 403, server-only helper under /play/ 404. Mock authenticated local GET returns 503 because the pre-existing local database has no tables; no migration/data writes were applied to it. Private SQL behavior is tested in isolated memory, not freshly verified against the hosted service.

Five offline production Canvas studies were inspected at desktop/countdown/390×844/320×568/844×390 sizes. They do not verify actual scene/DOM composition, browser fonts, physical touch, WebGL, FPS or game feel. Browser/desktop QA remains paused. Production build retains existing framework sourcemap/dynamic-import/classification warnings. Versioned Site v16 and its rollback remain intact.

---

# 0.14.0-candidate.1 — three chapters and game instruments

Published owner-private as Site v16: https://last-light-zombie-rpg.mehul-gohil0810.chatgpt.site/play/. Source/tag `f3d8477c571fe30058cb6a7e3848391b136b9516` / `v0.14.0-candidate.1`; canonical Site source `2eed5c6f9fdc6881644f51b3fe388b671fc58fb8`. Native deployment `appgdep_6ae8c115c18c819185e1fe5c3682e64c` succeeded. Exact saved source, owner-only policy revision 1 and zero external visitors were read back; Site v15 is retained for rollback. Both checkouts passed 88 tests, syntax, builds and package checks; all 322 tracked files matched before packaging. The owned loopback server was stopped. No browser/desktop input, public access change or GitHub main merge occurred. This later receipt is outside the immutable tagged/deployed gameplay source.

Prepared from clean candidate/receipt `d5c3300` in the existing checkout and private branch. Reuses the same owner-private Site; Site v15 is the intended rollback. Repository instruction search found no AGENTS.md/.agents skills. Browser/desktop automation remains paused.

- Added three named chapters with five waves each: Blackwater (100 enemies), Containment (140), Last Light (170), 410 overall. All remain in the existing district. Each fifth wave contains one escalating boss encounter (Patient Zero / The Warden / The Origin); these use the existing boss archetype. Peak wave caps remain 18 desktop / 14 touch.
- Replaced per-wave confirmation with a visible three-second countdown. Ordinary wave clears auto-advance; movement/weapon input continue. Countdown uses active simulation time, so pause/focus loss/hidden tabs freeze it. Enter cannot skip it. Chapters 1/2 end in an explicit paused START NEXT CHAPTER screen; no timer advances past that gate. Final victory occurs only after all 15 waves / 410 enemies, with a single score submission. Rewards are idempotent, and the finale does not inflate remaining health before scoring.
- Added later-chapter encirclement around visible targets, bounded stronger perception/search and direct closing at melee distance. Hounds now use 0.8m clearance and explicit low-hatch portal waypoints; all four closed-door hatch routes pass. Targeting/search/head gaze still use observed/heard positions, not unseen player coordinates. Navigation caches are prepared during loading and updated on doors.
- Substantially replaced the stat layout with original production Canvas instruments: health/stamina arcs, ammunition ticks, chapter marks, wave pips, kill tally and central countdown ring. Native weapon/throw/pause/touch controls and assistive DOM text remain; no 2D context falls back to DOM stats. Completion screens use a larger game debrief treatment. Persistent G/V/3 knife guidance remains.
- Added skin-only vertex discoloration and animated head tracking toward observed positions, without extra skin materials/draws or new asset downloads. Existing model/normal maps, six-geometry cache, warm/cool lighting and height haze remain. No photorealism/AAA promise.
- New score season three-chapter-campaign-v1 preserves prior rows. Validators support 15 waves / 410 kills and reject chapter-one 'victory' or impossible partial-wave totals. Database schema, access policy, dependencies and script permissions remain unchanged.

Details: [CAMPAIGN.md](CAMPAIGN.md). Logic fixtures use real source/GLB with adapters and injected scenario damage; they are not a human campaign playthrough. Offline production HUD canvas studies at four sizes and updated skinned-geometry/24-pose studies were inspected; portrait title/tally and landscape countdown overlaps were fixed. These do not establish WebGL appearance, full DOM/canvas scene compositing, touch feel, frame pacing or 15-wave balance. Browser QA remains paused.

Final 0.14.0-candidate.1 verification: 88/88 tests, syntax, 332 parsed CSS rules and the production Vinext/Worker build passed. Twenty runtime source/build files and six sampled assets match bytes. Thirty loopback HTTP game/model/texture/font files matched source exactly; /play/ returned 200 and unauthenticated /api/player returned 401. Offline production HUD renders at desktop/countdown/touch portrait/touch landscape sizes and real skin/24-pose studies were inspected. These are not a browser or human campaign playthrough. Existing framework build warnings remain; no errors.

## Historical candidates

# 0.13.0-candidate.2 — reference-informed atmosphere and infected variation

Published owner-private as Site v15: https://last-light-zombie-rpg.mehul-gohil0810.chatgpt.site/play/. Source/tag `6eb3155cb0400dba1f8740a9d813d8bb57e6c097` / `v0.13.0-candidate.2`; canonical Site source `d000f2711b82d817525ac592c843ae61c9b6ce93`. Native deployment `appgdep_6ae8ae5eb3408191bd25206635b7dab7` succeeded; exact saved source and owner-only policy revision 1 / zero external visitors read back. Site v14 is retained for rollback. Both checkouts passed 78 tests, syntax, build and package comparisons; all 318 tracked files matched before packaging. The owned HTTP server and reference media-sampling process were stopped. No browser, desktop input, public access change or main merge occurred. This later receipt remains outside the immutable tagged/deployed source.

Continues clean `4ba8dd6` on the same private candidate branch. User-supplied House of the Dead: Remake, Undead Nightmare and State of Decay 2 references were reviewed through accessible official publisher/store stills; the three IGN fetches failed and trailer sampling produced no frames. No footage was watched and no browser/desktop input was used. [REFERENCE-REVIEW.md](REFERENCE-REVIEW.md) records exact sources, inspected material, translation and limitations. Site v14 is the intended rollback.

- Added original, cached weighted mesh variants over the credited sculpted zombie: slim runner chest, heavier brute/boss torso, asymmetrical boss arm volume and three subtle shambler head widths. Six geometry variants maximum, shared albedo/normal maps, same 3,574 triangles per skin, one material and no accessory draw batches. UV seams are smoothed without merging intentional source hard normals. Head hit-volume fitting follows the final geometry.
- Changed the district to cooler blue-gray fill/key light, a more subdued sky and warm light pools at existing street fixtures. Seven practical/fire lights remain, with no new gameplay shadow/light count. Added single-pass height-dependent haze: absent close to the camera, gradually thicker over distant pavement and lighter around faces. First-person weapons are excluded. No new render targets, compositing passes or motion blur.
- Added an adjustable 0.75–1.5 scene-brightness control. Added 64 small original curb weed tufts and 20 curled paper scraps in two opaque instanced batches. The atmosphere now uses five batches / 1,152 triangles; no route/door collision, spawn, wave, attack, inventory, scoring or movement behavior changed.
- The v14 title-screen/HUD overhaul and persistent G/V/3 knife guidance remain. Browser visual/play-feel QA remains paused. The reference images are evidence only in ignored output and are excluded from source/package assets.

78 tests pass, including four new haze/depth/geometry-cache/lighting/brightness cases, all retained five-wave/AI/knife/boss regressions and grounded new-mesh pose checks. The CPU textured-geometry sheet and 24 pose samples were regenerated and inspected. Shader source integration is checked against vendored Three.js templates, including instancing and skinned transformed positions; this is not a GPU shader compilation or appearance test. Actual WebGL lighting/normal maps/haze, HUD layout/contrast, frame pacing and physical mobile still require the user's playtest. No AAA/photorealistic or reference-game-fidelity claim is made.

Final 0.13.0-candidate.2 checks: 78/78 tests and syntax passed; production Vinext/Worker build passed with the existing framework warnings. Nineteen runtime files plus six sampled new assets matched source/build bytes. The built loopback Worker served 29 runtime/model/texture/font files with exact source bytes, /play/ returned 200 and unauthenticated /api/player returned 401. No browser or production profiles were used.

## Historical candidates

# 0.13.0-candidate.1 — sculpted infected and interface overhaul

Published owner-private as Site v14: https://last-light-zombie-rpg.mehul-gohil0810.chatgpt.site/play/. Source/tag `61dc268611fc8be49c02c32206817c04ac8105eb` / `v0.13.0-candidate.1`; canonical Site source `94d2b6562bdf9d1d0a99d8c9c20c45d8977ffdff`. Native deployment `appgdep_6ae8aaaa1a4c81918904e80d2d936ecb` succeeded; owner-only revision 1 policy and zero external visitors read back; Site v13 rollback retained. All 315 tracked files matched before packaging. The later receipt is outside the immutable tagged/deployed source.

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

## Historical candidates

# 0.12.0-candidate.2 — Patient Zero and combat HUD

Published as owner-private **Site v13**: https://last-light-zombie-rpg.mehul-gohil0810.chatgpt.site/play/. Source/tag `0b79932` / `v0.12.0-candidate.2`; canonical Site source `56d5863cbb37411bb655afc7b920e65e3c40b65a`. This later documentation commit records the receipt, outside the deployed artifact.

Prepared from clean `0008d0f` in `/Users/mehulgohil/Documents/Codex/2026-10-15/task-3/last-light`, using the existing private repository/candidate branch and owner-private Site. Fresh refs matched candidate `0008d0f`, main `93a104d` and the independent Dependabot branch `cf7e64a`. Repository/local skill guidance was checked; no repository AGENTS.md/.agents skill instructions were present. Browser QA remains paused.

- Added a persistent G THROW KNIFE HUD action with a blade silhouette, count, readiness/low-stamina explanation and E recovery instructions. It is clickable with a free cursor; mouse capture keeps G as the direct action. Touch retains its throw control/count. V quick slash, 3 + click melee, belt limits and recovery remain.
- Removed filled card treatment from combat stats in favor of open instrument markings, segmented health/stamina, larger ammo numerals, a total kill tally and compact wave/tactical information. Added a dedicated boss health/charge-phase bar. Menus/loadout remain conventional dialogs. No automated visual/layout sign-off is claimed.
- Wave intelligence now adds actual behaviors: direct pursuit; bounded last-known-position search; runner/hound flank lanes; sharing observed positions with nearby peers; capped visible-motion interception. Search/hidden pursuit never follows current unseen player coordinates. A delayed throwing-blade hit records its launch origin, so moving into cover after throwing does not reveal the new hidden position. Policy perception/memory and bounded replanning improve each wave; existing population caps remain.
- Added one Patient Zero boss first in wave five, replacing one shambler. Wave totals remain 10/16/20/24/30, 100 overall. Boss health is 1,150 with current scaling, size about 2.5 m, wider silhouette/clinical rags, stagger resistance and weighted knockback. It braces for 1.15 s, dashes along a committed heading, contacts once for 26 damage, collides with geometry and recovers for 1.1 s. Under half health, pace/cadence increase while telegraph remains 0.95 s. Regular heavy melee and door breaking remain.
- Boss movement/nav use its own 0.46 m radius/2.5 m headroom. Firearm/throwing-blade body hit volumes now scale with actual actor size, fixing upper-body misses on larger models. Closed doors still block attacks; there is no teleporting or extra spawn count.
- Added original shared 128 px surface detail to skin/garments, muted roughness/flash response, chipped hems and boss-specific garment/mass details. No new downloads, lights or render targets. Original garments remain three instanced batches and tested without overflow at 24 ordinary zombies plus the boss. The licensed mobile rig remains visibly limited; movie-level realism is not claimed.
- New scoring season zombie-rush-v2 preserves older run records separately. No schema, access policy, dependency version, main merge or billing changes. Existing weapon-only mode, 12-unit pack, permanent knife, faster movement and five-wave gates are retained.

## Current evidence

66 tests pass (50 prior plus 16 new AI/boss/HUD/clearance/material cases), syntax and production build pass, and 18 deployment files match source bytes. New cases cover visible-only lead/flank/search, actual shared-sighting behavior, boss first/unique accounting, telegraph/sidestep/one-hit/recovery, wall/door blocking, scaled hit volume, health/kill HUD wiring, on-screen throw binding/readiness, larger-body clearance and shared material/wardrobe capacity. The existing exact 100-enemy/five-wave fixture also passes. Scenario damage/state and DOM/audio/network/WebGL adapters are used; this is not a normal-input playthrough.

The actual-geometry CPU sheet in `output/qa/zombie-study/zombie-study.png` was regenerated and inspected with Patient Zero. It shows geometry, basic texture projection and pose only; it does not evaluate the PBR roughness/bump maps, browser HUD, GPU performance or combat feel. Logs are in `output/qa/boss-*`. Browser/desktop input was not used. The remaining verification dependency is the user's playtest for appearance, HUD layout, AI/boss fairness, ammunition balance, GPU pacing and mobile play. Final HTTP checks matched all 18 shipped files byte-for-byte (200) and rejected an unauthenticated profile API request (401). Both checkouts passed 66 tests, syntax and production builds; all 296 tracked files matched before packaging. Native deployment `appgdep_6ae87baeac8081918341d1ac2229136f` succeeded, and exact saved source plus owner-only policy revision 1/zero external visitors were read back. Site v12 was read back and retained for rollback. DEPLOYMENTS.json records both archive hashes and exact IDs. The owned server was stopped; no production profile/score fixtures were created.

## Historical candidates

# 0.12.0-candidate.1 — Zombie Rush

Published as owner-private **Site v12**: https://last-light-zombie-rpg.mehul-gohil0810.chatgpt.site/play/. GitHub source/tag `1492e4b` / `v0.12.0-candidate.1`; canonical Site source `9a49bd56979965f864729ff8b56f3cead0efc900`. This later documentation commit records the native receipt, outside the immutable deployed source.

The user's new playtest feedback explicitly replaces the rescue/repair emphasis with a weapon-only, player-versus-zombies wave game. Prepared from clean `13a0dcd` in `/Users/mehulgohil/Documents/Codex/2026-10-15/task-3/last-light`, reusing the same private repository, candidate branch and owner-private Site. Main `93a104d` and the independent Dependabot branch were read and preserved. No repository AGENTS.md/.agents skill instructions were present. Browser/desktop control remains paused.

## Product changes

- V quick-slashes with the permanent knife, interrupts reload without creating ammunition, and returns to the prior firearm. 3 equips it immediately; click slashes. G throws a separate blade; E recovery goes directly to the belt. Melee range 2 m, 68 base damage, 10 stamina, contact at about 160 ms and 550 ms recovery. Hit/miss/low-stamina/cooldown feedback and a dedicated touch KNIFE button are visible. The field knife cannot be stowed/dropped.
- Removed all living civilian and animal NPCs, their pathfinding/render batches, rescues, quest panels/parts, food, medical kits and serum pickups. The 15-second infection/cure loop is retired because the new mode has no medical items or rescue targets; bites deal health damage, zero health loses. Partial health restoration happens only after clearing a wave. Prior behavior is recoverable from the existing tags and Site v11.
- Five exact compositions: 10 shamblers; 12 shamblers + 4 runners; 10 shamblers + 6 runners + 4 hounds; 12 shamblers + 8 runners + 4 brutes; 10 shamblers + 12 runners + 4 hounds + 4 brutes. Totals 10/16/20/24/30 (100 total), bounded active caps, awake multi-directional arrivals, failed-spawn retry without losing enemies, one-time intermission rewards and deliberate next-wave confirmation. All queued/live enemies must die before advancing.
- Original zombie face decay (recessed sockets, cloudy eyes, jaw/teeth), pallor, torn edges and asymmetric head/gait distinguish the retained licensed mobile rig. Brutes have a larger/wider silhouette, slower heavy attacks, 245 base health and faster door breaking. The offline CPU study was inspected; this is not photorealism or actual browser appearance proof.
- Replaced tiny rescue UI with a tactical HUD: readable health/ammo/stamina, active/inbound/cleared counts, wave progress/composition, persistent knife controls, cover map and final-contact guidance. Camera motion/reduced-motion support and prior faster movement remain. Weapon/ammunition/backpack limits, door/hatch/brace collision and noise remain.
- New `zombie-rush-v1` score season isolates these substantially different runs while retaining old records. Result bounds now require the completed waves' kill totals, max 100, and all 100 for victory. Health upgrades cap at the existing scoring bound of 200. No schema/access/dependency changes.

## Verification and limits

50 tests pass; syntax, production build and 17 source/build byte comparisons pass. The runtime fixture spawns/kills the exact 100 enemies through five actual-source waves, verifies caps/retry/duplicate-kill handling, reward idempotence and final victory, and checks knife hit/miss/occlusion/reload interruption/recovery plus keyboard/touch bindings. Retained movement, gun, hit reaction, door/hatch/brace and scoring tests pass. Obsolete rescue/infection/repair/food tests were retired, so the earlier test count is not carried forward. Static checks resolve HUD/control IDs and reject removed controls.

The fixture uses real GLB geometry and gameplay with DOM/audio/network/WebGL adapters and injected scenario damage/state; it is not a human combat playthrough. The CPU study in `output/qa/zombie-study/zombie-study.png` is geometry inspection only. Logs: `output/qa/rush-*`. GPU performance, actual HUD/material rendering, knife feel, spawn fairness and five-wave difficulty need the user's playtest. No browser or desktop input was used. Final built loopback HTTP checks passed (game/modules/CSS/release 200, retired infection module 404, profile and run APIs 401 without identity); exact served source bytes matched. Native deployment `appgdep_6ae8700a57408191b90700d370cbcbd7` succeeded; exact saved source, owner-only policy revision 1 and zero external visitors were read back. Both checkouts passed 50 tests, syntax and builds; all 293 tracked files matched before packaging. Site v11 was read back and retained for rollback. DEPLOYMENTS.json records exact version/source IDs and both archive hashes. The owned HTTP server was stopped; no production profiles or scores were created.

## Historical candidates

# 0.11.0-candidate.4 — movement and dusk-atmosphere preview

Published as owner-private **Site v11** on 2 November 2026: [test Last Light](https://last-light-zombie-rpg.mehul-gohil0810.chatgpt.site/play/). Source/tag: `6e65510` / `v0.11.0-candidate.4`. Browser gameplay QA remains paused; this is a user-test candidate.

## 2 November 2026 running and presentation pass

Prepared on top of the verified candidate.3/receipt `f13af0c`, using the same `candidate/0.11-follow-through` branch and existing owner-private Site. Source was clean and remote refs matched before implementation: main `93a104d`, candidate `f13af0c`, independent Dependabot branch `cf7e64a`. No applicable repository AGENTS.md or .agents/skills were present. The prior 0.11.0-candidate.3 Site v10 is the intended rollback.

- Increased walk/run from 3.25/5.8 to **3.8/7.2 m/s**; crouch 1.65 and aimed walking 2.25 m/s. Full sprint arrives in roughly 120 ms, with immediate direction changes/stopping and proportional analogue movement. Collision subdivision remains in the existing CharacterMotor/CollisionWorld.
- Firing interrupts Run instead of dropping the pressed-fire event. A 200 ms recovery window prevents a quick tap from immediately lowering the weapon again. Aiming/reloading still suppress sprint; held Run resumes when those conditions clear.
- Sprint drains 16 stamina/s instead of 21; a full bar lasts about 6.25 seconds. Recovery is 18/s after 0.65 seconds. Exhaustion latches until 24%, preventing frame-by-frame sprint/recover oscillation. Actual blocked movement spends no sprint stamina and generates no phantom footsteps. Second Wind continues to reduce the drain. Jump, melee, cure, inventory and five-round progression costs/gates remain intact.
- Added eased sprint FOV (75–81°, ADS 54°), distance-driven strides, small lateral lean, landing response and blended weapon lowering. Camera motion can be disabled and defaults off for prefers-reduced-motion. The HUD now distinguishes actual running and exhaustion recovery and shows stamina numerically.
- Made the existing generated dusk sky visible, tuned warm directional/cool ambient illumination and fog depth, and added original wet-asphalt patches plus low amber evacuation studs. Accents use **three instanced batches / 600 triangles**, no added dynamic lights or shadow casters, and no new external assets/downloads. These are environment-lit PBR surfaces, not screen-space building reflections. Existing texture/render quality tiers are retained.

### Independent checks

**63 tests pass** (52 prior + 11 new), syntax checks and production build pass, and **17** built gameplay/metadata files match source bytes. New tests exercise full-speed travel, fire interrupt with Run held, touch stick/fire handlers, diagonal/analogue limits, immediate turns/stops, fatigue/recovery, wall blocking without footsteps/drain, camera-motion-off/ADS, and bounded scene geometry/light counts. The original infection, cures, hiding, pursuit, knife combat and five mission-gate regressions pass. The runtime harness executes actual gameplay and GLB geometry with DOM/audio/network/WebGL adapters; it is not a visual browser playtest.

No browser or desktop input was used. Last Light's browser-QA hold is unchanged. GPU timing, actual lighting/material appearance, running/aim comfort, difficulty balance across the five tasks and physical mobile gameplay require a later authorized human playtest with supported relative mouse look. Older playthrough/FPS evidence is not transferred to this version. No dependency versions, access policy, database, scoring season or main branch were changed in this pass.

Fresh final built loopback HTTP checks returned 200 for the game/HUD/CSS/modules/candidate.4 metadata and 401 for the unauthenticated profile API, with served game/CSS/JS bytes matched to source. The owned server was stopped afterward. Both GitHub and Site checkouts passed 63 tests, syntax and production build; all 295 tracked files matched before packaging. Native private deployment `appgdep_6ae86366dfcc8191b0af4c8b1f0c4438` succeeded as Site v11; exact saved source `9b0c4339458f269e13be53d9ed794bb3441dd4bb`, owner-only policy revision 1 and zero external visitors were read back. Site v10 was read back and retained for rollback. DEPLOYMENTS.json records both archive hashes and exact version/source IDs. This receipt is a later documentation commit, outside the immutable deployed source. Logs: `output/qa/pace-{tests,check,prepare,build,worker}.txt`, `pace-http.json` and `pace-source-parity.json`.

## Earlier candidate.3 publication

Branch: `candidate/0.11-follow-through`. The user explicitly requested all work be pushed and a private testing link on 2 November 2026. That supersedes the earlier local-only publication hold while preserving the separate browser-control hold. GitHub `main` remains at `93a104d`; the independent Dependabot branch is preserved. Candidate.2 gameplay source `f013807` was pushed without merging into main. This preview adds the Next.js 16.4.1 patch and updated release metadata; gameplay behavior is unchanged.

## 2 November 2026 private preview publication

- Re-read remote heads/tags before writing: main `93a104d`, candidate `dd171bf`, and a separate Dependabot fast-uri branch. Verified `mehul0810/last-light` is PRIVATE. Pushed the complete local candidate.2 `f013807` with a normal fast-forward push.
- Confirmed the existing Site is active, owner-private (only the owner), policy revision 1, zero external visitors, with versions 7–9 retained. Opened its canonical source before synchronization; no new Site/repository/access grant was created.
- GitHub reported 15 open default-branch dependency alert records: 4 critical, 4 high, 5 medium and 2 low (some duplicate the same package advisory across package.json and package-lock.json). Patched this candidate's direct Next.js dependency from 16.4.0 to 16.4.1, which GitHub identifies as fixed for the reported Next advisories. No claim is made that all dependency alerts are resolved, and the unmerged default branch may continue to show its original alerts.
- Advisory references: https://github.com/advisories/GHSA-673q-mjm6-r5xr and https://github.com/advisories/GHSA-2464-fhr4-w9xw. The app uses Vinext and a source search found no app-owned use-cache or next/image path, but the available patch is applied before updating the hosted server.
- Both source checkouts passed 52 automated tests and the production build. Syntax checks passed; all 291 tracked files matched across checkouts before packaging; 14 built gameplay files matched source bytes. A fresh loopback Worker returned 200 for the game, modules and candidate.3 release metadata, and 401 for the unauthenticated profile API. The owned smoke server was stopped afterward. Browser control remains paused: actual graphics, aim feel, GPU FPS, touch layout and a fresh normal-input chapter playthrough are not claimed verified.
- Native private publication succeeded as **Site version 10**, deployment `appgdep_6ae85e98538c81919579c1d6b98deaa7`. [Test the game](https://last-light-zombie-rpg.mehul-gohil0810.chatgpt.site/play/) as the signed-in owner. Read-back confirmed the exact Site source `4fb75ebe2b53edda65ea857c09545195aa04f199`, owner-only policy revision 1 and zero external visitors. GitHub tag `v0.11.0-candidate.3` identifies matching source `7edc98b28527582f546080a19d5dd32f0d4b9611`. DEPLOYMENTS.json retains exact hashes and IDs; v9 remains the rollback. This receipt is a later documentation commit and is not part of the deployed artifact. The test build remains a candidate rather than a declaration of full gameplay sign-off.

The dated notes below describe earlier stages; their local-only/unpublished statements are historical and superseded by the explicit November publication request.

## 29 October 2026 local combat changelog

Source checkpoint: `dd171bf1f3ff632e617fc5b3f72bcc5b2be96fd3`, in `/Users/mehulgohil/Documents/Codex/2026-10-15/task-3/last-light`. This second candidate is a local commit only. It has not been pushed or deployed. The prior follow-through candidate remains part of this branch.

- Added original worn clothing, sleeve/trouser volume, flesh patches and rounded boots over the existing licensed Rosswet Mobile zombie body. Drifters have muted coat variations; runners have a more readable high-visibility garment. Bone-bound pieces use three instanced geometry batches, including shadows, with no new model downloads or paid assets. The retained textured urban environment and engine remain intact.
- Added a focused-enemy health/state readout, numeric hit confirmation, kill confirmation and directional injury indication. Focus information appears only for living, centered, unobstructed enemies within 20 metres. It does not reveal enemies through closed doors.
- Split attacks into wind-up, contact, follow-through and recovery. Human contact occurs at 0.6 seconds, matching the retained attack clip's forward/downward strike rather than its raised-arm preparation. A target that moves behind the committed facing or out of range can evade it. A successful frontal contact still damages and starts the same 15-second infection timer. The overall human/dog attack cycle remains 1.55 seconds.
- Added short collision-respecting impact impulses, a brief material response and damage/headshot-dependent staggering with a cooldown. Automatic fire cannot indefinitely restart the stagger animation. Existing ammunition consumption, reload economics and first-person hand clips are retained and tested.
- Locomotion playback follows actual distance travelled, stops when movement is blocked and distinguishes running from investigative walking. The original movement speed ranges and campaign health multipliers remain unchanged.

Progression/scaling was intentionally held after the reference review's scope changed. `chapter.js`, `inventory.js`, `outbreak.js`, `run-director.js` and `environment.js` are byte-identical to `dd171bf`; the runner chances, ambient intervals, six-second radio reinforcement interval, five task gates, enemy caps, backpack categories and cure rules remain in force. The hidden-spawn helper now correctly reports failure when the existing population cap rejects a spawn; it retains the same placement filter and random selection.

### Independent verification of candidate.2

- **52 tests pass**: the prior 40 scenarios plus 12 focused combat/model cases. They cover wind-up without damage, one contact per attack, dodge by moving behind an attacker, normal frontal damage/infection, recovery, wall-blocked impulses, anti-stagger locking, gait rates, focused health feedback/occlusion, fire/reload ammunition changes, attack-frame alignment, bone-bound garments and the unchanged 25-enemy desktop cap with zero wardrobe-buffer overflow.
- The refuge regression now accepts movement, attacking or measurable door-bashing as evidence that an existing pursuer remains active. Requiring movement alone incorrectly rejected a zombie actively working a closed door. The infection clock must still progress.
- Syntax checks and the production build pass. Fourteen gameplay files in the build match source bytes; new focus/feedback HUD elements are checked. Framework source-map and dynamic-import warnings remain; no dependency versions were changed.
- An offline study uses the actual licensed skinned geometry, source texture, original garments and animation poses: `output/qa/zombie-study/zombie-study.png` and `zombie-motion-study.mp4`. The video is a two-second CPU projection at 1380×600/12 FPS. It is an internal geometry/motion check, not a browser screenshot, gameplay recording or GPU measurement.
- Logs: `output/qa/zombie-pass-tests.txt`, `zombie-pass-check.txt`, `zombie-pass-build.txt`. Earlier candidate seed/layout evidence remains applicable because those systems were not changed.

### Reference evidence and remaining dependency

The dedicated reference controller reported a short **wave-one** Dark Veil session: W/S movement, centered aiming, automatic Rattler fire (40→28 ammo), visible enemy health reduction (49/56→35/56), reload, a mana-consuming spell, one confirmed kill/score 100, and enemies approaching from both sides. It reported moonlit fog, graveyard scenery and a resource HUD. This worker did not play that session. Its own Arc check established the visible title and exact `/game/` URL, but macOS display capture failed. No gameplay conclusions came from the uninspected canvas export.

The requested ten-wave review did **not** complete. The dedicated controller reported that its current computer-use path could not provide relative mouse movement: a 300-pixel drag left the view unchanged under pointer lock. That automated session established no later-wave progression. A separate user-driven capture later showed wave 5/5, Blackwood Warden at 741/987 health, one soul remaining, player level 7 and score 35,880; a later screen showed The House with 59 gold and Bone Wand, armor and explosive-kills sigil offers. Boss defeat was not directly captured, and these screens do not establish a full ten-wave progression. They are recorded for future consideration only; no Last Light progression, enemy mix, shop, spell or scaling change was inferred from them. The public article URL is https://x.com/Dimillian/status/2110374345985994999; fresh direct retrieval returned 403. No Dark Veil source or art was copied.

Last Light's browser QA hold remains active. The exact remaining dependency is approval and a supported control path for Last Light gameplay with actual relative mouse look, followed by first-person aim/fire/reload, hit feel, telegraph/dodge readability, crowd/pursuit/cure encounters, the five-round route, GPU frame pacing and touch layout. Code fixtures and offline projection cannot establish those outcomes. No browser/desktop input occurred after the explicit stop/hold instruction; subsequent work used source files and Node checks only.

## Reconciliation against the approved recommendations

| Recommendation | Implementation and boundary |
| --- | --- |
| Meaningful noise and distractions | v0.10.0 already has walking/running/ducking noise, gunshots, hinges, glass and physical knife-impact distractions. Kept intact. |
| Readable civilian flight, hiding and rescue consequences | v0.10.0 has articulated people/dogs, visible infection countdowns, 15-second cures and unique first-rescue rewards. The candidate varies their starting positions and fills deeper hiding spots before people wait in the larger front room. No escort mission system added. |
| Alternative exits and temporary hiding tradeoffs | Existing low hatches and one-use bracing remain. One of three entrances may start jammed (or all start clear); its visible bar can be released only from inside after using the hatch. Civilians route to the remaining rooms with enough distinct hiding positions. |
| Pursuit using sight, hearing and memory | Existing line-of-sight, sound investigation, last-known target memory, loss of pursuit and door breaking remain. A forced door break also clears a jammed bar. |
| Quiet risky melee, recoverable throws, loud limited-ammunition guns | Existing stamina, range, wall collision, knife retrieval, belt/backpack limits and gun noise remain. No new weapon class or paid asset. |
| Distinct five-round pressures | Lab outbreak escape stays intact. Repairing the clinic starts a bounded two-infected crossing surge. The watch round makes the existing rescue/supply tradeoff explicit. The radio round gains a physical fallen-gate detour plus its existing 35-second defence. The final round keeps its fast escalating escape pressure. The five mandatory tasks are preserved. |
| Brief refuges | Each closed room grants at most eight cumulative seconds delaying new ambient street spawns while the player is crouched and unseen, before the radio round. Existing infected, bites, conversion clocks and radio/final pressure continue. This benefit cannot be reset by leaving/re-entering. |
| Varied entrances, people and supplies | An eight-digit layout code controls bounded civilian offsets, district supply offsets and the initial entrance variant. `?seed=00000001` repeats that layout; combat randomness is not claimed to be fully replayable. Patient zero, starter supplies, quest positions and all cure rules remain reliable. |
| Concise run recap | Adds the layout code, completed rounds, supplies gathered and refuges used alongside existing kills, rescues, conversions, broken doors and time. |

## Earlier candidate.1 non-browser evidence

- 40 automated tests pass, including the prior 33 tests and seven new run-director/runtime cases.
- The real district and GLB geometry are loaded by the existing Node adapter. New cases verify blocked-entrance hatch traversal and release, fourteen-person evacuation with jammed rooms, finite refuge budgets, continued infection/pursuit during a refuge, bounded crossing surges, and physical access around the radio obstruction.
- A supplemental seed matrix covers layouts `00000004` through `0000000b`; combined with runtime layouts 0–3, all twelve tested layouts placed all fourteen civilians in hiding. The supplemental cases used 47–56 navigation searches each during 70 simulated seconds. These are simulation checks, not GPU frame-rate results.
- Production build and syntax checks passed. Twelve deployed gameplay files, including the new run-director module, match their source bytes. Existing framework warnings are retained in the build log; no new dependency versions were introduced.
- The remaining map routes include the open north lane and another route around the east fence. The gate blocks the former direct entrance; tests do not falsely require the pathfinder to choose the north lane exclusively.
- Evidence logs: `output/qa/candidate-tests.txt`, `candidate-check.txt`, `candidate-build.txt` and `candidate-seed-matrix.json` (ignored local QA artifacts).

## Visual dependency before publication

Browser control remains paused pending the user's answer in the parent task. Resume only the approved built-in/Aside workflow after that approval; never Brave or a replacement automation route. Then play an outbreak/cure encounter, each entrance variant, crowd congestion and hiding, the radio detour/defence and final extraction. Verify first-person knife feel, readable jam/hatch cues, camera/animation, frame pacing and touch layout. Node fixtures do not establish those outcomes. The published v0.10.0 remains the playable baseline until a publication decision is supported by that evidence.

## Library attachment

Saved successfully in the user's Library:

- Filename: `Last-Light-v0.10.0-offline-character-motion.mp4`
- `library_file_id`: `libfile_f771ec84d4f08191801e1e52162b0d55`
- `file_id`: `file_000000008f9881fd807cd61e00f79a20`
- Library version: 0; MIME: video/mp4; size: 52,625 bytes.
- Three seconds, H.264, 1380×600 at 12 FPS. It is an offline CPU projection of the actual procedural people/dog geometry and joint poses, not recorded browser/GPU gameplay.

The Library create returned success and the current metadata helper completed with the installed Python 3.13 runtime. No sharing grants were added.
