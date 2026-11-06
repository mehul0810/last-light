# Last Light releases

## 0.16.10-candidate.1 — Signal Nine rainy-dusk compound

Signal Nine now uses cool blue-gray locally cloned materials, weathered steel equipment bays, vented generator cover, braced transmitter masts and overhead cable spans. Two shadow-free amber work lights and shallow drainage-edge wet patches support the rainy-dusk direction. Existing map collisions and paths are unchanged. The three relay panels now have readable WAIT / READY / LINKING / ONLINE / RECHARGING labels, progress tracks and physical switch positions, so their state does not depend on color.

Rain remains present through Signal Nine's cosmetic front cycle; weather-off, lightning-off, reduced-motion defaults and scene brightness remain effective. Story chapter 10 and the unranked Signal Nine Trial share the visual pass. v26's ten knives, early weapon discovery, fairer checkpoint recovery and animated revolver are retained. Original procedural additions reuse the credited environment textures; no new external assets or dependencies.

This is a focused environment and relay pass. Geometry, character fidelity and animation still differ from the supplied artwork. The newly selected concept's image bytes were not exposed by the conversation reader; the implementation follows the confirmed direction A brief, not a direct pixel comparison. See `design/verification/2026-11-06-signal-visual/` for exact checks, captures and limitations.

## 0.16.9-candidate.1 — command plates, weapon discovery and revolver mechanics

The user reported mismatched modal buttons, being stuck with a revolver, too few knives and shots that did not visibly consume a round. All dialog command buttons now use worn metal plates; pause has three clear actions and a quit confirmation, tested at 960×600, 640×400 and 390×844. The carbine cache opens after the first wave in Mercer Lab, missed weapons return in chapter order, and discovery equips the new gun while retaining the previous one in the backpack. The throwing belt starts at and holds ten blades. Chapter checkpoints recover at least 75% health.

A still revolver image had covered the animated model. The active view is now an original six-chamber 3D model with cartridge/primer state, cylinder rotation, hammer movement, case ejection and a swing-out reload. Each shot immediately changes ammo 6→5 and the chamber indicator. Wave-clear rewards add reserve rounds without silently reloading the cylinder. Reload cancellation and partial-reserve reloads cannot invent ammunition. This model is simplified real-time art, not the photorealistic still image.

251 automated tests, syntax, production build and package checks pass. Existing 12 chapters, 60 queues, score isolation and checkpoint recovery are covered. Browser review uses native input with controlled placement/time; normal-speed human balance, hardware FPS and audible output remain unverified. Evidence: `design/verification/2026-11-06-detail/`. Published owner-private as Site v26; `SITE-V26-RECEIPT.md` records exact source and deployment. No public release or access change.

Every published gameplay change receives a new package/release.json version, a Git release tag, changelog entry, and a saved ChatGPT Site version. Existing Site versions are retained for rollback. Site project and owner-private audience are preserved.

## 0.15.1-candidate.1 — startup repair (not deployed)

Startup repair **0.15.1-candidate.1** is built and tested locally. Native animation schedulers retain their global receiver; a decorative-menu constructor failure now falls back and continues district loading. New regression reproduced the old `Illegal invocation` before the repair. **134/134 tests, syntax, production build and package checks pass.** Live v17 canonical asset audit passed; browser recovery remains unverified under the QA pause. **Not published:** the current request prohibits new credentials and Sites returned no existing source-write credential, so canonical synchronization/publication is blocked. The live URL still serves v17 / 0.15.0-candidate.1. See [STARTUP-FIX.md](STARTUP-FIX.md) for evidence and exact dependency.


## 0.15.0-candidate.1 — chapter environments and Warden encounters

Published owner-private as **Site v17 / 0.15.0-candidate.1** at https://last-light-zombie-rpg.mehul-gohil0810.chatgpt.site/play/. Gameplay commit/tag `3abf18f71f50be3dc625504c366481798780f78f` / `v0.15.0-candidate.1`; canonical source `7d143573542e831409aabbaa1106028ba41c270e`. Native deployment succeeded. Post-publication read-back confirmed exact saved source, unchanged owner-only policy revision 1, zero external visitors and retained v16 rollback. Both checkouts passed 132 tests, syntax and builds. Live service checks verified 43 exact files plus canonical HTML with all source retained and one insertion; release/season match, anonymous game and identity-free player API both return 401. Browser/WebGL/audio/touch/FPS, human balance and fresh signed-in score sync remain unverified. [SITE-V17-RECEIPT.md](SITE-V17-RECEIPT.md) records exact IDs, hashes and limits. This receipt was committed after packaging; the deployed source remains immutable. Earlier local-only/hold notes below describe the implementation stage, superseded by this publication receipt.

Continues local cinematic opening checkpoint `8ba9ab8` on the same candidate. All three approved chapter images were materialized on this Mac and visually inspected. [CHAPTER-ENVIRONMENTS.md](CHAPTER-ENVIRONMENTS.md) records exact reference identities/hashes, environments, counts, limits and verification. No browser input, credential creation, hosted version/deployment, audience change or main merge.

- Added three environment evolutions within existing Blackwater: lab breach, failed workshop containment and dawn river/radio siege. Prebuilt cover has matching phased collision, checked sector arrivals, cache rebuild/rollback, tactical-map labels and a bounded original river/bridge/tower vista. No additional lights or growing per-transition scene allocations.
- Wave five contains 1/2/3 staggered Wardens. Hounds occur only in waves three/four at 2/4, 4/6 and 6/8 per chapter. Other variants fill the retained wave totals (410 overall), active caps, countdowns and explicit chapter gates. Multi-Warden counts/target health remain readable in the existing HUD.
- Added a positioned two-pulse hound warning plus 650ms pause before a bounded rush, with a silent-mode visual cue. Added original textured/bone-following armored vests, body resistance and bare-head weakness over the existing licensed heavy character. One new 57,378-byte original generated texture; menu imagery stays separate. No new runtime dependency.
- Uses `blackwater-wardens-v1` to separate changed difficulty while preserving older server rows/device keys and existing leaderboard/auth/access behavior.

132 tests and syntax pass, including exact counts/stagger, full 15-wave source progression, chapter collision/arrivals/reachable spawns/hatches, rollback, cue timing/cancel/recovery, armor damage/transforms and multi-boss HUD. Production opening/map and CPU pose studies were inspected offline. Browser/WebGL/audio/physical-touch/performance and human balance verification remain unavailable under the pause. The live private Site is not updated; a verified loopback build is the intended user-test route for this pass.

---

## 0.14.2-candidate.1 — cinematic Blackwater opening (local only)

Continues clean `791365a1aadedaaf26305efd9c564ff50f8d0ad7` on the existing candidate. The approved Downloads image was visually inspected before implementation; its hash and provenance are recorded in [OPENING-MENU.md](OPENING-MENU.md) and assets/menu/PROVENANCE.md. No browser input, credential creation, push, Site version/deployment or access change.

- Replaced the website-like opening layout with a full-screen blue-grey city/river crossing, distant radio beacon, warm fires, infected figures, separate weathered title and compact native menu. Added live Mission Briefing; retained Start, Arsenal, Leaderboard, Settings, Sound and Credits actions.
- Four original generated art layers total 509,814 bytes. Bounded Canvas fog/fire/beacon/river/idle motion uses 30/15 desktop/touch paint caps and 1.5/1 DPR caps. Native accessible controls share layout coordinates; static, hidden, modal, fallback/error and teardown behavior are tested. No hidden 3D scene render, menu-only boss or added gameplay lights.
- Campaign, HUD, combat, inventory, records/preferences and score season remain unchanged. No new runtime dependency or third-party game artwork.

123 tests and syntax pass. Seven production Canvas layout studies plus error/focus states and an approved-reference comparison were inspected offline. Full browser design QA remains blocked under the explicit pause; these are not browser, GPU-performance or human-playability evidence. [design-qa.md](design-qa.md) records the exact gate. Publication remains on hold; the last verified live version is private Site v16 / 0.14.0-candidate.1.

---

## 0.14.1-candidate.1 — records and control instruments (not deployed)

GitHub review candidate only. Adds profile-free device run history, best/recent rankings, reliable local-first saving and existing private-board ranking/retry details. Completes persistent preferences, stored-shotgun hotbar access and pause-map return. Extends the Canvas HUD into weapon/knife/pause/touch controls with shared native hit areas. Three-chapter progression, combat, AI, score season and existing assets remain.

114 tests, syntax, production build and package checks pass; five offline Canvas studies were inspected. Actual browser/physical-touch play and fresh hosted score sync remain unverified. No browser input was used. Publication requires a fresh Site source-write credential; the current request prohibits creating credentials, so no canonical-source write, Site version or deployment was made. The owner-private link remains Site v16 / 0.14.0-candidate.1, with its existing rollback. See LEADERBOARD.md and CANDIDATE.md.

## 0.10.0 — Evacuation, shelter and knife combat

Published as owner-private Site v9 from GitHub tag `v0.10.0` / gameplay commit `6211d3d`. Site v8 remains the prior rollback.

- Replaces capsule civilians with original articulated, proportioned people, clothing/skin/hair variation and four-legged dogs. Civilian rendering uses four instanced geometry batches. The art remains modest-poly, not photorealistic.
- Adds four partitioned hiding rooms and evacuation states: approach, enter, hide, exit and relocate when discovered. Door occupancy and reserved hiding positions reduce congestion.
- Visibility/facing/hearing and expiring last-seen memory govern pursuit. Walls and doors block selection, bites, cures, bullets and knife projectiles. Following infected can break doors.
- Duck-through alternate refuge exits, one-use door bracing, noisy glass/knife-impact distractions, first-rescue rewards and a concise rescue/conversion/door-loss recap.
- Physical walking/running/ducking/jumping, stamina/noise tradeoffs, a field knife in the third slot, and finite gravity-affected throwing knives with backpack retrieval.
- Retains the Mercer Lab outbreak, five escalating Chapter 1 rounds, 12-unit backpack, weapon/food drops, 15-second human/dog/player conversion and game over on player conversion. Restores the documented 28/23/19/14/5-second ambient pressure and six-second radio reinforcements, which 0.9.1 had silently shortened.
- Adds repeatable Node scenarios, package verification and a CPU character/motion gallery. Browser automation remains paused. No profile schema, sharing/access or scoring-season change.

## 0.9.1 — Crowd propagation fix

Published as owner-private Site version 8. GitHub release tag v0.9.1; deployment/source mapping in DEPLOYMENTS.json. Saved Site version 7 remains the rollback target.

Infected now deliberately pursue nearby unbitten civilians and animals, bite them, and switch targets while their 15-second conversion timers run. This makes the lab outbreak spread into the walking crowd. Scoring season and owner-only access remain unchanged. Rollback: saved private Site version 7.

## 0.9.0 — Mercer Lab outbreak

Published as owner-private Site version 7. GitHub release tag v0.9.0; deployment/source mapping in DEPLOYMENTS.json. Saved Site version 6 remains the rollback target.

A larger south lab approach opens the chapter at the breach. Walking civilians and animals can be bitten and turn after exactly 15 seconds; serum cures a patient or the player before conversion. Player conversion ends the run. Space/touch jump, C/touch cure, expanded infected population and distinct infected coloration add pressure to the existing five repair tasks. Profiles and the scoring season are unchanged. Rollback target: saved private Site version 6.

## 0.8.0 — Repair Blackwater

Published as owner-private Site version 6. GitHub release tag v0.8.0; deployment/source mapping in DEPLOYMENTS.json. Site versions 1–6 remain saved.

- Cinematic city opening with a left-aligned title, clear first-person zombie-survival premise, mission briefing/map and starting arsenal, inspired by the supplied menu video.
- Every weapon type available at spawn: Signal-30 carbine and Breacher-30 drum shotgun each load 30 rounds; Warden-6 revolver loads six; salvage crowbar remains the quiet melee option. B toggles carbine auto/single fire.
- Grounded supplies and single-tap E pickups animate to the hand. Spare owned guns provide ammunition; dropped weapons can be recovered.
- Four enterable buildings have hinged doors, closed-door collision and noisy opening/closing. Decorative building shells remain closed.
- Unique hearing events reliably attract nearby infected to gunfire, movement, doors and the transmitter; HUD shows noise state.
- Visible live task map plus M briefing map mark all five tasks and completed repairs; clinic fuse box, market generator and watch receiver precede radio defence and river-gate extraction.
- No profile schema or scoring-season change. Online profiles and prototype shared scores remain available.

## 0.7.2 — Mobile dialog fix and prototype score disclosure

- Constrains profile/pause/backpack dialogs to their available viewport width.
- Labels leaderboard scores unverified and explains client-reported gameplay limits.
- Adds independent-session/local server-restart persistence and emulated-mobile evidence.
- Published as private Site v5 after clarification allowed the normal short-lived, project-scoped Sites source authorization. No persistent account/API/OAuth access or sharing settings changed.

## 0.7.1 — Server dependency patch

- Updates vulnerable framework/tooling dependencies and removes unused template packages.
- Keeps profiles, scores and the Chapter 1 scoring season intact.
- Eight tests, build and profile/scoring API integration retested. See DEPENDENCY-REVIEW.md for remaining transitive findings.

## 0.7.0 — Chapter 1 + survivor network

- Five-round first-person journey, backpack and three equipment slots from gameplay commit a7f49ec0d6975ddace726834ec5ade8a11db10de.
- Online survivor profile per ChatGPT account, editable display name and explicit profile/score deletion.
- D1-backed shared leaderboard: best Chapter 1 run per account, top 50, earlier best-score achievement wins ties.
- Score: kills × 100 + completed rounds × 500 + evacuation bonus 2,000 + surviving health × 5 on evacuation.
- Server-authenticated run ownership, server-calculated scores, bounds/timing checks and idempotent completion. Casual client-reported gameplay statistics; not a tamper-proof competitive scoring service.
- Game still plays if online registration fails; result explicitly indicates an unranked/unsaved run. A profile must exist before the run begins. Closing the page abandons an unfinished run.
- Site remains owner-private: only its current allowed visitors can participate. No access policy expansion.

## Prior preserved Site versions

- Site v2: source 144c6bee484cbc96fbaf56387739d272c20207e9; saved version appgprj_6ac92b328c6c819197ecc4107bfd97cd~appgver_ca91b7c83f68819196d0bb39da021ab6.
- Site v1: source f4a85bcea6453fc073aa3eb250e132f4b9c6a8fe; saved version appgprj_6ac92b328c6c819197ecc4107bfd97cd~appgver_fc6aa209402c8191b108b43f6c85809a.

Rollback uses an existing saved Site version through the normal private deployment operation. Do not roll back/remove applied D1 migrations; this initial additive schema can remain when serving the prior static game.
