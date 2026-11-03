# Leaderboard, records and completed controls

## Scope

0.14.1-candidate.1 keeps the latest 50 finished campaign runs in **this browser**, ordered by best score or most recent. Both defeats and victories count. No account, survivor profile or network connection is required. Reloading keeps records when browser storage is available; blocked/full storage falls back to this page's memory and says so. Clearing browser data also clears these records. There is no cross-device synchronization or local anti-cheat claim.

The separate **PRIVATE SITE** tab reads the existing Site database and audience. It shows one best run per existing survivor, rank, cleared chapters/waves, time, run count and a YOU marker. Personal standing remains available outside the top 50. Equal scores favor the earlier completion, with deterministic further ties. Existing profiles can be renamed or explicitly deleted with their scores. No new profile/account is created by this candidate. A missing profile or unavailable private service leaves device records usable.

The Site is currently owner-private. This is not a public/global leaderboard, and the implementation grants no new access. No external backend, analytics, credentials or paid service was added. Existing D1 tables and the `blackwater-wardens-v1` season records the new difficulty; earlier server seasons and local keys are preserved. Results are client-reported, not independently verified competitive scores.

## Save and retry behavior

Each run receives one local ID at start. A finished result is validated and saved locally before awaiting the private service; duplicate finish calls share the same result promise. Scores are recalculated from valid stored result fields when records are read. The formula remains 100 per kill, 500 per cleared wave, plus 2,000 and five per remaining health for full victory.

If an existing private profile was present at run start, the server-issued run ID can save that result once. Ownership, current season, result bounds and elapsed time are checked server-side. A failed finish retains its original ID and exposes **RETRY SITE SAVE** in Records; simultaneous retries share one request and server finishes are idempotent. Permanent invalid-result/not-found responses keep the local record but are not offered as new runs. Device-only historical runs are never uploaded as invented private runs. A run-start failure cannot be reconstructed later.

**CLEAR DEVICE RECORDS** confirms before removing only this campaign's local key. It does not erase settings or private scores. Clearing while a private request is pending cannot resurrect the removed local row. **DELETE PRIVATE PROFILE & SCORES** is separate and explicitly confirmed; it deletes only the signed-in user's existing rows. It does not remove device records or the ChatGPT account.

Requests time out after eight seconds. Closing/changing the panel aborts pending reads; late responses cannot replace another dialog. Closing Records restores the original menu, pause or result nodes and their action handlers. Escape closes Records before handling the underlying pause state.

## HUD and missing controls

The original Canvas instrument layer now includes four weapon silhouette plates, selected/available states, a G throwing-blade belt with actual count/readiness, V/3 melee instructions and pause markings. Touch uses a curved action deck, with a narrower two-column layout below 360px and active fire/aim/duck feedback. Minimum action hit areas are 44px in the tested layouts. Drawn controls and native hit areas use the same coordinates. Native names, focus outlines and assistive text remain; missing Canvas support retains the DOM fallback. The update reuses the existing capped-DPR, 10Hz HUD schedule without adding a WebGL pass, light or runtime dependency.

The stored shotgun can now be equipped by its hotbar button, matching the existing 4 key. Sensitivity, invert look, camera motion, brightness, render quality and sound persist in this browser when storage allows; saved render quality applies on the next boot. Texture selection keeps its existing separate next-load preference. A tactical map entry in Pause makes the map available even when the small portrait HUD map is hidden; closing it returns to Pause.

Three chapters, fifteen waves, countdowns, bosses, AI, movement, inventory limits, combat and scoring rules are unchanged by this pass. See [CAMPAIGN.md](CAMPAIGN.md).

The build entry point now refreshes static game source automatically before bundling. A stale playable copy can no longer survive a successful build, and failed preparation stops the framework. A subprocess regression exercises both cases with the real wrapper/preparation scripts and an isolated framework boundary.

## Verification and publication

114 Node tests pass, including actual gameplay regressions, storage/retry/clear races, preference reloads, private ranking/ownership/finish races, panel restoration/stale responses and touch hit-area bounds. Database fixtures execute the existing migration against isolated in-memory SQLite; they create no production users or score data. Production build, syntax, 361 parsed CSS rules and source/package checks pass. Loopback HTTP returns exact source bytes for 32 checked files, 200 for /play/, 401 for unsigned API access, 403 for a wrong-origin write and 404 for the server-only database helper under /play/.

The local authenticated read returned 503 because the existing local Worker database has no profiles table. Its schema/state was not changed. Thus the SQL fixtures establish query behavior, not fresh hosted authenticated sync. Five offline production Canvas studies were inspected; they do not establish browser font/layout, DOM/scene compositing, physical touch, WebGL appearance or frame pacing. Browser QA remains paused.

This is a GitHub review candidate, **not deployed**. The existing playable link still serves **0.14.0-candidate.1 / Site v16**. The supported canonical source helper requires a fresh Site source-write credential; none was returned for reuse, and the request expressly prohibits creating credentials. The helper was cancelled without editing the canonical Site source. No credential, saved Site version, deployment, public access change or main merge was created. v16 and its prior rollback versions remain unchanged.

0.15.0 introduces the Warden campaign season after encounter/environment changes. The local-first/retry/profile scope above remains. Hosted publication remains pending; local signed-in database sync has not been verified.
