# Private publication receipt — v24

- Site: appgprj_6ac92b328c6c819197ecc4107bfd97cd
- Play URL: https://last-light-zombie-rpg.mehul-gohil0810.chatgpt.site/play/
- Version: 24 / 0.16.7-candidate.1
- Version ID: appgprj_6ac92b328c6c819197ecc4107bfd97cd~appgver_a395240d8944819184775410492a51d3
- Deployment ID: appgdep_6aedf24948588191af616ccd618a2676
- Native deployment status: succeeded at 2026-11-06T15:30:39.647631+00:00
- Exact tested GitHub candidate: ec4e047d9aa5c9ef44aa9577b8d6de0ea256610f
- Canonical Site source: 5f02941c7c62501d7d2aa01d00321c5b3c5cd2b4
- Identical source tree: 89b8bf6440d6ac9fc747580753e8e2bb593a9202
- Owner-private access verified before publishing; no external visitors, groups or editors. Existing D1 binding/data and environment revision preserved.

The existing supported native source-only remote-build fallback was used once. The exact pushed source was saved as version 24 and read back; the same deployment was polled to terminal success. The official local packaging helper remains unavailable, as documented in v21–v23. No persistent credentials, permissions, network settings or sharing were changed. A short-lived source-write credential was passed through hidden stdin using process-only Git configuration and discarded. An earlier source-only checkpoint was not deployed; the published version includes the final long-session rain-drift correction.

Dynamic weather includes changing rain/storm/clearing fronts, world-anchored wind-driven rain, small road impacts, cloud rotation, haze and lighting changes, a soft cloud-light pulse and delayed synthesized thunder. Shelter roofs exclude rain and reduce ambient sound; Underground is dry. Weather pauses with the simulation. Persistent weather/flash controls are in Settings and reduced motion defaults flashes off. Combat, checkpoint and scoring behavior is preserved.

Validation: 230/230 automated tests, syntax/build/package checks, 47 exact runtime source/build matches and a 608-file source manifest. Local Chromium captured desktop/portrait weather states and exercised pause/settings through real controls without page errors. Real OfflineAudioContext output verified rain/thunder, muffled shelter sound and digital silence while muted. The final suite covers bounded drift through ten-hour sessions. See design/verification/2026-11-06-weather/ for evidence.

Native deployment success confirms publication. Audible speaker output, real-device FPS and a fresh signed-in hosted playthrough remain unverified. The following receipt-only commit changes documentation, not the deployed game.
