# Last Light — Zombie Rush

Published test build: **0.12.0-candidate.1 / private Site v12** at [Last Light](https://last-light-zombie-rpg.mehul-gohil0810.chatgpt.site/play/). Reload and sign in as the owner. Source/tag: `1492e4b` / `v0.12.0-candidate.1`; this later documentation commit records the receipt. Site v11 remains the rollback. Source remains on `candidate/0.11-follow-through`; main is not merged. [CANDIDATE.md](CANDIDATE.md), [QA.md](QA.md) and [DEPLOYMENTS.json](DEPLOYMENTS.json) record checks, limitations and exact publication mappings.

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

## Five waves

| Wave | Composition | Total | Active cap desktop / touch |
| --- | --- | --- | --- |
| 1 — Breach | 10 shamblers | 10 | 6 / 5 |
| 2 — Street rush | 12 shamblers, 4 runners | 16 | 10 / 8 |
| 3 — Hunting pack | 10 shamblers, 6 runners, 4 infected hounds | 20 | 12 / 10 |
| 4 — Heavy front | 12 shamblers, 8 runners, 4 brutes | 24 | 16 / 12 |
| 5 — Last stand | 10 shamblers, 12 runners, 4 hounds, 4 brutes | 30 | 18 / 14 |

All **100** must be eliminated to win. Spawn intervals tighten from 1.6 to 0.7 seconds; health/speed multipliers rise modestly to 1.15/1.08. Enemies arrive awake from free, reachable positions at least 12 m away, favoring occluded/peripheral approaches. Failed spawns preserve the queue. The next wave is gated on all inbound and active enemies being eliminated, then a deliberate Enter/button confirmation. Final-three-contact bearing guidance helps find stragglers.

Shamblers are slow, runners close quickly, hounds have low silhouettes, and brutes are larger with 245 base health, slower attacks and stronger door breaking. Sight, hearing, last-known-position pursuit, collisions and committed attack/dodge timing remain. Buildings provide cover; F braces a door once for 25 stamina, and X passes through marked low hatches.

Between the first four cleared waves: restore up to 25 health, award 36 carbine rounds, 18 revolver rounds, 12 shells and one throwing blade. Magazines refill from reserves. Rewards occur once per clearance; there are no medical or food inventory items. Health upgrades cap at 200.

## Weapon-only inventory

Exactly three equipped categories: primary (carbine or shotgun), secondary (revolver), permanent field knife. The backpack holds **12 load units**: stored large weapons cost 5, the revolver 2, stored ammunition 2 and spare throwing blades 1. It starts with the shotgun and one stored ammunition bundle (7 load); the other weapons are equipped. E ammunition pickups immediately refill reserves, and E blade recovery immediately refills the belt. Stored ammunition can be used or dropped from Tab. Dropped weapons retain their run ammunition state; loose world drops are bounded to 12.

Walking/running remain 3.8/7.2 m/s, with prompt direction changes, fire-interrupted sprint, fatigue recovery and optional camera motion. Original dusk accents and texture/render quality tiers are retained. The zombie presentation uses the licensed mobile rig with original torn clothing, pale decay colors, recessed eyes, exposed jaw/teeth and asymmetric posture. It is stylized real-time art, not photorealism.

## Testing and local play

Use Node 22.13+ (Node 24 used for verification): `npm test`, `npm run check`, `npm run prepare:game`, `npm run build`, then `node tools/verify-package.mjs`. For a browser-local static game: `python3 tools/serve.py`, then the printed loopback URL. The static game needs no network assets; hosted profiles/scores require the private Site.

The ranked mode uses season **zombie-rush-v1**, preserving prior season records without combining their scores. Scores remain explicitly client-reported/unverified. No saves, Chapter 2 or public access are added.

**50 automated tests pass**, including actual-source/GLB wave, knife, firing, cover and movement fixtures. The harness substitutes DOM, audio, texture decoding, network and WebGL; it is not a normal-input browser playthrough. Offline CPU character sheets inspect geometry only. Browser QA remains paused: actual lighting/material appearance, HUD layout, knife feel, full-wave difficulty, GPU timing and physical mobile play require the user playtest. Details are in QA.md.
