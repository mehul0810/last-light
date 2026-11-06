# 0.16.6-candidate.1: world and enemy presentation

## Scope and actual result

The approved six-enemy image was visible in the conversation. This pass uses it to improve the current animated game assets: slumped plaid Shamblers, leaner sleeveless Runners, layered tactical gear and biohazard markings for Armored, long hair and a forward-facing head for the crawling Stalker, cooler infected Hound hide, and yellow Warden clothing with hoses and textured asymmetric shoulder growth. Existing rigs and collision/hit regions remain. These are **simplified 3D models, not a photorealistic match**. The Hound retains its closed-muzzle rig; no new snarling jaw animation was added. Hair, torn clothing, detailed facial anatomy and the Warden growth still differ materially from the reference.

All twelve playable maps receive shared roof equipment, downpipes/vents, selected repaired or broken windows, interior-like glazing, localized runoff, and flush drains. Outskirts and Underground use appropriate subsets. Cars have open wheel arches, shaped metal bodywork, inset glass, pillars, mirrors, door seams, wheels and soft contact shade. Original generated cloud and scarred-skin material sources and exact provenance are tracked. Cloud skies retain chapter color palettes; the flat dome that masked dawn was removed. Stronger key light and balanced ambient light improve surface readability.

The street layouts, scene density, distant skylines and procedural props remain visibly simplified. This is an improvement across the playable maps, not a completed realistic-art remake. The first-person camera and previously corrected firearm aim are preserved.

## Verification

- Full Node suite: 223 tests; 223 pass, no failures. Includes the connected 60-wave Story campaign, chapter/checkpoint recovery, separate records, minimal loadout/discoveries, firearm/grenade mechanics, cover/hit behavior, variant motion, wave rules, navigation and disposal checks. The simulated campaign uses controlled damage; it is not a human playthrough.
- Syntax, production build and exact source/package checks pass. Manifest is regenerated and verified before committing.
- Local Chromium/SwiftShader: all twelve actual sectors captured plus five close-up building views, a car at player height, all six enemy types at about 4m and 12m, and a controlled lit lineup. No page errors. Captures use local-only Playwright response injection to stage existing runtime state and stop the frame loop; no production debug endpoint or cheat input is shipped.
- Native browser left click reduced revolver ammo 6 to 5; right button enabled aiming. Online API requests were isolated as 503 responses, so production scores/data were not touched.
- The studio and encounter captures verify loaded geometry and materials. They do not prove normal-speed balance, real-device FPS, audible speaker output, or an uninterrupted human playthrough. A fresh signed-in live session remains unverified. Native deployment status is reported separately in the Site publication receipt.

## Bounded costs

- Original car: 1,456 triangles, 49 shared parts, seven geometries, twelve geometry/material instance batches. Soft contact shade adds one batch; no new light/shadow pass. Existing car collision envelope retained.
- Expanded sector architecture: 7–11 batches, 2,558–6,836 added triangles, no new lights, no added navigation obstacles. Door/hatch/Warden paths remain tested.
- Humanoid base: 3,574 triangles. Shared accessories add at most six visible batches for the chapter-twelve test population (12 Wardens and 13 Armored), with 24 hoses, 72 growth lobes and no instance overflow.
- Two new compressed runtime material images total 421,436 bytes. Loaded locally once, not generated per frame. Existing credited assets remain attributed.
- `world-report.json` includes total submitted draw/triangle counts for the controlled medium-quality frames, including existing geometry and shadow passes. These are diagnostic counts, not FPS claims.

## Reproduce

Use the repository Node version and installed dependencies. Run `npm test`, `npm run check`, `npm run build`, `node tools/verify-package.mjs`, and `python3 tools/manifest.py --check`. Serve `public/` locally on port 4180 after preparing/building. The retained QA scripts use the already installed Chromium/Playwright tooling and local response injection. They are review tools, not runtime files. Image files are WebP encodings of actual renders without image-generation edits. Studio/in-game enemy renders were made after final enemy/lighting edits; world and car renders also include the final contact-shade change.
