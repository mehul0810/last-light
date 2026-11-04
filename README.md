# Last Light — Zombie Rush

Cloud continuation: [CLOUD-HANDOFF.md](CLOUD-HANDOFF.md) records the exact branch, startup-fix/publication state, setup/check commands and active holds. Approved concepts and original generated source art are preserved under [design/](design/README.md), so those files no longer depend on this Mac.

Startup repair **0.15.1-candidate.1** is built and tested locally. Native animation schedulers retain their global receiver; a decorative-menu constructor failure now falls back and continues district loading. New regression reproduced the old `Illegal invocation` before the repair. **134/134 tests, syntax, production build and package checks pass.** Live v17 canonical asset audit passed; browser recovery remains unverified under the QA pause. **Not published:** the current request prohibits new credentials and Sites returned no existing source-write credential, so canonical synchronization/publication is blocked. The live URL still serves v17 / 0.15.0-candidate.1. See [STARTUP-FIX.md](STARTUP-FIX.md) for evidence and exact dependency.

Published test candidate: **0.15.0-candidate.1 / private Site v17**. [Play Last Light](https://last-light-zombie-rpg.mehul-gohil0810.chatgpt.site/play/) as the signed-in owner. This combines the cinematic opening, three Blackwater environment states, Warden/hound/armored encounters and device records/HUD improvements. Native deployment succeeded; 43 live modules/assets matched source and the canonical HTML retained the full source with a hosting insertion. **Browser gameplay QA remains paused.** Site v16 remains available for rollback. See [SITE-V17-RECEIPT.md](SITE-V17-RECEIPT.md), [CHAPTER-ENVIRONMENTS.md](CHAPTER-ENVIRONMENTS.md), [OPENING-MENU.md](OPENING-MENU.md), [QA.md](QA.md) and [DEPLOYMENTS.json](DEPLOYMENTS.json).

Local user-test build: **http://127.0.0.1:8787/play/** while the owned loopback Worker is running on this Mac. HTTP verified 0.15.0-candidate.1 and 44 exact source/asset files; this is not browser visual QA. Device records are available; this local database has no private leaderboard tables.

The Mercer Lab outbreak has overrun Blackwater. One survivor holds the existing district through three chapters and fifteen finite zombie waves. There are no living human or animal NPCs, food, medicine or serum pickups. The earlier rescue/cure/conversion loop was retired following the weapon-only zombie-rush request. Bites damage health; zero health ends the run. Buildings, doors, low escape hatches, weapon slots, backpack, movement and firing remain.

## Controls

| Input | Action |
| --- | --- |
| **V** | Quick knife slash, then return to the prior firearm; cancels reload without granting ammunition |
| **3**, then **left click** | Equip the permanent field knife and slash |
| **G** | Throw a separate belt blade; start with 3, maximum 6 |
| **E** | Recover blades, collect ammunition/weapons or operate a door |
| 1 / 2 / 4 | Carbine / revolver / exchange primary for the stored shotgun |
| Left / right click | Fire / aim |
| R / B | Reload / carbine auto-single mode |
| WASD / Shift / X / Space | Move / run / duck / jump |
| F / M / Tab / Escape | Brace a closed door from inside / map / loadout and upgrades / pause |

Melee reaches 2m, costs 10 stamina, contacts after about 160ms and recovers in 550ms. Walls and closed doors block melee and thrown blades. The permanent field knife cannot be dropped or stowed. Throwing costs 8 stamina; missed blades also make an impact distraction. Persistent G/V/3 guidance, belt count/readiness and hit/miss feedback remain. Touch has direct fire, aim, knife, throw, reload, jump, duck, pack, brace and weapon-swap controls. The map is also available from Pause.

## Campaign

| Chapter | Five wave totals | Fifth-wave boss | Total |
| --- | --- | --- | --- |
| Blackwater | 10 / 16 / 20 / 24 / 30 | 1 Warden | 100 |
| Containment | 20 / 24 / 28 / 32 / 36 | 2 Wardens | 140 |
| Last Light | 26 / 30 / 34 / 38 / 42 | 3 Wardens | 170 |

Every wave requires an empty inbound queue and no live wave enemies. Within a chapter, the next wave starts after a visible three-second active-time countdown; pause/focus loss freezes it. Chapters 1 and 2 end at explicit START NEXT CHAPTER gates. Victory requires all 15 waves and 410 kills. Failed spawns preserve the queue; rewards and final score submission occur once. Non-final clearances restore up to 25 health and award ammunition and a belt blade. Details and exact regression scope: [CAMPAIGN.md](CAMPAIGN.md).

Shamblers, runners, infected hounds and brutes gain bounded search, flanking, shared sightings, visible-motion prediction and later-chapter encirclement. Hidden pursuit uses remembered/heard positions. Hounds route through low hatches; larger bosses use their own clearance grid. Boss charges have visible windups, committed headings, collision stops and recovery. Desktop wave peaks remain 18 active enemies, touch 14. Wave five brings 1/2/3 Wardens, staggered within each wave. Hounds appear only in waves three/four, with more in wave four. Armored zombies resist torso damage and expose a bare-head weakness. Existing base character/rigs are reused with original armor. Sector confirmation relocates the player to Motor Works and later the north approach while retaining gear/health.

## Equipment, HUD and records

Three equipped categories: primary carbine/shotgun, secondary revolver and permanent field knife. The backpack holds 12 load units. It starts with the stored shotgun and an ammunition bundle, using 7 units. Pickups contain only weapons, ammunition and throwing blades. Walking/running remain 3.8/7.2m/s; sprint fatigue, jumping, ducking, cover and door bracing remain.

Canvas health/stamina arcs, ammunition ticks, chapter/wave marks, kill tally, countdown and weapon/knife instruments share native accessible control hit areas. A missing Canvas context retains DOM controls and stats. Touch action layouts preserve at least 44px hit areas in tested sizes. The HUD stays on the existing 10Hz schedule with capped DPR. Settings persist locally when storage is available.

**THIS DEVICE** records the latest 50 finished runs in this browser without a profile; blocked storage is labeled page-only. Best/recent sorting and explicit clearing are available. **PRIVATE SITE** uses only the existing database, profiles and audience; it is not a global leaderboard. Existing-profile results support rank, personal standing and retry with the original run ID. No accounts, external services, credentials or access grants are created. The unchanged season is `blackwater-wardens-v1`; earlier rows remain. Scores are client-reported and not competitively verified. See [LEADERBOARD.md](LEADERBOARD.md).

The current zombie presentation uses the credited Pixelhouse mesh and retargeted Rosswet motion with original cached silhouette variations, decay colors, head tracking, warm/cool district lighting and height haze. This is stylized real-time art, not photorealism. Credits and licensing: [ASSET_CREDITS.md](ASSET_CREDITS.md).

## Testing and local play

Use Node 22.13+ (Node 24 used here): `npm test`, `npm run check`, `npm run build`, then `node tools/verify-package.mjs`. For local static play run `python3 tools/serve.py` and open its printed loopback URL. Assets are local; private leaderboard calls require the existing Site. Device records still work without it.

**132 tests pass**, plus syntax, production build and package comparisons. Gameplay fixtures use real source/GLB with DOM/audio/network/WebGL adapters; SQL fixtures use the existing schema in isolated SQLite. Full-campaign progression uses injected damage and is not a human combat playthrough. Five offline Canvas HUD renders were inspected. Browser scene/HUD composition, physical mobile, GPU pacing, balance and fresh hosted authenticated score sync remain unverified under the browser-QA hold. Exact checks and publication limits are in [QA.md](QA.md).
