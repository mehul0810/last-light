# Private publication receipt — v23

- Site: appgprj_6ac92b328c6c819197ecc4107bfd97cd
- Play URL: https://last-light-zombie-rpg.mehul-gohil0810.chatgpt.site/play/
- Version: 23 / 0.16.6-candidate.1
- Version ID: appgprj_6ac92b328c6c819197ecc4107bfd97cd~appgver_9fc364d353f48191a607baf6b3156406
- Deployment ID: appgdep_6aedb853996081919461b6618e00fd9c
- Native deployment status: succeeded at 2026-11-06T11:22:54.037801+00:00
- Tested GitHub candidate: e8993e76a018bab2e77cb85e14d4834036ef2540
- Canonical Site source: db72bccd22dceba5ba21e37209f50983dc507d86
- Identical tested/canonical tree: f8f1adced74f28b52ba9bed635bf6247646b91c8
- Owner-private access verified before publication; only the owner is allowed, no groups/editors/external visitors. D1 configuration and runtime data preserved.

The existing native source-only remote-build fallback was used once, as documented for v21/v22: the supported local Sites packaging helper remains unavailable. The exact pushed source was saved as v23; its version/source was read back and the same deployment polled to terminal success. No persistent credential, access, network or plugin configuration was changed. A short-lived Git write credential was consumed through hidden stdin with process-only configuration and discarded.

This build improves original cars and shared architectural detail in all twelve maps, adds original cloud and infected-skin materials, and refines the six existing enemy presentations toward the supplied lineup. It retains the prior firearm alignment, campaign, checkpoint and scoring behavior. It is not a finished photorealistic match: model anatomy, torn cloth, Hound jaw, scene density and some props remain simplified. See `design/verification/2026-11-06-world-enemies/` for actual browser captures and measured limits.

Verification: 223/223 automated tests; syntax, production build and package checks; 590-file source manifest; all twelve sector renders, building/car close-ups, six variants near/far, and native click/fire/aim checks with no page errors. The local software renderer does not establish hardware FPS or human-speed balance. Speaker output and a fresh signed-in live gameplay session were not tested. Native deployment success confirms publication. The subsequent receipt-only commit changes documentation, not the deployed game.
