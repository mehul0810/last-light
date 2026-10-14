# Last Light releases

Every published gameplay change receives a new package/release.json version, a Git release tag, changelog entry, and a saved ChatGPT Site version. Existing Site versions are retained for rollback. Site project and owner-private audience are preserved.

## 0.7.2 — Mobile dialog fix and prototype score disclosure

- Constrains profile/pause/backpack dialogs to their available viewport width.
- Labels leaderboard scores unverified and explains client-reported gameplay limits.
- Adds independent-session/local server-restart persistence and emulated-mobile evidence.
- Published as private Site v5 after clarification allowed the normal short-lived, project-scoped Sites source authorization. No persistent account/API/OAuth access or sharing settings changed.

## 0.7.1 — Server dependency patch

- Updates vulnerable framework/tooling dependencies and removes unused template packages.
- Keeps profiles, scores and the Chapter 1 scoring season intact.
- Eight tests, build and profile/scoring API integration retested. See DEPENDENCY-REVIEW.md for remaining transitive findings.

## 0.7.0 — Chapter 1 + survivor network

- Five-round first-person journey, backpack and three equipment slots from gameplay commit a7f49ec0d6975ddace726834ec5ade8a11db10de.
- Online survivor profile per ChatGPT account, editable display name and explicit profile/score deletion.
- D1-backed shared leaderboard: best Chapter 1 run per account, top 50, earlier best-score achievement wins ties.
- Score: kills × 100 + completed rounds × 500 + evacuation bonus 2,000 + surviving health × 5 on evacuation.
- Server-authenticated run ownership, server-calculated scores, bounds/timing checks and idempotent completion. Casual client-reported gameplay statistics; not a tamper-proof competitive scoring service.
- Game still plays if online registration fails; result explicitly indicates an unranked/unsaved run. A profile must exist before the run begins. Closing the page abandons an unfinished run.
- Site remains owner-private: only its current allowed visitors can participate. No access policy expansion.

## Prior preserved Site versions

- Site v2: source 144c6bee484cbc96fbaf56387739d272c20207e9; saved version appgprj_6ac92b328c6c819197ecc4107bfd97cd~appgver_ca91b7c83f68819196d0bb39da021ab6.
- Site v1: source f4a85bcea6453fc073aa3eb250e132f4b9c6a8fe; saved version appgprj_6ac92b328c6c819197ecc4107bfd97cd~appgver_fc6aa209402c8191b108b43f6c85809a.

Rollback uses an existing saved Site version through the normal private deployment operation. Do not roll back/remove applied D1 migrations; this initial additive schema can remain when serving the prior static game.
