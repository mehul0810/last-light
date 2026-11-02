# Last Light — Zombie Rush

Published candidate: **0.13.0-candidate.2 / private Site v15**, continuing the new sculpted zombies/title/HUD with reference-informed lighting, distant ground haze, original body variants and verge dressing. Existing owner-private preview: [Last Light](https://last-light-zombie-rpg.mehul-gohil0810.chatgpt.site/play/). Site v14 is the rollback; main remains separate. Source/tag: `6eb3155` / `v0.13.0-candidate.2`; canonical Site source `d000f2711b82d817525ac592c843ae61c9b6ce93`. [CANDIDATE.md](CANDIDATE.md), [QA.md](QA.md), [REFERENCE-REVIEW.md](REFERENCE-REVIEW.md) and [DEPLOYMENTS.json](DEPLOYMENTS.json) record sources, checks, publication and limits. No trailer-watching or actual WebGL/play-feel claim; browser QA remains paused.

The lab outbreak has overrun Blackwater. The player holds the district against five finite zombie waves. There are no living human or animal NPCs. The previous repair route, civilian rescues, food/medicine/serum pickups and 15-second conversion/cure loop are retired in this mode, following the new weapon-only zombie-rush request. Bites now damage health; zero health ends the run. Existing textured buildings, doors, duck-through hatches, weapon slots, backpack, movement and firing remain.

## Knife and controls

| Input | Action |
| --- | --- |
| **V** | Quick knife slash, then return to the prior firearm; can cancel a reload without granting ammunition |
| **3**, then **left click** | Equip the permanent field knife and slash |
| **G** | Throw a separate belt blade; start with 3, maximum 6 |
| **E** | Recover a thrown blade directly to the belt, collect ammunition, recover weapons or operate a door |
| 1 / 2 / 4 | Carbine / revolver / exchange primary for stored shotgun |
| Left / right click | Fire / aim |
| R / B | Reload / carbine auto-single mode |
| WASD / Shift / X / Space | Move / run / duck / jump |
| F / M / Tab / Escape | Brace a closed door from inside / district map / loadout and upgrades / pause |

Melee reaches 2 m, costs 10 stamina, contacts after about 160 ms and recovers in 550 ms. Hits, misses, low stamina and throwing-blade count have explicit feedback. Walls and closed doors block melee and thrown blades. The field knife cannot be dropped or stowed. Throwing costs 8 stamina; a missed knife also produces an impact distraction. Touch has a dedicated KNIFE button plus THROW, FIRE, reload, jump, duck and loadout controls.

## Combat display and throwing

A persistent **G THROW KNIFE** action shows belt count, readiness and E recovery instructions. It is also clickable when the cursor is available; under mouse capture, use G. Touch retains its THROW button and count. V/3 melee controls are unchanged. The combat HUD uses open instrument markings and segmented bars rather than filled website cards, with a dedicated total-kill tally, ammunition, wave counts and boss health/phase display.

## Five waves

| Wave | Composition | Total | Active cap desktop / touch |
| --- | --- | --- | --- |
| 1 — Breach | 10 shamblers | 10 | 6 / 5 |
| 2 — Street rush | 12 shamblers, 4 runners | 16 | 10 / 8 |
| 3 — Hunting pack | 10 shamblers, 6 runners, 4 infected hounds | 20 | 12 / 10 |
| 4 — Heavy front | 12 shamblers, 8 runners, 4 brutes | 24 | 16 / 12 |
| 5 — Last stand | 9 shamblers, 12 runners, 4 hounds, 4 brutes, Patient Zero | 30 | 18 / 14 |

All **100** must be eliminated to win. Spawn intervals tighten from 1.6 to 0.7 seconds; health/speed multipliers rise modestly to 1.15/1.08. Enemies arrive awake from free, reachable positions at least 12 m away, favoring occluded/peripheral approaches. Failed spawns preserve the queue. The next wave is gated on all inbound and active enemies being eliminated, then a deliberate Enter/button confirmation. Final-three-contact bearing guidance helps find stragglers.

Shamblers are slow, runners close quickly, hounds have low silhouettes, and brutes are larger with 245 base health, slower attacks and stronger door breaking. Sight, hearing, last-known-position pursuit, collisions and committed attack/dodge timing remain. Buildings provide cover; F braces a door once for 25 stamina, and X passes through marked low hatches.

Between the first four cleared waves: restore up to 25 health, award 36 carbine rounds, 18 revolver rounds, 12 shells and one throwing blade. Magazines refill from reserves. Rewards occur once per clearance; there are no medical or food inventory items. Health upgrades cap at 200.

## Smarter waves and Patient Zero

| Wave | Behavior added |
| --- | --- |
| 1 | Direct sight/sound pursuit, short last-seen memory |
| 2 | Search free points around the last observed/heard position |
| 3 | Runners and hounds split into side approaches, then close directly |
| 4 | Nearby enemies share an actual sighting; longer searches |
| 5 | Limited visible-motion interception and the longest search/coordination range |

Searches never read a hidden player's current position. Prediction is limited to a visible target and at most 1.2 m. Replanning intervals remain bounded; population caps are unchanged.

Patient Zero arrives first in wave five, replacing one shambler, so the run still has 100 enemies. The original larger/wider body has **1,150 health** at wave-five scaling and resists stagger/knockback. A charge requires sight and a clear route at 4–13 m: a 1.15-second brace precedes a committed straight dash, which can be sidestepped or stopped by geometry. It hits once for 26 damage, then recovers for 1.1 seconds. Below half health, movement and charge cadence rise, but the warning remains at least 0.95 seconds. Regular heavy melee and stronger door breaking remain. The boss uses a navigation grid with its own body/headroom clearance, and larger enemies have scaled firearm/knife hit volumes.

Original micro-surface variation, muted skin/cloth response, chipped hems, dimmer hit flash and Patient Zero's hanging clinical garment aim for a more grounded presentation. The retained rig is a mobile model: this is **not film-quality photorealism**. An offline geometry study was inspected; actual WebGL appearance still needs the user's playtest.

## Weapon-only inventory

Exactly three equipped categories: primary (carbine or shotgun), secondary (revolver), permanent field knife. The backpack holds **12 load units**: stored large weapons cost 5, the revolver 2, stored ammunition 2 and spare throwing blades 1. It starts with the shotgun and one stored ammunition bundle (7 load); the other weapons are equipped. E ammunition pickups immediately refill reserves, and E blade recovery immediately refills the belt. Stored ammunition can be used or dropped from Tab. Dropped weapons retain their run ammunition state; loose world drops are bounded to 12.

Walking/running remain 3.8/7.2 m/s, with prompt direction changes, fire-interrupted sprint, fatigue recovery and optional camera motion. Original dusk accents and texture/render quality tiers are retained. The zombie presentation uses the licensed mobile rig with original torn clothing, pale decay colors, recessed eyes, exposed jaw/teeth and asymmetric posture. It is stylized real-time art, not photorealism.

## Testing and local play

Use Node 22.13+ (Node 24 used for verification): `npm test`, `npm run check`, `npm run prepare:game`, `npm run build`, then `node tools/verify-package.mjs`. For a browser-local static game: `python3 tools/serve.py`, then the printed loopback URL. The static game needs no network assets; hosted profiles/scores require the private Site.

The ranked mode uses season **zombie-rush-v2**, preserving prior season records without combining their scores. Scores remain explicitly client-reported/unverified. No saves, Chapter 2 or public access are added.

**66 automated tests pass**, including actual-source/GLB wave, knife, firing, cover and movement fixtures. The harness substitutes DOM, audio, texture decoding, network and WebGL; it is not a normal-input browser playthrough. Offline CPU character sheets inspect geometry only. Browser QA remains paused: actual lighting/material appearance, HUD layout, knife feel, full-wave difficulty, GPU timing and physical mobile play require the user playtest. Details are in QA.md.
