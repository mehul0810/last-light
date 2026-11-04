# Last Light follow-up: live feedback

Mehul reports that the private v18 Site now starts but the game looks like the old gameplay, the Hounds look cartoonish, sound is absent, and side notifications do not fit the game. He expects the actual models to match the approved six-variant lineup and three approved chapter concepts. A matching source version or passing unit suite is not visual acceptance.

## What the v18-era source actually did

- `chapter-environments.js` explicitly describes three evolutions of the **same** playable district, changing lighting, location, barriers and a few props. This is not three distinct maps matching the approved concept art. A local browser frame confirmed the first-person district looks substantially simpler than those concepts.
- `chapter.js` defines 15 waves with hounds in waves 3/4 and 1/2/3 staggered Wardens in each chapter's fifth wave. Wave 1 is ten shamblers, so later variants are not visible immediately. These source rules alone do not establish which runtime bytes the Site served or that visual appearances match.
- `characters.js` builds the Hound from simple rounded and conical procedural shapes. Humanoid types largely reuse one zombie rig with alterations; no distinct Stalker type exists. This does not meet the requested approved lineup.
- The approved lineup was located in Library as `libfile_efc85d3221a88191ac44f29eddda833e` (`exec-33a1009a-48f1-433a-9e30-039f9e48c4cf.png`). Search metadata identifies all six names. The verified reference SHA-256 is `75eb8dde8dabd90e2f695ad78d720b69cba28bcc73129a17fa06fb189f6ca920`; no tracked repository file has that hash. Both the Library download helper and the separately authorized resolved-reference materialization attempt failed on network access. The pixels have not been inspected in this session. Materialize the image through the supported Library workflow in an environment with working connectivity, inspect it, then compare actual in-game renderings side by side. Do not replace it with a newly generated concept.

## Changes in this follow-up

Sound defaults on only when no saved preference exists. A saved explicit mute is preserved, and a muted start briefing says where to enable it. Start, resume and subsequent user gestures attempt to resume an interrupted AudioContext, including after backgrounding. Existing effects are synthesized by Web Audio rather than loaded audio files. The compact field notice now uses game-HUD typography and color, with a portrait placement reviewed separately.

Cloud verification: 136 automated tests passed; syntax and production build passed. On the local candidate, Chromium at low quality reached the real first-person chapter-one scene. A test interaction showed a running AudioContext and scheduled sound source. This does not prove audible speaker output, Safari behavior or sustained gameplay performance. The field notice was injected with representative text for visual inspection over actual gameplay at 640×480 and 390×844; it was moved to avoid the minimap and mobile ammunition display. These checks do not validate the maps, lineup or Hound appearance.

The managed cloud environment lacks the Sites source-workflow helper. Publication and a fresh live verification require an environment where the supported Sites workflow and authorized source access work. Preserve the existing private audience and user data; do not publish or present this partial follow-up as completion of the requested maps and enemies.

## Separate-map follow-up in progress

The candidate adds independently visible and collidable chapter-two factory/containment and chapter-three river-gate layouts rather than merely recoloring the first district. Each has four operating shelters with low hatches, its own collision set, rebuilt navigation, landmarks, chapter-specific supplies and a different arrival. The first chapter still uses the existing district but starts outside the Mercer Lab checkpoint with a clear route into the street. The chapter-one, two and three layouts are inspired by the approved reference images, but the rendered models remain materially simpler than those images and are not accepted as faithful visual matches.

The local Node integration fixture follows all 15 waves, both explicit chapter transitions and the full 410-enemy composition using injected lethal damage. Separate tests check reachable shelter approaches, collision rollback and Hound/Warden spawns in every map. A local instrumented Chromium check selected each map, reached active wave one and registered movement; map selection was forced by a test-only hook and this is not a normal full playthrough. Software rendering was too slow to judge sustained combat feel or production FPS. User playtesting, polished map assets, approved six-variant character models including Stalker, convincing Hounds, verified speaker output and supported private publication are still required.

The subsequent environment-detail pass adds pale Mercer Lab cladding and hazard signage, burning barrels, simple wrecks and distant structures on the later maps, plus a dawn sun. These remain procedural, simplified approximations; the approved concept art shows substantially richer architecture, vehicles, scenery and lighting. Actual first-person screenshots were examined at low graphics quality; neither this pass nor its tests establishes visual parity.


## Provisional lineup pass

The candidate now has an elongated procedural Hound with pointed ears, tapered muzzle, infected coloring, fur-like surface and diagonal gait. The licensed humanoid rig has provisional plaid Shambler clothing, Runner clothing, an Armored helmet/vest/knee guards and hazard badge, Warden yellow clothing, shoulder growth, straps and breathing tubes, and a low crawling Stalker with hair. The user authorized mixing the remaining variants. Stalkers now replace some Runners beginning in chapter one wave two, growing from one to five by later waves. Their first wave announces that they crawl low and suggests aiming low and moving. The total remains 410, and the specific Hound and staggered Warden counts remain unchanged.

The parent inspected the original approved lineup and supplied verbal details; the image itself remains inaccessible in this executor and no direct side-by-side comparison was possible. Instrumented local Chromium scenes displayed individual models in the actual renderer, but these low-quality software-rendered frames show simplified models and do not prove visual fidelity, normal-speed performance or a full playthrough. Further art refinement and comparison to the original image remain necessary before declaring the lineup faithful. The maps likewise remain simpler than their approved concepts.

AudioContext scheduling was observed previously, but real speaker output and mobile Safari remain unverified. Keep the private Site and its data intact; coordinate publishing after the remaining work and supported verification, rather than representing these prototypes as finished.


## Follow-through: Stalker allocation and environment details

Stalkers have an 85-health baseline, a 0.5-second bite windup and lower speed than Runners; tests exercise a low aimed hit, moving out of the bite arc, and a single frontal hit. This is functional counterplay evidence, not a human difficulty or performance assessment. The chapter-two perimeter now includes watch platforms, wire-topped walls and a yellow gate; chapter three has a braced radio tower, and both maps have crosswalk landmarks. The Hound has additional infected patches. Local instrumented Chromium reached active wave one on all three maps without page errors; screenshots show useful differences but also visibly simplified structures and Hound proportions. No direct lineup image comparison, normal-speed playthrough, speaker output verification or mobile Safari test was possible.
