# Blackwater chapter environments and Warden encounters

0.15.0-candidate.1 continues local opening checkpoint `8ba9ab8045999a027094ac402467a6e75778c888`. Same candidate branch and game; publication/credential and browser-QA holds remain. No external service/account, credential, main merge or Site access change.

## Approved visual references

All three files were transferred to this consuming Mac through supported Library preparation and its current transfer helper, with returned Library identity attributes, then viewed as actual pixels before environment decisions. Readable sources are under `output/reference/chapters-approved/`:

| Chapter | Library identity | Local filename | SHA-256 |
| --- | --- | --- | --- |
| 1 | libfile_ba82b6ba08448191bde48f9557a8047a | exec-c299517f-3376-4d4a-8b15-5e52957345bf.png | 455c0776057585e7ac87bba293f73d2dd77d8121c5f72c1ad49a3f4efd76e1dc |
| 2 | libfile_c1bf10f74b908191a6b93e7e01b6e0c8 | exec-56f775d5-79b7-44bc-8cf3-0df14ca64bb1.png | a7fddaa32d7062d5f8aa76a5acfefa83848f268ce2752636059211a943b06e64 |
| 3 | libfile_4776447570208191b221ec674261911a | exec-463dfd79-ebb8-4d9a-8610-e44a068b91ea.png | c163c031a386aa45d13134e13f65affe2d042783d379f1967f95a167ce84580b |

Observed direction: lab/clinic/apartment streets at dusk; a blue night workshop perimeter with failed barriers and packs; a river gate/radio mast under a warming dawn sky. These concepts are references, not finished in-game maps or models. Their large crowds and city scale are outside the current playable population/map budget. The images are not flattened into the game world.

## Playable environment progression

All chapters evolve the existing 67×82m Blackwater footprint and four hiding-room/hatch layouts. Chapter 1 begins at Mercer Lab `(0,-47)` facing into the district. Chapter 2's explicit confirmation moves the player to Motor Works street `(0,-18)`. Chapter 3 moves to the north approach `(0,19)` facing Signal Nine/river defenses. Gear, ammunition, health, skill progress and damage state carry over; arrival resets falling/crouch/look input. The briefing and chapter gate state the sector transfer.

A new exterior Mercer Lab research wing uses the existing textured factory kit beside the outbreak exit, with matching solid collision. Duplicate sign helpers were separated so the large existing enamel signs retain their intended size and style. Three prebuilt cover states toggle visible geometry and matching collision: 2 lab barriers, 4 failed-perimeter barriers plus 3 supply stacks, and 4 northern barriers plus 2 defensive stacks. Navigation grids are rebuilt after switching. Arrival positions are checked against actual collision, with nearby alternatives; if all are obstructed the state rolls back and the player remains at the chapter gate. Transitions do not add nodes/colliders repeatedly.

An original river plane, broken truss crossing, guard towers, distant industrial skyline and mast/beacon sit at/beyond the existing northern edge or on Signal Nine's existing roof. The river is scenery beyond the movement boundary. They use shared existing surfaces and instanced geometry: 1,358 cube/plane triangles plus the simple beacon and reused licensed barrier geometry, 11 allocated batches across visible/hidden states and no extra lights. Existing seven practical/fire lights remain. Gradients/fog/key/fill and fire balance move from blue-grey dusk to deeper night and warm dawn. Existing irradiance is reused; there is no extra realtime sky capture or post-process pass. Tactical maps skip disabled cover, label lab/workshop/gate and mark the current sector.

## Requested encounter rules

Five waves per chapter and 410 total enemies are retained. Hounds appear only in waves 3/4; every wave five contains Wardens equal to the chapter number. Counts below are Shamblers / Runners / Hounds / Armored / Wardens:

| Chapter | Wave 1 | Wave 2 | Wave 3 | Wave 4 | Wave 5 |
| --- | --- | --- | --- | --- | --- |
| 1 | 10/0/0/0/0 | 12/4/0/0/0 | 10/8/2/0/0 | 10/6/4/4/0 | 13/12/0/4/1 |
| 2 | 12/8/0/0/0 | 10/8/0/6/0 | 12/8/4/4/0 | 10/10/6/6/0 | 14/14/0/6/2 |
| 3 | 10/10/0/6/0 | 12/10/0/8/0 | 10/12/6/6/0 | 10/12/8/8/0 | 15/16/0/8/3 |

Wave totals remain 10/16/20/24/30, 20/24/28/32/36 and 26/30/34/38/42. Desktop/touch peaks stay 18/14 active wave enemies. Wardens occupy queue slots 0 (chapter 1), 0/18 (chapter 2), and 0/14/28 (chapter 3), so later Wardens arrive amid the encounter rather than all entering first. These are spawn-order slots, not timers or kill thresholds. All queued/live Wardens and ordinary enemies must be eliminated to clear. HUD counts remaining/inbound Wardens and shows the aimed Warden's health, prioritizing a charge warning when needed.

Hounds emit a positioned two-pulse growl and stop for 650ms before a 1.35s rush at 1.3× normal pursuit speed. The uncommitted warning cancels on sight loss; six-second recovery prevents immediate repetition. A visible HOUND RUSH cue also works with sound off. Sound is original Web Audio synthesis; perceived loudness/timing still needs the user's speakers/headphones playtest.

The previous heavy/brute type now reads as ARMORED ZOMBIE: original beveled chest/back plates and straps follow the existing rib bone, rendered in one bounded instanced batch. The head remains bare. Body hits receive 55% of incoming damage; head hits retain the existing headshot damage, and armor impacts have explicit feedback. Warden behavior/rig and the existing licensed base character remain; the approved stills are not claimed as new finished 3D models.

The armor uses a new original generated 512px diffuse material (`assets/zombies/armored/vest.webp`, 57,378 bytes). Final prompt, source/output hashes and built-in generator result are retained beside it. Menu artwork remains separate (509,814 bytes). New bitmap payload is 567,192 bytes overall. Existing CC BY/OFL/CC0 notices remain; no commercial-game art was extracted.

## Progression, records and evidence

The visible three-second auto countdown, explicit chapter confirmations and one final victory/save remain. New difficulty uses season `blackwater-wardens-v1`. Prior server rows and device keys are preserved separately; no schema migration or data deletion occurs. The board remains device-local by default, with the existing private Site profile path unchanged.

132 Node tests pass. Nine new cases check exact counts/stagger positions, every chapter's real reachable Warden/hound spawns, all hatch routes across all states, arrival/collision rollback and state preservation, geometry/light bounds, hound warning/cancel/recovery and audio-call/visual wiring, armor damage/bone matrices and multi-Warden HUD selection. The retained actual-source fixture reaches 15 waves/410 kills with explicit gates and one save using injected lethal damage. It is not a human combat playthrough or balance sign-off.

Offline production tactical maps and four CPU skinned/armored pose studies were inspected. They do not evaluate final WebGL lighting/materials, scene/DOM composition, sound audibility, input feel, physical mobile, FPS or human difficulty. Browser QA remains explicitly paused; design-qa.md remains blocked. A loopback-only built Worker can be checked over HTTP and left available for the user's own test; it does not update the hosted private Site. Publication still requires the separately pending credential/approval.

Final build receipt: production Vinext/Worker build and syntax pass, with existing framework source-map/route-classification warnings. Twenty-five runtime source/build files, six retained sampled assets, four menu images and the armor surface match. All 431 CSS rules parse. Loopback HTTP verified 44 source/asset files byte-for-byte, correct WebP media types, /play/ 200, unsigned API 401, wrong-origin write 403 and server-only helper 404. Version metadata is 0.15.0-candidate.1 / blackwater-wardens-v1. The read-only mock-authenticated local board still returns 503 because this local D1 has no game tables; no migration or profile was created. Isolated SQLite tests verify queries. Hosted authenticated sync remains unverified.

The owned loopback server is left running at http://127.0.0.1:8787/play/ for the user to open manually. It binds only 127.0.0.1. Its log is output/qa/wardens-preview-server.log. This is a local build and does not change the private hosted Site. Browser-control QA remains paused.

Cloud handoff (2026-11-04): the three exact approved PNGs above are now tracked at `design/references/chapter-1-breach.png`, `chapter-2-containment.png` and `chapter-3-dawn.png`, with Library identities and SHA-256 values in `design/manifest.json`. The original armor source is tracked at `design/source-art/armored/vest-original.png`. These are private authoring references, excluded from public/play and the game download.
