# Zombie asset pipeline (offline only)

The game ships an already-converted GLB, local textures and local fonts; no converter or network fetch runs in the browser. Both the Pixelhouse mesh/textures and the retained Rosswet motion are CC BY 3.0; see ASSET_CREDITS.md. Keep both credits when redistributing derivatives.

1. Download the exact Pixelhouse archive and verify its SHA-256 recorded in ASSET_CREDITS.md. Extract into an ignored output directory. Source FBX is version 6100.
2. Obtain ufbx.h and ufbx.c from https://github.com/ufbx/ufbx. Compile the original bridge in this folder with `clang -O2 ufbx-export.c ufbx.c -lm -o export` (include directory as needed). Do not ship the ufbx sources in /play/.
3. Run `export walk.FBX > walk.json`, and likewise fury.FBX/fury.json and dead.FBX/dead.json. The JSON retains transforms, weighted vertices, inverse binds and samples at 30 Hz. ufbx handles axis/unit conversion; no network or third-party executable is loaded at game runtime.
4. From the checkout run `node tools/prepare-pixelhouse-textures.mjs <extracted-directory>`, then `python3 tools/convert-pixelhouse.py <extracted-directory>`, then `node tools/retarget-zombie.mjs`. Node 24, project Sharp and vendored Three.js are used. Conversion must precede retargeting each time; retargeting is not an in-place general editing tool.
5. Validate with `npm test`, `npm run check` and `node tools/render-zombie-study.mjs`. The CPU study rasterizes the actual skin and albedo. It does not evaluate normal maps, GPU lighting, HUD layout or game feel.

The final mesh has 2,169 unique position/normal/UV/joint/weight tuples and 3,574 triangles, one material, 44 weighted bones, 17 retargeted clips. GPU geometry/textures are shared across clones. No per-enemy garment or facial primitive draws remain. The two menu-only point lights and showcase mixer are removed before the run begins.

Importer provenance used for this build: ufbx commit `1d097696e33b367bb3152b175aeb2d95193f9b6e`, downloaded from official raw GitHub on 2 November 2026. ufbx.c SHA-256 `4a956c26a708e40d82ecb0aeaee54da709d5ba7c144c9642174970059bda7e1d`; ufbx.h SHA-256 `f787be529af577efc04f3e3e735844a08556718dbb613d1211c2b313d72895dc`. Use this revision for reproducing the importer; the source library is not redistributed by this project.
