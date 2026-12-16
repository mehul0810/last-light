# Evacuation opening · 0.20

Original OpenAI-generated illustration of a radio operator overlooking an evacuation bridge in Blackwater, converted to WebP at quality 81. The current city.webp replaces the previous waterfront. The original title remains. The earlier plates and infected layer are retained for fallback or archival use. See manifest.json for digests.

# Opening artwork provenance

Approved source: `last-light-opening-scene.png`, supplied by the user in Downloads and viewed on this Mac before implementation. Readable working copy: `output/reference/menu-approved/last-light-opening-scene.png` (1672×941, 2,181,776 bytes). SHA-256: `512f0a7e443f25459442ec21056d712e360704f3fa52ef02964e1eaaf2fa02e1`. Library identity: `libfile_6ccdf39e734c819197d4b264cec5fee0`, generated-image reference version 0. The earlier transfer blocker was resolved by this user-provided local file.

Four new, separate assets were created with the built-in image-generation tool using the final prompts in `prompts.json`:

- `city.webp`: clean environment plate derived from the approved concept; generated original `exec-07c64f73-0369-4058-81c1-01f47121677b.png`. All interface and the nearest figure were removed. Distant infected, city, river crossing and environmental sign remain artwork.
- `infected.webp`: separate intact, fully clothed fictional infected figure, generated original `exec-6bff5f58-6c3a-4967-8943-a94e8754cb61.png`. One earlier character request was rejected by the image safety system; it produced no used asset. The final request uses non-graphic posture and lighting.
- `title.webp`: original separate weathered LAST LIGHT / radio-tower wordmark, generated original `exec-7c2c5c2c-02a8-499a-b484-f5630a1dffe7.png`.
- `plates.webp`: separate red/charcoal unlettered button texture sheet, generated original `exec-51460be8-b925-4695-8c0b-9a78e50fefc9.png`. Labels are live Canvas text with native accessible buttons.

Original PNG copies are retained in ignored `output/imagegen/menu/`; original tool outputs remain in the task's `generated_images/` folder. `tools/prepare-menu-assets.mjs` only resizes/encodes them to WebP, preserving alpha for the figure, title and plates. `manifest.json` records source/output hashes, dimensions and sizes. Four runtime images total 509,814 bytes. No film or commercial-game art/code was copied. The generated artwork is not the in-game 3D asset set and makes no photorealistic gameplay claim.

Native menu labels use the platform Georgia/serif fallback; no Georgia font file is redistributed. Existing bundled Barlow/OFL and all existing 3D asset credits remain in ASSET_CREDITS.md. The isolated native Canvas package is offline review tooling only, not a new runtime dependency.

Cloud handoff (2026-11-04): exact approved-reference and original generated PNG copies are now tracked under `design/references/opening-approved.png` and `design/source-art/menu/`. `design/manifest.json` verifies them against the source hashes above; existing ignored originals remain intact. Runtime WebPs and game loading behavior are unchanged.
