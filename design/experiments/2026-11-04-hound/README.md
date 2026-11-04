# Isolated infected Hound study

This is a **study, not the playable Hound**. No production game loader references this folder. Do not publish it as the approved result: the original lineup could not be directly compared here, the infected patches are hard to see at encounter distance, and attacks, collision, aiming, mobile behavior and real-time rendering have not been integrated or tested. The ears, muzzle, paws, coat and anatomy still need detailed art and animation review.

## Provenance

- The rig, base mesh and six adapted motion clips derive from Quaternius's Ultimate Animated Animal Pack wolf, which the [creator distributes as CC0](https://quaternius.com/). The source was the exact `Wolf.glb` from [this documented GitHub mirror](https://github.com/moenarch-games/mmorpg/blob/a94181fe697b8e585481544ee0836795d4239470/assets/quaternius/PROVENANCE.md); source SHA-256 `8382f3d3b97e2338d2fd26190ddcc095d34d642d0e97105bda807ec87ccfd534`. The full original file is not included here.
- `hide-source.png`, SHA-256 `20bda12d704a278c616d6c6201044088be1f2ad5cda2b5b8f618ef1f977616c8`, was created for this study using the built-in image generator on 4 November 2026. Prompt: “Create a square seamless tileable game-ready surface albedo texture for an infected feral canine in a serious realistic survival horror game. Flat, directly viewed material swatch only, no animal, no text, no face, no objects. Dark charcoal matted short canine fur, with an asymmetric network of large irregular sparse coat patches revealing muted reddish gray irritated scarred skin, subtle pale scabs and fine scratches. Clearly distinguish fur from damaged bare skin, no bright colors, no glossy wetness, no flowing blood, no graphic gore. Natural fine-grain detail, diffuse even lighting, no strong directional shadows. Edges tile seamlessly in both directions.” It is newly generated material, not the approved concept image.
- `hound-prototype.glb`, SHA-256 `bfd6fb395969b561090a9b514186a860b93362253ae2636da20ee35c64c1c9b2`, combines the above. The offline Blender study narrows the head, torso and tail using bone weights, welds duplicated seams, subdivides and smooths the source, creates planar UVs, and assigns the new hide. Blender reported some vertices had more than four bone influences and exported the highest four, normalized. The export contains no executable code.

## Observations and checks

- The GLB has 11,772 triangles, two skinned mesh primitives and 51 bones per instance; clips are Idle, Walk, Gallop, Attack, Death and Idle_HitReact_Left. The experimental export initially produced 153 tracks per clip; `prune.py` removes tracks that remain within `1e-7` of the bind transform, retaining 417 tracks over six clips. A Three.js check compared 53,856 bone-matrix elements across 11 samples per clip; maximum absolute matrix element difference from the unpruned export was 0.0000168 in the source scale. Four two-clip blends, with 11 weights each at one sampled time, had a maximum difference of 0.0000168. These samples do not prove every transition or deformation is correct.
- A local Node/Three.js CPU fixture updated eight cloned gallop rigs for 600 frames after warm-up: median 0.114 ms and 95th percentile 0.287 ms per frame on that particular cloud process. This excludes rendering, GPU skinning, gameplay, physics, animation state changes, other enemies and device variability; it is **not an FPS result**.
- The [in-scene image](in-scene-injected.png) came from Chromium running the actual chapter-one environment. An injected review helper hid the existing Hound visual and placed this GLB at a fixed position; the game was paused and its normal combat and movement were not exercised. There were no page errors. The model is dark and the bare patches are not clearly readable at this distance. The [idle](studio-idle.png), [gallop](studio-gallop.png) and [death](studio-death.png) images are Blender stills, not gameplay footage.

## Rebuild

With Blender 4.3 and Python 3, supply the exact source GLB identified above from an authorized source. From the repository root:

```sh
blender -b --factory-startup --python design/experiments/2026-11-04-hound/derive.py -- --source /path/to/Wolf.glb --texture design/experiments/2026-11-04-hound/hide-source.png --output /tmp/hound-unpruned.glb
python3 design/experiments/2026-11-04-hound/prune.py /tmp/hound-unpruned.glb /tmp/hound-pruned.glb
```

A repeat build produced identical binary payload data to the committed prototype, with the embedded image's JSON name changed to match the local source filename. Blender reported that Draco was unavailable; Draco is not used by this study.
