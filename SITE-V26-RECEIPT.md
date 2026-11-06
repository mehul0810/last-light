# Private Site v26 — weapon discovery and detail fixes

Publication succeeded at **2026-11-06T17:56:24.813509+00:00**.

- Test URL: https://last-light-zombie-rpg.mehul-gohil0810.chatgpt.site/play/
- Literal native deployment URL: https://last-light-zombie-rpg.mehul-gohil0810.chatgpt.site
- Site: `appgprj_6ac92b328c6c819197ecc4107bfd97cd`
- Saved version: **26**, `appgprj_6ac92b328c6c819197ecc4107bfd97cd~appgver_b48d4ea0962c81919517483995359aed`
- Deployment: `appgdep_6aee147ee7a48191972898e41e541e88`, **succeeded**, no failure message, environment revision 0.
- Game release: **0.16.9-candidate.1**.
- Tested GitHub candidate: `3020e9723a3fa079eef78bcc6f43cfd33c8feaca` on `mehul0810/last-light`, `candidate/0.11-follow-through`; exact remote head verified after push.
- Canonical Site source: `56244b34a1cd26fa977fd2e62e64f7ae670813bf`; exact remote main head verified before save/deploy and saved-version read-back confirmed it.
- Shared source tree: `4b5d73c4b543ce1d269a4698e4b0a7385f0dfb62`, identical in both repositories.
- Owner-private audience retained, access revision 1: one owner, no additional editors, groups or external visitors. D1 `DB`, R2 null; no database changes.

251 automated tests pass. Syntax, production build, 49 source/build byte comparisons, relevant assets/licenses and the 654-file source manifest pass. Actual local packaged Chromium checks exercised shot 6→5, cylinder rotation, reload 6/41, E pickup of carbine and service pistol, Tab re-equipping the stored revolver, G throw 10→9, and pause/settings/quit-confirmation controls. Landscape and portrait button placement was reviewed. Evidence and exact limits: `design/verification/2026-11-06-detail/`.

The existing supported source-only remote build fallback was used because the official local Sites packaging helper remains unavailable. A short-lived repo-scoped credential was held only in memory/hidden stdin for canonical Git synchronization; no persistent credential, access policy or network change. One private save/deploy operation; the same deployment was polled to its terminal result. Earlier saved versions remain available for rollback.

Native status confirms live publication, not a fresh signed-in hosted playthrough. Browser QA used controlled placement/time and blocked backend requests to prevent score contamination. Human balance, real-device FPS and audible speaker output remain unverified. The moving revolver model and environments are simplified real-time art, not complete photorealistic parity.

This receipt is a later documentation-only commit. The deployed game source remains immutable at the exact canonical SHA above.
