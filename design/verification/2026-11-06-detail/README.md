# Detail and fairer progression — 0.16.9-candidate.1

The user's reported defects were reproduced in source and addressed in the running game. The painted revolver overlay covered the animated model, and wave rewards instantly refilled magazines; together these made a final shot appear not to consume a round. Story also withheld the first automatic weapon until chapter three, and occupied-slot discoveries could remain unnoticed in the backpack.

## Changes

- Original six-chamber revolver view: bored/fluted cylinder, moving hammer/crane, separate live rounds and spent primers, visible case ejection and replacement during reload. Each shot updates the numeric ammo and six-chamber instrument immediately. Aiming keeps the sight near the central target and the rear frame away from the camera. Reload stays visible. Partial reserves, canceled reloads, pause and saved ammunition are covered.
- Carbine discovery in Mercer Lab opens after wave one. Chapter two introduces the service pistol, chapter four the shotgun and chapter six the SMG. Nearby named markers, objective distance/direction, interaction labels and the tactical map expose discoveries. New guns equip immediately, stowing the previous gun only if capacity permits. Failed pickup leaves the world item and existing loadout intact. Earliest missed weapons return in subsequent sectors.
- Ten knives on a new run, hard capacity ten, recoverable with E. Existing saves retain their actual inventory and can fill the larger belt.
- Wave rewards still heal 25 and give reserve ammunition, but no longer magically refill the current magazine. Story chapter checkpoints recover at least 75% of maximum health. No enemy/wave counts, damage values, score rules or existing records were reset.
- Worn metal command plates with restrained amber primary actions. Pause shows Resume / Settings / Quit to Menu, with a loss-of-current-progress confirmation. Landscape and portrait buttons are visible and reachable; loadout/record controls use the same material treatment.

## Evidence

`tests.txt`: 251/251 automated tests, including all 60 Story queues and 2,249 enemies, twelve transitions, checkpoint restore, missed discoveries, native-handler weapon equip, knife recovery, partial/canceled reloads, pause, score isolation and resource budgets. Syntax, production build and exact packaged-file/asset checks passed separately. The original animated revolver contains 19 meshes / 12,656 triangles, below its 20-mesh / 13,000-triangle budget; two original 256² procedural textures. Weapon-cache labels reuse one 256×64 texture per weapon type. No new lights, skeletons or recurring downloads.

`browser-input.txt` and `layout-review.txt`: local Chromium / SwiftShader, actual native click/R/E/G/Escape input, controlled scenario placement and simulation stepping. Shot changes ammo 6→5 and one chamber to spent; reload returns 6 and reserve 42→41; E equips the carbine; G changes knives 10→9; Settings/Back/Resume and Quit/Keep Playing remain usable. An initial 640×400 layout hid two buttons through column wrapping. That defect was fixed; the retained final landscape/portrait screenshots and layout log show all three actions in bounds.

`built-browser.txt` and `final-check.cjs` record the final packaged source check, including finding the service pistol, opening Tab, equipping the stored revolver and retaining the service pistol. API calls were intercepted with 503 so QA cannot create scores or production data. Test-only state access is injected into browser responses; it is absent from shipped `/play/game.js`. The helper files are review evidence, not runtime endpoints.

Reproduction from repository root: `npm test`, `npm run check`, `npm run build`, `node tools/verify-package.mjs`. Serve `dist/client` on local port 4184 and run `node design/verification/2026-11-06-detail/final-check.cjs` with the available Playwright/Chromium setup. For the source layout pass, serve `public` on 4183 and run `layout-check.cjs`. Create `output/qa/detail` first. Browser hooks control time/placement and must not be interpreted as an uninterrupted human playthrough.

## Limits

Reviewed actual game screenshots against the user's supplied pause/HUD direction. The moving 3D revolver is simpler than the previous photorealistic still; it now represents real state instead of hiding animation. The hand rig is the existing licensed rig, not bespoke finger-by-finger cartridge loading. Character/environment fidelity to the photorealistic references remains incomplete. Real-device FPS, fresh signed-in hosted gameplay, audible speaker output and human difficulty/satisfaction are unverified. The balance changes improve access and recovery; they do not guarantee victory. The broader optional objectives/trade-offs/challenges/control recommendations remain outside this defect pass.
