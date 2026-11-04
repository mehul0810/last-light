# Portable Last Light art sources

These private project files preserve the actual approved concepts and original generated PNGs previously available only in ignored Mac folders. `manifest.json` verifies the copied and generated sources against existing provenance hashes. They are original Last Light artwork/concepts, not imagery copied from the commercial-game references.

- `references/opening-approved.png`: the user-approved opening composition, Library `libfile_6ccdf39e734c819197d4b264cec5fee0`, reference version 0, originally supplied to this Mac through Downloads.
- `references/chapter-{1-breach,2-containment,3-dawn}.png`: approved three-chapter concepts, materialized through supported Library transfer before implementation. Exact Library IDs/hashes are in the manifest and CHAPTER-ENVIRONMENTS.md.
- `source-art/menu/`: four original generated layers used to encode the existing runtime WebPs. Prompts, source hashes and attribution remain in assets/menu/.
- `source-art/hound/hide-original.png`: original generated infected-hide texture, converted to the runtime WebP; see assets/zombies/hound/PROVENANCE.md. This is not the approved lineup image.
- `source-art/armored/vest-original.png`: original generated armor surface; its prompt/provenance and encoded runtime file remain in assets/zombies/armored/.

View the actual reference pixels before future image-dependent changes. Concepts are not gameplay screenshots, completed 3D models or evidence of photorealistic rendering. The user has since authorized browser testing; see CLOUD-HANDOFF.md for current verification status.

Normal builds use the tracked WebPs, GLBs, textures and fonts under assets/ and do not need an image generator, Library access or this Mac. `tools/prepare-menu-assets.mjs` accepts `design/source-art/menu` as its source argument if intentional asset re-encoding is later needed; use the existing authorized tooling and keep provenance hashes current. No regeneration or runtime artwork change occurred in this handoff.

These authoring files stay outside public/play and dist/client/play; they add no game download or rendering cost. `verification-handoff.json` summarizes the prior verified Mac repair results without credentials or runtime user data.
