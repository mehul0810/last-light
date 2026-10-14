# Last Light

A local-first, single-player first-person zombie survival RPG. Chapter 1, **The Last Crossing**, follows Mara's evacuation signal through five journey rounds in Blackwater. Release 0.9.0 is published on the existing owner-private ChatGPT Site.

## Play locally

Use Python 3 and open the printed loopback URL:

```sh
python3 tools/serve.py
```

Open `http://127.0.0.1:8766`. All runtime models, textures and Three.js files are included; no CDN or account is required. Use a desktop browser with WebGL. The server listens only on your machine and handles concurrent texture requests.

WASD move, Space jump, C administer antiviral serum to yourself or a bitten nearby survivor, Shift sprint, mouse look, left click fire, right click aim, R reload, tap E once to interact, Q medical kit, Tab backpack and survivor upgrades, Escape pause. Arrow keys turn when pointer capture is unavailable. 1 selects the carbine, 2 the revolver, 3 the crowbar, and 4 the drum shotgun. B toggles carbine auto/single fire; M opens the task map. Mouse wheel cycles equipped weapons only. Touch includes jump and cure buttons. Touch controls are retained but the revised episode needs separate mobile device validation.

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
| Tertiary melee | Crowbar |

The crowbar fulfils the requested knife-like melee category using the retained licensed asset. Weapons cost 5 units for a large weapon and 2 for pistol/crowbar when stored. Equipped items do not consume backpack capacity. Food costs 1 unit and restores 25 health/35 stamina; a medical kit costs 2 and restores 55 health; mixed ammunition costs 2 and grants 10 pistol rounds, 7 shells and 18 rifle rounds. Quest parts use a separate quest pouch so filling the backpack cannot lock the story. Available quest interactions take priority within reach and line of sight. The world retains the newest 12 loose dropped items; dropped loot is not permanent storage.

Every new run starts with all four weapon types: a loaded 30-round carbine, six-shot revolver, crowbar and stored 30-shell drum shotgun. Number keys exchange the primary weapon with storage. Four enterable district buildings have tap-E doors; closed doors block movement. Gunfire, footsteps, door hinges and the transmitter attract nearby infected even with sound muted. The HUD map tracks the player and all five task markers; completed tasks turn green.

A single E tap gathers supplies with an object-to-hand pickup animation. Spare owned weapons yield reserve rounds. Gathering an unowned weapon equips it when its category is empty; otherwise it enters storage. **EQUIP** explicitly moves a weapon to its compatible category and returns the displaced weapon to storage. **STOW**, **DROP**, and **USE** act on individual items in Tab. Full-pack pickup failure leaves the world item available. Dropped weapons keep their ammunition state for the run. No save system is included: restarting or closing the page ends the run.

## Development checks

Node 22 or newer:

```sh
npm test
npm run check
python3 tools/manifest.py --check
```

No bundler is needed: this is a directly served ES module application. `window.lastLightDiagnostics()` exposes read-only runtime state, frame intervals, texture tier and render counters for QA. It provides no teleport, invulnerability or progression controls. Frame measurements are browser-frame timing, not GPU profiler results.

See [ASSET_CREDITS.md](ASSET_CREDITS.md), [PROVENANCE.md](PROVENANCE.md), and [QA.md](QA.md). The reference informed atmosphere and feedback; no reference-game textures, models, logos or audio are distributed.

## Online profiles and versioned hosting

Release 0.7.0 adds a supported Vinext/D1 server around the unchanged static game assets. `npm run prepare:game` copies the gameplay source and assets to ignored `public/play/`; the homepage redirects there. Use `npm run dev` for server-backed preview and the starter's `/signin-with-chatgpt?return_to=/play/index.html` loopback sign-in. Generate schema changes with `npm run db:generate`; apply only pending migrations to local D1 following the Sites starter workflow. `npm start` previews a built Worker; `python3 tools/serve.py` remains a gameplay-only preview without online APIs.

Profiles use dispatch-provided ChatGPT identity, never browser-supplied account IDs. See RELEASES.md for scoring, privacy, versioning and rollback. Hosted source and GitHub source have separate commit identities; deployment receipts record their mapping.
