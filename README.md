# Last Light

Play **0.11.0-candidate.4**, the running/responsiveness and dusk-atmosphere test build, at [Last Light](https://last-light-zombie-rpg.mehul-gohil0810.chatgpt.site/play/) while signed in as the Site owner. Published as private **Site v11** on 2 November 2026; source/tag `6e65510` / `v0.11.0-candidate.4`. This later documentation commit records its receipt. Version 10 remains the rollback; exact mappings are in [DEPLOYMENTS.json](DEPLOYMENTS.json). See [CANDIDATE.md](CANDIDATE.md) for changes and [QA.md](QA.md) for evidence and the browser-QA limits. GitHub main remains unchanged.

A local-first, single-player first-person zombie survival RPG. Chapter 1, **The Last Crossing**, follows Mara's evacuation signal through five journey rounds in Blackwater. Release 0.10.0 adds civilian evacuation, room hiding and knife survival combat. The existing ChatGPT Site remains owner-private.

## Play locally

Use Python 3 and open the printed loopback URL:

```sh
python3 tools/serve.py
```

Open `http://127.0.0.1:8766`. All runtime models, textures and Three.js files are included; no CDN or account is required. Use a desktop browser with WebGL. The server listens only on your machine and handles concurrent texture requests.

WASD walk, Shift run, X toggle ducking, Space jump/vault low obstacles, G throw a knife/distraction, F brace a door from inside, C administer antiviral serum to yourself or a bitten nearby survivor, mouse look, left click fire, right click aim, R reload, tap E once to interact, Q medical kit, Tab backpack and survivor upgrades, Escape pause. Arrow keys turn when pointer capture is unavailable. 1 selects the carbine, 2 the revolver, 3 the field knife, and 4 the drum shotgun. B toggles carbine auto/single fire; M opens the task map. Mouse wheel cycles equipped weapons only. Touch includes jump, duck, throw, cure and backpack buttons. Touch controls are retained but the revised episode needs separate mobile device validation.

## Movement and presentation

Walk at 3.8 m/s or hold Shift for a 7.2 m/s sprint (full pace in about 120 ms). The full stamina budget supports roughly 6.25 seconds of running, followed by a short recovery delay; exhaustion must recover to 24% before sprint restarts. Firing or aiming interrupts sprint even while Shift is held. Stopping and direction changes do not leave residual sliding. Footsteps, stamina use and view motion follow actual movement, including collisions. Touch retains full-stick running and fire interruption.

Camera motion adds a restrained 75–81° sprint view, stride and landing response; aiming remains 54°. Disable **Camera motion** in Settings to keep a fixed walking/running view without bob or lean. It defaults off when the system requests reduced motion. The district retains its textured buildings and licensed characters, with a visible dusk sky, warm/cool lighting separation, environment-lit wet asphalt patches and amber evacuation studs. These are authored real-time graphics, not photorealism or a claim of final visual sign-off.

## Chapter 1

1. Repair the clinic fuse box.
2. Reconnect the market generator battery.
3. Tune the evacuation receiver at the north watch post.
4. Install the parts at Signal Nine and keep the radio within 18 metres for 35 seconds.
5. Reach Mara at the north river gate and confirm evacuation.

The episode is a destination journey, not five arena waves. Pressure rises each round: ambient spawn intervals of 28/23/19/14/5 seconds, runner chances of 0/15/25/35/45%, and health/speed multipliers of 1.00/1.08/1.16/1.24/1.32 and 1.00/1.06/1.12/1.18/1.24. The radio defence spawns at six-second intervals. Simultaneous infected are bounded to 25 on desktop and 15 on touch devices. These are initial balancing values, not a claim of final difficulty tuning.

## Backpack and equipment

Backpack limit: **12 load units**, separate from exactly three equipped categories:

| Category | Compatible equipment |
| --- | --- |
| Primary large weapon | Signal-30 carbine or Breacher-30 drum shotgun, one at a time |
| Secondary small weapon | Warden-6 revolver |
| Tertiary knife | Field knife |

The third slot now holds an original field-knife model with the retained licensed hand animation. Throwing blades are separate from this permanent melee weapon: start with three, carry at most six on the belt, and recover a used blade into the backpack (one load unit). Use it from the backpack to refill the belt. Weapons cost 5 units for a large weapon and 2 for pistol/knife when stored. Equipped items do not consume backpack capacity. Food costs 1 unit and restores 25 health/35 stamina; a medical kit costs 2 and restores 55 health; mixed ammunition costs 2 and grants 10 pistol rounds, 7 shells and 18 rifle rounds. Quest parts use a separate quest pouch so filling the backpack cannot lock the story. Available quest interactions take priority within reach and line of sight. The world retains the newest 12 loose dropped items; dropped loot is not permanent storage.

Every new run starts with all four weapon types: a loaded 30-round carbine, six-shot revolver, knife and stored 30-shell drum shotgun. Number keys exchange the primary weapon with storage. Four enterable district buildings have tap-E doors and separate rear hiding rooms. Closed doors block movement, sight, bites, bullets and knives. Each room also has a marked low escape hatch: duck with X to pass through. F braces a closed door once from inside, costs 25 stamina and adds three seconds of resistance; opening it discards the brace. Infected that followed a target to a door can break it after 3.8 seconds; broken doors cannot be closed again. Gunfire, footsteps, door hinges and the transmitter attract nearby infected even with sound muted. The HUD map tracks the player and all five task markers; completed tasks turn green.

A single E tap gathers supplies with an object-to-hand pickup animation. Spare owned weapons yield reserve rounds. Gathering an unowned weapon equips it when its category is empty; otherwise it enters storage. **EQUIP** explicitly moves a weapon to its compatible category and returns the displaced weapon to storage. **STOW**, **DROP**, and **USE** act on individual items in Tab. Full-pack pickup failure leaves the world item available. Dropped weapons keep their ammunition state for the run. No save system is included: restarting or closing the page ends the run.

## Development checks

Node 22 or newer:

```sh
npm test
npm run check
python3 tools/manifest.py --check
```

The gameplay is a directly served ES module application; the hosted profile and scoring server also requires `npm run prepare:game` and `npm run build`. `window.lastLightDiagnostics()` exposes read-only runtime state, frame intervals, texture tier and render counters for QA. It provides no teleport, invulnerability or progression controls. Frame measurements are browser-frame timing, not GPU profiler results.

See [ASSET_CREDITS.md](ASSET_CREDITS.md), [PROVENANCE.md](PROVENANCE.md), and [QA.md](QA.md). The reference informed atmosphere and feedback; no reference-game textures, models, logos or audio are distributed.

## Online profiles and versioned hosting

Release 0.7.0 adds a supported Vinext/D1 server around the unchanged static game assets. `npm run prepare:game` copies the gameplay source and assets to ignored `public/play/`; the homepage redirects there. Use `npm run dev` for server-backed preview and the starter's `/signin-with-chatgpt?return_to=/play/index.html` loopback sign-in. Generate schema changes with `npm run db:generate`; apply only pending migrations to local D1 following the Sites starter workflow. `npm start` previews a built Worker; `python3 tools/serve.py` remains a gameplay-only preview without online APIs.

Profiles use dispatch-provided ChatGPT identity, never browser-supplied account IDs. See RELEASES.md for scoring, privacy, versioning and rollback. Hosted source and GitHub source have separate commit identities; deployment receipts record their mapping.

## Outbreak behavior and verification in 0.10.0

Fourteen articulated civilians and dogs flee the lab area, choose less crowded shelters, open doors, route around furniture and crouch in separate hiding positions. A visible nearby infected makes a hidden survivor leave that room and seek another. Infected use vision, facing, sound and short memory; losing sight does not reveal a survivor's new location. Civilians can be bitten only by an attack that reaches them without a wall in between. Human and dog conversion occurs 15 seconds after the first bite; another bite does not reset the clock. Converted dogs remain quadrupeds. The player converting ends the run immediately. C treats the player first when infected, otherwise a visible bitten person/dog within 2.5 metres; nearby patients have a countdown readout. The first rescue of each survivor grants 20 XP and a spare belt blade; repeated treatment does not farm rewards. The end-of-run recap records rescues, conversions and broken doors.

Walking is 3.25 m/s, running 5.8 m/s with stamina drain and louder steps, ducking 1.45 m/s with a lower viewpoint and shorter detection range. Jumping costs 12 stamina and moves the collision body; low barriers can be cleared, full-height walls cannot. Ducking cannot end under a low ceiling. Left-click with slot 3 makes a short knife strike; a quiet strike against an unaware target receives extra damage. G throws a physical, gravity-affected knife, costs eight stamina and consumes one blade. A missed blade makes a 12-metre impact distraction. Visible glass debris crunches even when ducking. Melee costs 14 stamina. Weapon, food, ammunition, serum and dropped-blade interactions preserve the twelve-unit backpack and three equipped categories.

`npm test` runs pure logic and Node integration scenarios against the actual gameplay source and GLB geometry. The integration harness substitutes DOM, audio, texture decoding, network and WebGL; it is not a real browser playtest. It is excluded from the playable bundle. `node tools/verify-package.mjs` verifies source/build byte identity. `node tools/render-characters.mjs --motion` produces optional CPU geometry previews (requires the existing sharp package); these are not in-game screenshots. Browser control is paused by user instruction, so this release does not claim measured GPU FPS, visual melee feel, physical mobile QA or a newly completed human playthrough. See QA.md for the precise evidence and limits.
